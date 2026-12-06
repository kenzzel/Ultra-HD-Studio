# Perbaikan Login Ultra-HD Studio

## Perubahan
- `login.html` kini membaca respons API sebagai teks dahulu, lalu mem-parsing JSON.
- Jika Vercel mengirim halaman HTML/404, pesan error sekarang menjelaskan bahwa `/api/limit` tidak ditemukan dan menyebut pemeriksaan Root Directory.
- Kunci Supabase yang sebelumnya tertanam pada frontend diganti placeholder. Isi dengan **anon/public key**, bukan `service_role`.

## Deploy yang benar
1. Ekstrak isi ZIP.
2. Pastikan `api/limit.js` berada di dalam folder root project yang di-deploy.
3. Jika repository GitHub berisi langsung file `index.html`, `login.html`, dan folder `api/`, atur Vercel **Root Directory** ke folder tersebut (bukan folder induk).
4. Pastikan `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` sudah diatur di Vercel.
5. Isi `SUPABASE_ANON_KEY` di `login.html` dengan anon/public key dari Supabase Project Settings > API. Jangan pernah memakai `service_role` key di browser.
6. Commit/push lalu Redeploy Vercel.
7. Uji endpoint dengan membuka `https://DOMAIN-KAMU/api/ping` dan `https://DOMAIN-KAMU/api/limit` (GET mungkin menampilkan method error; yang penting bukan halaman 404 HTML). Login memakai POST.

## Keamanan
Kunci yang terlihat memiliki claim `role: service_role`. Jika itu kunci aktif, segera rotasi/revoke di Supabase Dashboard dan perbarui server-side secrets. Jangan menaruh service-role key di HTML, JavaScript publik, atau APK.
