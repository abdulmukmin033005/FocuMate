// @ts-nocheck
import { createClient } from 'jsr:@supabase/supabase-js@2';

Deno.serve(async (req) => {
  const admin = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // BARU: cek siapa pengirimnya dari token login
  const jwt = req.headers.get('Authorization')?.replace('Bearer ', '') ?? '';
  const { data: auth, error: authError } = await admin.auth.getUser(jwt);
  if (authError || !auth.user) {
    return Response.json({ error: 'Harus login' }, { status: 401 });
  }

  const { title, body, data } = await req.json();

  // DIUBAH: hanya kirim ke HP milik pengirim sendiri
  const { data: rows, error } = await admin
    .from('push_tokens').select('token').eq('user_id', auth.user.id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!rows?.length) return Response.json({ error: 'Belum ada perangkat terdaftar' }, { status: 404 });

  const res = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(rows.map((r) => ({ to: r.token, title, body, data, sound: 'default' }))),
  });
  return new Response(await res.text(), {
    status: res.status,
    headers: { 'Content-Type': 'application/json' },
  });
});