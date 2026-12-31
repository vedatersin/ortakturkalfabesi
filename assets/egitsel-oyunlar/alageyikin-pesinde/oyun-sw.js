const SURUM = "ala-f5588577f84647";
const DOSYALAR = ["./","medya/kapak.webp","app/oyun.bin","app/stil.css","app/ses-listesi.js","app/ek-hareketler.js","app/paket-harita.js","app/paket-ortak.bin","app/paket-canli.bin","app/paket-mekan-azerbaycan.bin","app/paket-mekan-xiva.bin","app/paket-mekan-samarqand.bin","app/paket-mekan-turkistan.bin","app/paket-mekan-orhun.bin","app/paket-mekan-kirgizistan.bin","app/paket-yerel.bin","app/etap-turkiye.js","app/etap-azerbaycan.js","app/etap-xiva.js","app/etap-samarqand.js","app/etap-turkistan.js","app/etap-kirgizistan.js","app/etap-orhun.js","medya/etap/turkiye.webp","medya/etap/azerbaycan.webp","medya/etap/xiva.webp","medya/etap/samarqand.webp","medya/etap/turkistan.webp","medya/etap/kirgizistan.webp","medya/etap/orhun.webp","medya/ses/az-corek.mp3","medya/ses/az-deniz.mp3","medya/ses/az-gunes.mp3","medya/ses/az-mekteb.mp3","medya/ses/az-nene.mp3","medya/ses/az-qelem.mp3","medya/ses/az-seher.mp3","medya/ses/az-xalca.mp3","medya/ses/az-xerite.mp3","medya/ses/az-yaxsi.mp3","medya/ses/dede-1.mp3","medya/ses/dede-2.mp3","medya/ses/dede-3.mp3","medya/ses/dede-4.mp3","medya/ses/dede-5.mp3","medya/ses/dede-taslar.mp3","medya/ses/eli-1.mp3","medya/ses/gulnur-1.mp3","medya/ses/gulnur-2.mp3","medya/ses/jenis-1.mp3","medya/ses/jenis-2.mp3","medya/ses/k00a1e678.mp3","medya/ses/k0d54a550.mp3","medya/ses/k0fbf4c3a.mp3","medya/ses/k0fcd5bbc.mp3","medya/ses/k114a5376.mp3","medya/ses/k11bb991e.mp3","medya/ses/k13e592ed.mp3","medya/ses/k16486afc.mp3","medya/ses/k1752652d.mp3","medya/ses/k18106b77.mp3","medya/ses/k184ffa89.mp3","medya/ses/k1af8e0a8.mp3","medya/ses/k2122da96.mp3","medya/ses/k37c8b8e3.mp3","medya/ses/k41c903f3.mp3","medya/ses/k44575a08.mp3","medya/ses/k45d055d2.mp3","medya/ses/k4ac64499.mp3","medya/ses/k4dfc4ff0.mp3","medya/ses/k4e456db2.mp3","medya/ses/k5118d51e.mp3","medya/ses/k54aec0b0.mp3","medya/ses/k56fd517f.mp3","medya/ses/k57d00f2e.mp3","medya/ses/k59aef9b7.mp3","medya/ses/k5b765330.mp3","medya/ses/k5dc5f082.mp3","medya/ses/k623c768c.mp3","medya/ses/k6685487c.mp3","medya/ses/k683e1c79.mp3","medya/ses/k687694cd.mp3","medya/ses/k6bb5dc9b.mp3","medya/ses/k6cb9aff4.mp3","medya/ses/k6d2731d1.mp3","medya/ses/k7e067958.mp3","medya/ses/k84b4d9f6.mp3","medya/ses/k8ad51d49.mp3","medya/ses/k9ef4c609.mp3","medya/ses/ka84997a7.mp3","medya/ses/ka9d2e288.mp3","medya/ses/kb025507b.mp3","medya/ses/kb503b97b.mp3","medya/ses/kbb9cd348.mp3","medya/ses/kc0d89c07.mp3","medya/ses/kce2fbfc3.mp3","medya/ses/kce4fdd9d.mp3","medya/ses/kdeb427b0.mp3","medya/ses/ke97f9427.mp3","medya/ses/keb81d864.mp3","medya/ses/kedd860f6.mp3","medya/ses/kf01605ef.mp3","medya/ses/kf4ea54c1.mp3","medya/ses/kfa1b8513.mp3","medya/ses/kfc1781db.mp3","medya/ses/kfe041c7a.mp3","medya/ses/kfff80a6f.mp3","medya/ses/kk-bult.mp3","medya/ses/kk-juldiz.mp3","medya/ses/kk-nur.mp3","medya/ses/kk-qala.mp3","medya/ses/kk-qiz.mp3","medya/ses/kk-qol.mp3","medya/ses/kk-qus.mp3","medya/ses/kk-tuz.mp3","medya/ses/kk-uli.mp3","medya/ses/korkut-1.mp3","medya/ses/korkut-4.mp3","medya/ses/korkut-dua-5.mp3","medya/ses/ky-deniz.mp3","medya/ses/ky-jani.mp3","medya/ses/ky-jenis.mp3","medya/ses/ky-kol.mp3","medya/ses/ky-konul.mp3","medya/ses/ky-min.mp3","medya/ses/ky-tan.mp3","medya/ses/orhun-damga.mp3","medya/ses/orhun-tas.mp3","medya/ses/tanitim-ankara.mp3","medya/ses/tanitim-turkistan.mp3","medya/ses/tr-dil.mp3","medya/ses/tr-turk.mp3","medya/ses/uz-baxt.mp3","medya/ses/uz-qalam.mp3","medya/ses/uz-qand.mp3","medya/ses/uz-qizil.mp3","medya/ses/uz-qora.mp3","medya/ses/uz-qovun.mp3","medya/ses/uz-qum.mp3","medya/ses/uz-quyos.mp3","medya/ses/uz-sariq.mp3","medya/ses/uz-xalq.mp3","medya/ses/uz-xat.mp3","medya/ses/uz-xiva.mp3","medya/efekt/at_kosu_tek.mp3","medya/efekt/at_ortam_1.mp3","medya/efekt/at_ortam_2.mp3","medya/efekt/at_ortam_3.mp3","medya/efekt/at_yuruyus_cok.mp3","medya/efekt/baloncuk_1.mp3","medya/efekt/baloncuk_2.mp3","medya/efekt/baloncuk_3.mp3","medya/efekt/gece.mp3","medya/efekt/komuz_tel_alt.mp3","medya/efekt/komuz_tel_orta.mp3","medya/efekt/komuz_tel_ust.mp3","medya/efekt/kus_1.mp3","medya/efekt/kus_2.mp3","medya/efekt/kus_3.mp3","medya/efekt/kus_4.mp3","medya/efekt/ortam_ankara.mp3","medya/efekt/ortam_gol_iskele.mp3","medya/efekt/ortam_semerkant.mp3","medya/efekt/ortam_su_alti.mp3","medya/efekt/ortam_xiva_gece.mp3","medya/efekt/pervane.mp3","medya/efekt/sehir.mp3","medya/efekt/suda_ilerleme.mp3","medya/ambiyans/azerbaycan.mp3","medya/ambiyans/kirgizistan.mp3","medya/ambiyans/orhun.mp3","medya/ambiyans/ortak-alfabe.mp3","medya/ambiyans/ozbekistan.mp3","medya/ambiyans/turkistan.mp3","medya/ambiyans/turkiye.mp3"];
// DOSYALAR ve SURUM derleme sırasında eklenir. Yalnız bu oyunun dosyalarını sakla.
const kok = self.registration.scope;
const onek = 'alageyik:' + kok + ':';
const ad = onek + SURUM;
const adresler = new Set(DOSYALAR.map(yol => new URL(yol, kok).href));

self.addEventListener('install', olay => olay.waitUntil((async () => {
  const depo = await caches.open(ad);
  try {
    // Sunucuyu yüzlerce eşzamanlı istekle yormadan tam bir sürüm hazırla.
    for (let i = 0; i < DOSYALAR.length; i += 8) {
      await depo.addAll(DOSYALAR.slice(i, i + 8).map(yol =>
        new Request(new URL(yol, kok), {cache: 'reload', redirect: 'error'})));
    }
  } catch (hata) {
    await caches.delete(ad);
    throw hata;
  }
  await self.skipWaiting();
})()));

self.addEventListener('activate', olay => olay.waitUntil((async () => {
  const eski = (await caches.keys()).filter(k => k.startsWith(onek) && k !== ad);
  await Promise.all(eski.map(k => caches.delete(k)));
  await self.clients.claim();
})()));

// Ses çalar dosyanın yalnız bir bölümünü isteyebilir.
async function aralikYanit(yanit, aralik) {
  const es = /^bytes=(\d*)-(\d*)$/i.exec(aralik.trim());
  if (!es || (!es[1] && !es[2])) return yanit;
  const veri = await yanit.blob();
  const boy = veri.size;
  const bas = es[1] ? Number(es[1]) : Math.max(0, boy - Number(es[2]));
  const son = es[1] && es[2] ? Math.min(boy - 1, Number(es[2])) : boy - 1;
  if (bas > son) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + boy}});
  return new Response(veri.slice(bas, son + 1, veri.type), {status: 206, headers: {
    'Accept-Ranges': 'bytes',
    'Content-Range': 'bytes ' + bas + '-' + son + '/' + boy,
    'Content-Length': String(son - bas + 1),
    'Content-Type': veri.type || 'application/octet-stream',
  }});
}

async function sun(istek, adres) {
  // Yeni bir derleme varsa sayfa, stil ve betikleri ilk yenilemede kullan.
  const medya = adres.startsWith(kok + 'medya/');
  let cevap;
  if (!medya) {
    try {
      cevap = await fetch(istek, {cache: 'no-cache'});
      if (cevap.ok) return cevap;
    } catch { /* Yerel sunucu kapalı. */ }
  }
  const kayit = await caches.match(adres, {cacheName: ad});
  if (!kayit) return cevap || fetch(istek);
  const aralik = istek.headers.get('Range');
  return aralik ? aralikYanit(kayit, aralik) : kayit;
}

self.addEventListener('fetch', olay => {
  const istek = olay.request;
  if (istek.method !== 'GET' || !istek.url.startsWith(kok)) return;
  const yalin = istek.url.split('?')[0];
  const adres = yalin === kok + 'index.html' ? kok : yalin;
  if (adresler.has(adres)) olay.respondWith(sun(istek, adres));
});

// İsteğe bağlı kayıtları yalnız bu oyunun dizininde denetle. Eksikleri
// önbelleğe ve sayfanın ses listesine katma. Ağ hatası çevrim dışı açılışı etkilemez.
self.addEventListener('message', olay => {
  const kanal = olay.ports[0];
  if (!kanal || olay.data?.is !== 'ek-ses' || !Array.isArray(olay.data.dosyalar)) return;
  const adaylar = olay.data.dosyalar.filter(p => /^medya\/(ses|efekt)\/[a-z0-9_-]+\.mp3$/.test(p)).slice(0,48);
  olay.waitUntil((async () => {
    const depo = await caches.open(ad);
    async function bul(yol) {
      try {
        const url = new URL(yol, kok).href;
        if (!(await depo.match(url))) {
          if (self.navigator.onLine === false) return;
          const cevap = await fetch(url,{cache:'no-cache',redirect:'error'});
          if (!cevap.ok || !/^audio\//i.test(cevap.headers.get('content-type') || '')) return;
          await depo.put(url,cevap);
        }
        adresler.add(url);
        kanal.postMessage(yol);
      } catch { /* İsteğe bağlı kayıt gelmemiş. */ }
    }
    for (let i=0; i<adaylar.length; i+=4) await Promise.all(adaylar.slice(i,i+4).map(bul));
  })().finally(()=>{ kanal.postMessage(null); kanal.close(); }));
});
