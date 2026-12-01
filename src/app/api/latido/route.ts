import { crearSupabaseServidor } from "@/lib/supabase/server";

/**
 * Latido diario (lo llama el cron de Vercel, ver vercel.json).
 * Hace una consulta mínima a la base de datos para que el plan gratuito de
 * Supabase no pause el proyecto por inactividad. No devuelve datos: sin
 * sesión, el rol anónimo no tiene permiso sobre la tabla y Postgres responde
 * "permission denied" (42501). Esa respuesta ya demuestra que la base de datos
 * está activa, así que cuenta como latido correcto.
 */
const SIN_PERMISO = "42501";

export async function GET() {
  const supabase = await crearSupabaseServidor();
  // Sin "head": una petición HEAD no trae cuerpo y el error llegaría sin código.
  const { error } = await supabase.from("clientes").select("id").limit(1);
  if (error && error.code !== SIN_PERMISO) {
    console.error("Latido: Supabase respondió con error", error.code, error.message);
  }

  const ok = !error || error.code === SIN_PERMISO;
  return Response.json({ ok }, { status: ok ? 200 : 503 });
}
