const FAL_API = 'https://queue.fal.run';
const MODEL_BY_MODE = {
  photo: 'topaz/upscale/image/generative',
  anime: 'fal-ai/esrgan',
  face: 'topaz/upscale/image/generative',
  restore: 'topaz/upscale/image/generative'
};

function send(res, status, body) {
  return res.status(status).json(body);
}

export default async function handler(req, res) {
  const falKey = process.env.FAL_KEY;
  if (!falKey) return send(res, 503, { error: 'FAL_KEY belum diatur di Vercel. Tambahkan API Key fal.ai terlebih dahulu.' });
  const headers = { Authorization: `Key ${falKey}`, 'Content-Type': 'application/json' };

  try {
    if (req.method === 'POST') {
      const body = req.body || {};
      const imageData = String(body.imageData || '');
      const mode = Object.prototype.hasOwnProperty.call(MODEL_BY_MODE, body.mode) ? body.mode : 'photo';
      const upscaleFactor = Math.max(1, Math.min(4, Number(body.upscaleFactor) || 2));
      if (!/^data:image\/(jpeg|png|webp);base64,/i.test(imageData)) return send(res, 400, { error: 'File gambar tidak valid. Gunakan JPEG, PNG, atau WebP.' });
      if (imageData.length > 4_100_000) return send(res, 413, { error: 'Foto terlalu besar untuk dikirim. Pilih foto dengan ukuran lebih kecil.' });

      let model;
      let input;
      if (mode === 'anime') {
        model = 'RealESRGAN_x4plus_anime_6B';
        input = { image_url: imageData, scale: upscaleFactor, model, output_format: 'png' };
      } else {
        model = mode === 'face' ? 'Wonder 3.5' : mode === 'restore' ? 'Recover 3' : 'Wonder 4';
        input = { image_url: imageData, model, upscale_factor: upscaleFactor, output_format: 'jpeg', subject_detection: 'All' };
        if (mode === 'face') {
          input.face_enhancement = true;
          input.face_enhancement_strength = 0.85;
        }
      }
      const modelId = MODEL_BY_MODE[mode];
      const upstream = await fetch(`${FAL_API}/${modelId}`, { method: 'POST', headers, body: JSON.stringify(input) });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) return send(res, upstream.status, { error: data.detail || data.message || 'fal.ai gagal menerima permintaan.' });
      return send(res, 200, { ok: true, requestId: data.request_id, mode, model });
    }

    if (req.method === 'GET') {
      const query = req.query || {};
      const requestId = String(query.request_id || '');
      const mode = Object.prototype.hasOwnProperty.call(MODEL_BY_MODE, query.mode) ? query.mode : 'photo';
      const modelId = MODEL_BY_MODE[mode];
      if (!/^[a-f0-9-]{20,64}$/i.test(requestId)) return send(res, 400, { error: 'Request ID tidak valid.' });

      const statusRes = await fetch(`${FAL_API}/${modelId}/requests/${encodeURIComponent(requestId)}/status`, { headers });
      const statusData = await statusRes.json().catch(() => ({}));
      if (!statusRes.ok) return send(res, statusRes.status, { error: statusData.detail || 'Gagal memeriksa status AI.' });
      if (statusData.status !== 'COMPLETED') {
        if (statusData.status === 'FAILED') return send(res, 502, { error: 'Proses AI gagal. Silakan coba lagi dengan foto lain.' });
        return send(res, 200, { ok: true, status: statusData.status || 'IN_QUEUE' });
      }

      const resultRes = await fetch(`${FAL_API}/${modelId}/requests/${encodeURIComponent(requestId)}`, { headers });
      const resultData = await resultRes.json().catch(() => ({}));
      if (!resultRes.ok || !resultData.image?.url) return send(res, 502, { error: 'AI selesai tetapi hasil gambar tidak ditemukan.' });
      const imageRes = await fetch(resultData.image.url);
      if (!imageRes.ok) return send(res, 502, { error: 'Gagal mengambil hasil gambar dari penyedia AI.' });
      const contentType = imageRes.headers.get('content-type') || 'image/jpeg';
      if (!contentType.startsWith('image/')) return send(res, 502, { error: 'Format hasil AI tidak dikenali.' });
      const bytes = Buffer.from(await imageRes.arrayBuffer());
      if (bytes.length > 20 * 1024 * 1024) return send(res, 413, { error: 'Hasil gambar terlalu besar untuk dikirim ke aplikasi.' });
      return send(res, 200, { ok: true, status: 'COMPLETED', imageData: `data:${contentType};base64,${bytes.toString('base64')}`, width: resultData.image.width || null, height: resultData.image.height || null });
    }
    return send(res, 405, { error: 'Method tidak diizinkan.' });
  } catch (error) {
    return send(res, 500, { error: error.message || 'Kesalahan server saat memproses gambar.' });
  }
}
