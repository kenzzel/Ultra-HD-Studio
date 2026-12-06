
export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'GET') {
    return res.status(405).json({
      ok: false,
      error: 'Method not allowed'
    });
  }

  const supabaseUrl = (
    process.env.SUPABASE_URL ||
    'https://lzsxuqjpuxowtywrwimt.supabase.co'
  ).trim().replace(/\/$/, '');

  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.SUPABASE_ANON_PUBLIC_KEY ||
    ''
  ).trim();

  if (!supabaseAnonKey) {
    return res.status(503).json({
      ok: false,
      error: 'SUPABASE_ANON_KEY belum diatur di Vercel.'
    });
  }

  return res.status(200).json({
    ok: true,
    supabaseUrl,
    supabaseAnonKey
  });
}
