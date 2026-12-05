# Konfigurasi AI Ultra-HD Studio

Tambahkan Environment Variable berikut di Vercel (Project > Settings > Environment Variables):

- `FAL_KEY` = API Key dari dashboard fal.ai
- Pastikan `UPSTASH_REDIS_REST_URL` dan `UPSTASH_REDIS_REST_TOKEN` tetap terpasang untuk akun/token yang sudah digunakan project.

Setelah menambahkan variable, lakukan Redeploy.

## Mesin yang diintegrasikan

- Auto HD: Topaz Wonder 4
- Anime / Ilustrasi: Topaz Wonder 4
- Face Restore: Topaz Wonder 3.5 dengan face enhancement
- Foto Lama: Topaz Recover 3

Semua request diproksikan melalui `/api/enhance`; FAL_KEY tidak dikirim ke browser atau APK.

Catatan: model cloud berbayar per pemakaian. Periksa harga terkini di halaman model fal.ai sebelum mengaktifkan penggunaan publik. Resolusi output bergantung pada ukuran input dan faktor upscale yang didukung model.
