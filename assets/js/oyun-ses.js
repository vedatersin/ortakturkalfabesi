// Ses yalnızca oyun belgesinde çalışır. Üst sayfayla aynı kaynaktan sunulur.
(() => {
  'use strict';
  const script = document.currentScript;
  const oyun = script.dataset.oyun;
  const dizin = new URL('../ses/oyunlar/', script.src);
  const metinler = {
    "harf_carki": [
      "Çarktaki harfleri parmağınla birleştir, gizli kelimeyi bul.",
      "Doğru kelime bulmacadaki kutulara yerleşir.",
      "Takılırsan ipuçlarına bak ya da bir joker kullanıp harf aç.",
      "Bölümdeki bütün kelimeleri bul, sıradaki bölüme geç!"
    ],
    "soz_obasi": [
      "Harf taşlarını tahtaya diz, bir kelime kur.",
      "İlk kelime ortadaki yıldızdan geçsin. Sonraki kelimeler tahtadakilere bağlansın.",
      "Kelimen hazırsa yeşil oyna düğmesine bas.",
      "Renkli kareler puanını artırır. En çok puanı toplayan kazanır!"
    ],
    "soz_izi": [
      "Beş harfli gizli kelimeyi bul. Beş tahmin hakkın var.",
      "İlk satırdaki kelime sana ipucu verir. Sen de kelimeni yaz, dene düğmesine bas.",
      "Yeşil harf doğru yerde. Sarı harf kelimede var ama yeri yanlış. Gri harf kelimede yok.",
      "Renklere bak, yeni bir kelime dene!"
    ],
    "cengel_bulmaca": [
      "Bir numara ya da resim seç, ipucunu oku.",
      "Cevabı ok yönünde yaz. Her kutuya bir harf gelsin.",
      "Doğru kelimenin kutuları yeşile döner.",
      "Takılırsan harf ver düğmesine bas. Her seviyede on hakkın var."
    ],
    "34_harfte": [
      "Çarkı çevir. Üçgenin gösterdiği harfin sorusu gelir.",
      "Harf taşlarına dokun, cevabı yaz.",
      "Takılırsan ipucu al ya da pas geç.",
      "Hızlı turda soruyu dinle, üç saniye düşün. Cevap açılınca bildim ya da bilemedim düğmesine bas."
    ]
  };
  const MUZIK = '34_harfte_genel_muzik_dongu';
  const efektler = ['harf_sec','harf_sil','tas_koy','karistir','dogru','yanlis','ipucu','bitis','cark_tik','cark_dur'];
  const hizlar = [1, 1.19, 1.33, 1.50, 1.78, 2, 2.38];
  const tercihAnahtari = 'ota-oyun-ses-1';
  const dinleyenler = new Set();
  const cerceve = window.frameElement;
  const ust = cerceve?.ownerDocument || document;
  const anaAlan = ust.querySelector('.oynatici, [data-tam-ekran]') || ust.body;
  const Audio = window.AudioContext || window.webkitAudioContext;
  let baglam, muzik, kazanc, muzikBekliyor = false, soru = false, anlatim = false, ornek = false;
  let ayrildi = false, yardim, panel, sesDugmesi, seslendirme, okuma = 0, okunuyor = false, tur = 0;
  const calan = new Set();
  const dosyalar = new Map();
  const tamponlar = new Map();
  let tercih = tercihOku();

  function tercihOku() {
    try {
      const kayit = JSON.parse(localStorage.getItem(tercihAnahtari));
      if (typeof kayit?.muzik === 'boolean' && typeof kayit?.efekt === 'boolean') return kayit;
    } catch {}
    return {muzik:true, efekt:true};
  }
  const acik = () => tercih.muzik || tercih.efekt;
  const gorunur = () => !document.hidden && !ayrildi;
  function iste(ad) {
    if (!dosyalar.has(ad)) {
      const url = new URL(ad + '.mp3', dizin);
      const anlati = ad.startsWith('nasil_');
      if (!anlati) url.search = '?v=1';
      dosyalar.set(ad, fetch(url, anlati ? {cache:'no-cache'} : {}).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
    }
    return dosyalar.get(ad);
  }
  function cozumle(ad) {
    if (!tamponlar.has(ad)) {
      const sonuc = iste(ad).then(veri => veri && baglam.decodeAudioData(veri)).catch(() => null);
      tamponlar.set(ad, sonuc);
    }
    return tamponlar.get(ad);
  }
  if (Audio) {
    efektler.forEach(iste);
    if (tercih.muzik) iste(MUZIK);
  }

  function muzikDuzeyi(sure) {
    if (!kazanc) return;
    const t = baglam.currentTime, g = kazanc.gain;
    if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t);
    else { const v = g.value; g.cancelScheduledValues(t); g.setValueAtTime(v,t); }
    g.linearRampToValueAtTime(!tercih.muzik ? 0 : (soru || anlatim) ? 0.08 : 0.30, t + sure);
  }
  async function muzikBaslat() {
    if (!baglam || muzik || muzikBekliyor || !tercih.muzik || !gorunur()) return;
    muzikBekliyor = true;
    const veri = await cozumle(MUZIK);
    muzikBekliyor = false;
    if (!veri || !tercih.muzik || !gorunur()) return;
    muzik = baglam.createBufferSource();
    muzik.buffer = veri;
    muzik.loop = true;
    muzik.loopStart = 15.169;
    muzik.loopEnd = 59.208;
    kazanc = baglam.createGain();
    kazanc.gain.value = 0;
    muzik.connect(kazanc).connect(baglam.destination);
    muzik.start();
    muzikDuzeyi(1);
  }
  function baslat() {
    if (!Audio || !gorunur()) return;
    if (!baglam) {
      try { baglam = new Audio(); } catch { return; }
      efektler.forEach(cozumle);
    }
    if (baglam.state !== 'running') baglam.resume().catch(() => {});
    muzikBaslat();
  }
  function sesleriKes() {
    ++tur;
    for (const ses of calan) ses.stop();
    calan.clear();
  }
  async function efekt(ad, {hiz = 1, seviye = 0.8, sure} = {}) {
    if (!baglam || !tercih.efekt || ornek || !gorunur() || !efektler.includes(ad)) return;
    const baslangic = tur, istekAni = baglam.currentTime;
    const veri = await cozumle(ad);
    if (!veri || baslangic !== tur || ornek || !tercih.efekt || !gorunur()) return;
    // Çark duruşu geç yüklense de soru kaydının başlangıcını örtmesin.
    if (sure !== undefined) {
      sure -= baglam.currentTime - istekAni;
      if (sure <= 0) return;
    }
    const ses = baglam.createBufferSource(), vol = baglam.createGain();
    ses.buffer = veri;
    ses.playbackRate.value = hiz;
    vol.gain.value = seviye;
    ses.connect(vol).connect(baglam.destination);
    calan.add(ses);
    ses.onended = () => calan.delete(ses);
    const t = baglam.currentTime;
    ses.start(t);
    if (sure && sure < veri.duration / hiz) {
      vol.gain.setValueAtTime(seviye, t + Math.max(0, sure - .05));
      vol.gain.linearRampToValueAtTime(0, t + sure);
      ses.stop(t + sure);
    }
  }
  function tercihAyarla(yeni, kaydet = true) {
    tercih = yeni;
    if (kaydet) {
      try { localStorage.setItem(tercihAnahtari, JSON.stringify(tercih)); } catch {}
    }
    if (!tercih.efekt) sesleriKes();
    if (!acik()) sustur();
    if (tercih.muzik) muzikBaslat();
    muzikDuzeyi(tercih.muzik ? .5 : .03);
    yansit();
    dinleyenler.forEach(fn => fn());
  }
  window.addEventListener('storage', e => {
    if (e.key === tercihAnahtari || e.key === null) tercihAyarla(tercihOku(), false);
  });
  function gorunurluk() {
    if (!gorunur()) {
      sustur();
      sesleriKes();
      baglam?.suspend().catch(() => {});
    } else if (baglam) baslat();
  }
  document.addEventListener('visibilitychange', gorunurluk);
  window.addEventListener('pagehide', () => { ayrildi = true; gorunurluk(); });
  window.addEventListener('pageshow', () => {
    if (!ayrildi) return;
    ayrildi = false;
    tercihAyarla(tercihOku(), false);
    gorunurluk();
  });
  function etkinlestir(alan) {
    const olaylar = ['pointerdown','touchend','keydown','click'];
    function dokun() {
      baslat();
      if (baglam?.state === 'running') {
        olaylar.forEach(ad => alan.removeEventListener(ad, dokun, true));
      }
    }
    olaylar.forEach(ad => alan.addEventListener(ad, dokun, {capture:true, passive:true}));
  }
  etkinlestir(oyun === 'cengel_bulmaca' ? anaAlan : window);

  // Diyaloglar üst belgede açılır, kısa ekranlarda da tüm oyun alanını örter.
  for (const belge of new Set([document, ust])) {
    if (belge.querySelector('link[data-oyun-ses]')) continue;
    const stil = belge.createElement('link');
    stil.rel = 'stylesheet';
    stil.href = new URL('../css/oyun-ses.css?v=1', script.src).href;
    stil.dataset.oyunSes = '';
    belge.head.appendChild(stil);
  }
  const simge = (d) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + d + '"/></svg>';
  const hoparlor = 'M3 9h4l5-4v14l-5-4H3z';
  const kapat = '<button type="button" class="os-kapat" aria-label="Kapat">' + simge('M6 6l12 12M18 6 6 18') + '</button>';
  function pencere(tur, html) {
    const d = ust.createElement('dialog');
    d.className = 'os-pencere os-' + tur;
    d.setAttribute('aria-labelledby', 'os-baslik-' + tur);
    d.innerHTML = html;
    anaAlan.appendChild(d);
    d.querySelector('.os-kapat').onclick = () => d.close();
    d.addEventListener('click', e => {
      if (e.target !== d) return;
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
    d.addEventListener('keydown', e => e.stopPropagation());
    return d;
  }
  function yansit() {
    if (sesDugmesi) {
      sesDugmesi.innerHTML = simge(hoparlor + (acik() ? 'M16 8q4 4 0 8M19 5q7 7 0 14' : 'M16 9l6 6M22 9l-6 6'));
      sesDugmesi.title = 'Ses ayarları';
      sesDugmesi.setAttribute('aria-label', 'Ses ayarları, müzik ' + (tercih.muzik ? 'açık' : 'kapalı') + ', efektler ' + (tercih.efekt ? 'açık' : 'kapalı'));
    }
    panel?.querySelectorAll('[role=switch]').forEach(b => b.setAttribute('aria-checked', String(tercih[b.dataset.ayar])));
  }
  function panelKonumu() {
    if (!panel?.open) return;
    const r = sesDugmesi.getBoundingClientRect();
    const kapsayici = sesDugmesi.ownerDocument === ust ? {top:0,left:0} : cerceve.getBoundingClientRect();
    const x = kapsayici.left + r.left, y = kapsayici.top + r.top;
    const w = ust.documentElement.clientWidth, h = ust.documentElement.clientHeight;
    panel.style.left = Math.max(8, Math.min(x + r.width/2 - panel.offsetWidth/2, w-panel.offsetWidth-8)) + 'px';
    const alt = y + r.height + 8;
    panel.style.top = Math.max(8, Math.min(h-panel.offsetHeight-8, alt + panel.offsetHeight + 8 > h ? y-panel.offsetHeight-8 : alt)) + 'px';
  }
  function panelAc() {
    baslat();
    if (!panel) {
      panel = pencere('panel',
        '<div class="os-bas"><h2 id="os-baslik-panel">Ses ayarları</h2>' + kapat + '</div>' +
        '<button type="button" role="switch" data-ayar="muzik">Müzik</button>' +
        '<button type="button" role="switch" data-ayar="efekt">Efektler</button>');
      panel.querySelectorAll('[role=switch]').forEach(b => {
        b.onclick = () => {
          const k = b.dataset.ayar;
          baslat();
          tercihAyarla({...tercih, [k]:!tercih[k]});
        };
      });
      panel.onclose = () => {
        ust.defaultView.removeEventListener('resize',panelKonumu);
        sesDugmesi.setAttribute('aria-expanded','false');
        sesDugmesi.focus({preventScroll:true});
      };
    }
    yansit();
    panel.showModal();
    panelKonumu();
    ust.defaultView.addEventListener('resize',panelKonumu);
    sesDugmesi.setAttribute('aria-expanded','true');
    panel.querySelector('[role=switch]').focus({preventScroll:true});
  }

  let eylemler = {}, satirlar, dinle, durum, araZaman;
  function belirt(sira) {
    satirlar.forEach((b,i) => {
      if (i === sira) {
        b.setAttribute('aria-current','step');
        b.scrollIntoView({block:'nearest'});
      } else b.removeAttribute('aria-current');
    });
  }
  function okumaDurumu(aktif) {
    okunuyor = aktif;
    dinle.innerHTML = aktif ? simge('M8 6v12M16 6v12') + 'Durdur' : simge('M6 4l13 8-13 8Z') + 'Dinle';
    if (!aktif && anlatim) { anlatim = false; muzikDuzeyi(.5); }
  }
  function sustur() {
    ++okuma;
    clearTimeout(araZaman);
    if (seslendirme) {
      seslendirme.onended = null;
      seslendirme.stop();
      seslendirme = null;
    }
    if (okunuyor) { belirt(-1); okumaDurumu(false); }
  }
  async function oku(tek, otomatik = false) {
    sustur();
    baslat();
    durum.textContent = '';
    if (!baglam) {
      if (!otomatik) durum.textContent = 'Ses bu tarayıcıda kullanılamıyor.';
      return;
    }
    // Hazır olmayan kayıtlar oyunun bir sonraki açılışında yeniden aranır.
    const istek = okuma;
    const siralar = tek === undefined ? [0,1,2,3] : [tek];
    const kayitlar = siralar.map(i => cozumle('nasil_' + oyun + '_' + (i+1)));
    okumaDurumu(true);
    let okundu = false;
    async function sonraki() {
      while (siralar.length) {
        const i = siralar.shift();
        const veri = await kayitlar.shift();
        if (istek !== okuma || !yardim.open || !gorunur()) return;
        if (!veri) continue;
        if (!okundu) { anlatim = true; muzikDuzeyi(.1); }
        okundu = true;
        belirt(i);
        seslendirme = baglam.createBufferSource();
        seslendirme.buffer = veri;
        seslendirme.connect(baglam.destination);
        seslendirme.onended = () => {
          if (istek !== okuma) return;
          seslendirme = null;
          belirt(-1);
          if (siralar.length) araZaman = setTimeout(sonraki,400);
          else sustur();
        };
        seslendirme.start();
        return;
      }
      if (!okundu && !otomatik) durum.textContent = 'Ses kaydı henüz hazır değil.';
      sustur();
    }
    sonraki();
  }
  function yardimHazirla() {
    const liste = metinler[oyun].map((metin,i) =>
      '<li><button type="button"><span aria-hidden="true">' + (i+1) + '</span>' + metin + '</button></li>').join('');
    yardim = pencere('yardim',
      '<div class="os-bas"><h2 id="os-baslik-yardim">Nasıl oynanır?</h2>' + kapat + '</div>' +
      '<ol>' + liste + '</ol><p role="status"></p>' +
      '<div class="os-eylemler"><button type="button" class="os-dinle"></button>' +
      '<button type="button" data-git="ornek">Örnek oyun</button>' +
      '<button type="button" data-git="kurallar">Tüm kurallar</button>' +
      '<button type="button" class="os-basla">Oyuna başla</button></div>');
    satirlar = yardim.querySelectorAll('li button');
    durum = yardim.querySelector('[role=status]');
    dinle = yardim.querySelector('.os-dinle');
    okumaDurumu(false);
    satirlar.forEach((b,i) => b.onclick = () => oku(i));
    dinle.onclick = () => okunuyor ? sustur() : oku();
    yardim.querySelector('.os-basla').onclick = () => yardim.close();
    yardim.querySelectorAll('[data-git]').forEach(b => {
      b.onclick = () => {
        sustur();
        yardim.close();
        eylemler[b.dataset.git]?.();
      };
    });
    yardim.addEventListener('cancel', sustur);
    yardim.addEventListener('close', () => {
      if (yardim.open) return;
      sustur();
      window.dispatchEvent(new CustomEvent('yardimdurum',{detail:false}));
    });
    yardim.addEventListener('click', e => {
      if (e.target.closest('.os-kapat, .os-basla')) sustur();
    },true);
  }
  function secenekler() {
    yardim?.querySelectorAll('[data-git]').forEach(b => b.hidden = !eylemler[b.dataset.git]);
  }
  function yardimAc() {
    baslat();
    if (!yardim) yardimHazirla();
    if (yardim.open) return;
    secenekler();
    durum.textContent = '';
    window.dispatchEvent(new CustomEvent('yardimdurum',{detail:true}));
    yardim.showModal();
    if (acik()) oku(undefined, true);
  }
  function araclariBagla(grup) {
    if (!grup || sesDugmesi) return;
    const yardimTus = grup.querySelector('.oyun-yardim');
    sesDugmesi = grup.ownerDocument.createElement('button');
    sesDugmesi.type = 'button';
    sesDugmesi.className = 'os-ses';
    sesDugmesi.setAttribute('aria-haspopup','dialog');
    sesDugmesi.setAttribute('aria-expanded','false');
    sesDugmesi.onclick = panelAc;
    yardimTus.before(sesDugmesi);
    yardimTus.setAttribute('aria-haspopup','dialog');
    yardimTus.onclick = yardimAc;
    yardimTus.disabled = false;
    grup.addEventListener('keydown', e => {
      if (e.key !== 'Escape') e.stopPropagation();
    });
    if (grup.ownerDocument !== document) etkinlestir(grup);
    yansit();
  }

  window.OyunSes = {
    baslat, acik, efekt, yardimAc, panelAc, araclariBagla,
    baglam: () => baglam,
    harf: no => efekt('harf_sec', {hiz: hizlar[Math.min(7,Math.max(1,no))-1]}),
    efektAcik: () => tercih.efekt,
    tumunuAyarla: deger => tercihAyarla({muzik:deger, efekt:deger}),
    degisince: fn => dinleyenler.add(fn),
    ornek: aktif => { ornek = aktif; if (aktif) sesleriKes(); },
    konusma: aktif => { soru = aktif; muzikDuzeyi(aktif ? .1 : .5); },
    yardimBagla: yeni => { eylemler = yeni; secenekler(); }
  };
  if (oyun === 'cengel_bulmaca') {
    eylemler.kurallar = () => document.getElementById('oyun-kilavuz').showModal();
    araclariBagla(document.querySelector('.uygulama-arac'));
  } else if (oyun === '34_harfte') {
    araclariBagla(ust.querySelector('.oyun-34-arac'));
  }
})();
