// Vercel Serverless Function — manifest PWA untuk Chrome desktop.
// Alamat tetap (/api/manifest) agar tombol Update di Chrome bisa membacanya,
// sementara nama & ikon mengikuti pengaturan admin (Judul aplikasi, Logo, Warna sidebar).
module.exports = async (req, res) => {
  const origin = 'https://' + (req.headers.host || '');
  let st = {};
  try {
    // URL backend diambil dari js/config.js (satu sumber, tidak diduplikasi)
    const cfg = await (await fetch(origin + '/js/config.js', { cache: 'no-cache' })).text();
    const gas = (cfg.match(/window\.GAS_URL\s*=\s*'([^']+)'/) || [])[1];
    if (gas) {
      const r = await fetch(gas, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'ping' }), redirect: 'follow' });
      st = (await r.json()).setting || {};
    }
  } catch (e) { st = {}; }
  const base = await (await fetch(origin + '/manifest.json', { cache: 'no-cache' })).json();
  const ok = v => /^#[0-9a-f]{6}$/i.test(v || '');
  const judul = String(st.judul_aplikasi || base.name || 'Simulasi TKA Sekolah').trim();
  const tema = ok(st.warna_sidebar) ? st.warna_sidebar.toLowerCase() : (base.theme_color || '#1e3a5f');
  const m = Object.assign({}, base, {
    name: judul, short_name: judul.slice(0, 12),
    theme_color: tema, background_color: tema,
    id: origin + '/', start_url: origin + '/index.html', scope: origin + '/',
    // Desktop: ikon selalu file PNG bawaan yang valid (Chrome menolak pemasangan bila ikon tidak sesuai).
    // Nama tetap mengikuti pengaturan; logo dipakai untuk ikon di HP (lihat app.js).
    icons: (base.icons || []).map(ic => Object.assign({}, ic, { src: new URL(ic.src, origin + '/').href }))
  });
  res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.status(200).send(JSON.stringify(m));
};
