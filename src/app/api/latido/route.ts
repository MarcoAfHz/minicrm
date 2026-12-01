import { crearSupabaseServidor } from "@/lib/supabase/server";

/**
 * Latido diario (lo llama el cron de Vercel, ver vercel.json).
 * Hace una consulta mínima a la base de datos para que el plan gratuito de
 * Supabase no pause el proyecto por inactividad. No devuelve datos: sin
 * sesión, la RLS no deja ver ninguna fila.
 */
export async function GET() {
  const supabase = await crearSupabaseServidor();
  const { error } = await supabase
    .from("clientes")
    .select("id", { count: "exact", head: true })
    .limit(1);

  return Response.json({ ok: !error }, { status: error ? 503 : 200 });
}
