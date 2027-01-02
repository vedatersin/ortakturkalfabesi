(() => {
  'use strict';

  const yol = document.querySelector('.yol');
  const kok = document.body.dataset.kok;
  const ulkeListesi = document.getElementById('ulkeler-listesi');
  const durakSayfasi = ulkeListesi ? '' : 'alfabe/index.html';
  const tuslar = yol.querySelector('.yol-tuslar');
  const baglar = [...tuslar.querySelectorAll('a')];
  const alfabe = baglar.map(a => a.textContent);
  const adresler = new Map(baglar.map(a => [a.textContent, a.getAttribute('href')]));
  const ekler = { Ə: 'Açık e', X: 'Çapraz x', Q: 'Kuyruklu q', Ñ: 'Geniz n’si', Ū: 'Kısa u' };
  const ikon = ad => `<svg class="y-ikon" aria-hidden="true"><use href="#y-${ad}"/></svg>`;
  const kucuk = h => h.toLocaleLowerCase('tr');
  const cift = h => h + kucuk(h);
  const bayrak = u => `<img class="yol-bayrak" src="${kok}assets/img/bayrak/${u.kod}.svg" alt="">`;

  // Harfin alfabede yer almaması, sesin o dilde hiç bulunmadığı anlamına gelmez.
  const ulkeler = [
    {
      kod: 'tr', id: 'turkiye', ad: 'Türkiye', dil: 'Türkiye Türkçesi', pul: 'istanbul',
      yok: 'ƏXQÑŪ', baslik: 'Ada’nın zarfı',
      not: 'Ada, zarfı açmadan önce kendi alfabesindeki 29 harfi sayıyor. Diğer beş harfin izini sürmek için ilk kartı çeviriyor.'
    },
    {
      kod: 'az', id: 'azerbaycan', ad: 'Azerbaycan', dil: 'Azerbaycan Türkçesi', pul: 'baku',
      yok: 'ÑŪ', soz: 'vətən', ses: 'veten.mp3', anlam: 'vatan',
      not: 'İlk kartta <b>vətən</b> yazıyor. Türkçede “vatan” dediğimiz bu sözcükte iki tane açık e var. <b>Ə</b> harfini iki yerde de bulabildin mi?'
    },
    {
      kod: 'uz', id: 'ozbekistan', ad: 'Özbekistan', dil: 'Özbek Türkçesi', pul: 'semerkant',
      yok: 'CƏIÑŪÜ', yazim: { Ç: 'Ch', Ğ: 'Gʻ', İ: 'I', Ö: 'Oʻ', Ş: 'Sh' },
      soz: 'xalq', ses: 'xalq.mp3', anlam: 'halk',
      not: 'İkinci kartta <b>xalq</b> yazıyor. Başındaki <b>x</b> ve sonundaki <b>q</b> harflerine dikkat et. “Halk” sözcüğünü tanıdın mı?',
      aciklama: 'Oklar, ortak harfin Özbekçede nasıl yazıldığını gösterir. Ñ ayrı bir harf değildir, bu ses ng ile yazılır.'
    },
    {
      kod: 'kz', id: 'kazakistan', ad: 'Kazakistan', dil: 'Kazak Türkçesi', pul: 'astana',
      yok: 'CX', yazim: { Ə: 'Ä' }, soz: 'teñiz', ses: 'teniz.mp3', anlam: 'deniz',
      not: 'Üçüncü kartta dalga gibi bir işaret var. <b>Teñiz</b>, “deniz” demek. <b>Ñ</b> harfini dinle. Bir de “su” anlamındaki <b>sū</b> sözcüğünde kısa u’yu duy.',
      aciklama: 'Kazak Türkçesi için önerilen Latin alfabesinde Ə yerine Ä yazılır. Kiril alfabesindeki karşılığı Ә harfidir.',
      kiril: { A:'А', B:'Б', Ç:'Ч', Ə:'Ә', Ğ:'Ғ', H:'Х/Һ', I:'Ы', İ:'І/И', J:'Ж', Q:'Қ', Ñ:'Ң', Ö:'Ө', Ş:'Ш', U:'У', Ū:'Ұ', Ü:'Ү', Y:'Й' }
    },
    {
      kod: 'kg', id: 'kirgizistan', ad: 'Kırgızistan', dil: 'Kırgız Türkçesi', pul: 'kirgizistan',
      yok: 'CƏĞXQŪ', soz: 'deñiz', ses: 'deniz.mp3', anlam: 'deniz',
      not: 'Son karttaki <b>deñiz</b> de “deniz” demek. <b>Teñiz</b> ile <b>deñiz</b> arasında tek bir harf değişmiş. İki sözcüğü de dinle. Hangi harf değişmiş?',
      aciklama: 'Kırgız Türkçesi için önerilen Latin alfabesinde Ñ harfi var. Kiril alfabesinde aynı ses Ң ile yazılır.',
      kiril: { A:'А', B:'Б', Ç:'Ч', H:'Х', I:'Ы', İ:'И', J:'Ж', Ñ:'Ң', Ö:'Ө', Ş:'Ш', U:'У', Ü:'Ү', Y:'Й' }
    }
  ];
  const yazim = (u, h) => u.yazim?.[h] || h;
  const notlar = {
    C: 'Kırgızca ve Özbekçe için önerilen alfabelerde J, Türkçedeki C sesini de gösterir.',
    Ə: 'Açık e, Azerbaycan’da Ə, Kazakça önerisinde Ä ile gösterilir.',
    I: 'Bu, noktasız I harfidir. Özbekçedeki I i, ortak alfabedeki noktalı İ i ile eşleşir.',
    İ: 'Özbekçede büyük harf I, küçük harf i biçimindedir.',
    J: 'Kırgızca ve Özbekçe için önerilen alfabelerde J, Türkçedeki C sesini de gösterir.',
    Ñ: 'Özbekçede Ñ ayrı bir harf olarak yer almaz. Bu ses için ng kullanılır.'
  };

  const sonuc = document.getElementById('yol-sonuc');
  const pencere = yol.querySelector('.yol-pencere');
  const pencereSonucu = pencere?.querySelector('.yol-sonuc');
  let secili;

  function karsilastir(h) {
    const karsiliklar = ulkeler.map(u => {
      const varMi = !u.yok.includes(h);
      const latin = yazim(u, h);
      const kiril = u.kiril?.[h];
      const bicim = latin === h ? cift(h) : (h === 'İ' ? 'Ii' : latin === 'Ä' ? 'Ää' : latin);
      return `<a href="${durakSayfasi}#${u.id}" title="${u.ad} durağına git" class="yol-karsilik ${varMi ? '' : 'yok'}">
        <span class="yol-isim">${bayrak(u)}${u.ad}</span>
        <strong>${varMi ? bicim : '–'}</strong>
        <span class="yol-durum">${ikon(varMi ? 'var' : 'yok')}Karşılığı ${varMi ? 'var' : 'yok'}</span>
        ${kiril ? `<small>Kiril · ${kiril}</small>` : ''}
      </a>`;
    }).join('');
    return `<div class="yol-ornek">
        <b>${cift(h)}</b>
        <a class="yol-bag" aria-label="${h} harfini ayrıntılı incele" href="${adresler.get(h)}">${ekler[h] || h + ' harfi'} ${ikon('ok')}</a>
      </div>
      <div class="yol-ulke-grubu">${karsiliklar}</div>
      <p class="yol-aciklama">${notlar[h] ? notlar[h] + ' ' : ''}Kazakça ve Kırgızca için önerilen Latin harfleri gösteriliyor.</p>`;
  }

  function harfiSec(h, ac = false) {
    secili = h;
    const html = karsilastir(h);
    for (const tus of tuslar.children) {
      const etkin = tus.textContent === h;
      tus.setAttribute('aria-pressed', etkin);
      tus.tabIndex = etkin ? 0 : -1;
    }
    sonuc.innerHTML = html;
    if (ac) {
      pencereSonucu.innerHTML = html;
      if (!pencere.open) pencere.showModal();
    }
  }

  // Bağlantılar betiksiz görünümde harf sayfasına gider.
  tuslar.replaceChildren(...alfabe.map(h => {
    const tus = document.createElement('button');
    tus.type = 'button';
    tus.textContent = h;
    tus.setAttribute('aria-label', h + (ekler[h] ? ', ' + ekler[h] : '') + '. Beş ülkede karşılaştır');
    tus.setAttribute('aria-controls', 'yol-sonuc');
    if (ekler[h]) tus.classList.add('yol-ozel');
    tus.addEventListener('click', () => {
      harfiSec(h);
      // Küçük ekranda sonuçlar tuşların altında kalmasın.
      const son = sonuc.getBoundingClientRect().bottom;
      if (son > innerHeight - 12) {
        const kayma = Math.min(son - innerHeight + 12, tus.getBoundingClientRect().top - 78);
        if (kayma > 0) window.scrollBy({top:kayma});
      }
    });
    return tus;
  }));
  harfiSec('Ə');
  tuslar.addEventListener('keydown', e => {
    const n = alfabe.indexOf(e.target.textContent);
    const sutun = getComputedStyle(tuslar).gridTemplateColumns.split(' ').length;
    const hedef = { ArrowLeft:n-1, ArrowRight:n+1, ArrowUp:n-sutun, ArrowDown:n+sutun,
      Home:0, End:alfabe.length-1 }[e.key];
    const harf = alfabe.find(h => h === e.key.toLocaleUpperCase('tr'));
    if (e.altKey || e.metaKey || e.ctrlKey || (hedef === undefined && !harf)) return;
    e.preventDefault();
    harfiSec(harf || alfabe[(hedef + alfabe.length) % alfabe.length]);
    tuslar.children[alfabe.indexOf(secili)].focus();
  });

  // Ana sayfa yalnızca harf karşılaştırmasını içerir.
  if (!ulkeListesi) return;
  const film = document.getElementById('ota-nedir-video');
  pencere.querySelector('.yol-kapat').onclick = () => pencere.close();
  pencere.addEventListener('click', e => {
    if (e.target.closest('.yol-karsilik')) pencere.close();
    if (e.target === pencere) {
      const alan = pencere.getBoundingClientRect();
      if (e.clientX < alan.left || e.clientX > alan.right || e.clientY < alan.top || e.clientY > alan.bottom) pencere.close();
    }
  });
  pencere.querySelectorAll('.yol-gecis button').forEach((el, i) => {
    el.onclick = () => harfiSec(alfabe[(alfabe.indexOf(secili) + (i ? 1 : -1) + alfabe.length) % alfabe.length], true);
  });

  function dinle(soz, ses) {
    return `<button type="button" class="yol-dinle" data-ses="${ses}" aria-label="${soz} sözcüğünü dinle">
      ${ikon('ses')}${soz} <span>Dinle</span></button>`;
  }
  function grup(u, varMi) {
    const harfler = alfabe.filter(h => u.yok.includes(h) !== varMi);
    const durum = varMi ? 'var' : 'yok';
    return `<div class="yol-grup ${durum}">
      <h4>${ikon(durum)}Karşılığı ${durum} <span>${harfler.length} harf</span></h4>
      <div class="yol-harfler">${harfler.map(h => {
        const fark = yazim(u, h) !== h;
        const ad = fark ? `, ${yazim(u, h)} ile yazılır` : '';
        return `<button type="button" class="${fark ? 'yol-fark' : ''}" data-harf="${h}" aria-haspopup="dialog"
          aria-label="${h}${ad}, ${u.ad} için karşılığı ${durum}. Beş ülkede karşılaştır">${h}${fark ? `<span>${ikon('ok')} ${yazim(u, h)}</span>` : ''}</button>`;
      }).join('')}</div>
    </div>`;
  }
  function durak(u, i) {
    const baslik = u.baslik || `${u.soz} · ${u.anlam}`;
    return `<article class="yol-durak" id="${u.id}" aria-labelledby="ad-${u.id}">
      <div class="yol-en">
        <div class="yol-portre">
          <figure>
            <div class="yol-resim">
              <img loading="lazy" width="800" height="800" src="../assets/img/harf-yolculugu/${u.kod}.webp"
                alt="${u.soz ? u.ad + ' kartında ' + u.soz + ' sözcüğünü gösteren çocuk' : 'Ada elinde turkuaz zarfı tutuyor.'}">
              ${u.soz ? `<span aria-hidden="true">${u.soz}</span>` : ''}
            </div>
            <figcaption>${baslik}</figcaption>
          </figure>
          <div class="yol-pul" aria-hidden="true"><img loading="lazy" src="../assets/img/harf-yolculugu/${u.pul}.webp" width="330" height="300" alt=""><svg><use href="#y-damga"/></svg></div>
          <svg class="yol-isin" aria-hidden="true"><use href="#y-isik"/></svg>
        </div>
        <div class="yol-mektup">
          <span class="yol-sira">${i ? i + '. kart' : 'Başlangıç'} <i></i> ${u.dil}${u.kiril ? ' · Latin önerisi' : ''}</span>
          <h3 id="ad-${u.id}">${bayrak(u)}${u.ad}</h3>
          <p>${u.not}</p>
          ${u.soz ? `<div class="yol-sesler">${dinle(u.soz, u.ses)}${u.kod === 'kz' ? dinle('sū','su.wav') : u.kod === 'kg' ? dinle('teñiz','teniz.mp3') : ''}</div>` : ''}
          ${grup(u, true)}
          ${grup(u, false)}
          ${u.aciklama ? `<p class="yol-dipnot">${u.aciklama}</p>` : ''}
        </div>
      </div>
    </article>`;
  }
  ulkeListesi.innerHTML = ulkeler.map(durak).join('');
  // Her harf grubuna Tab ile girilir, gruptaki harfleri oklar dolaşır.
  ulkeListesi.querySelectorAll('.yol-harfler').forEach(grup => {
    const dizi = [...grup.children];
    dizi.forEach((tus, i) => tus.tabIndex = i ? -1 : 0);
    grup.addEventListener('keydown', e => {
      const tus = e.target.closest('button');
      if (!tus || e.altKey || e.ctrlKey || e.metaKey) return;
      const n = dizi.indexOf(tus);
      const sutun = dizi.filter(t => t.offsetTop === dizi[0].offsetTop).length;
      const hedef = { ArrowRight:n+1, ArrowLeft:n-1, ArrowUp:n-sutun, ArrowDown:n+sutun, Home:0, End:dizi.length-1 }[e.key];
      if (hedef === undefined) return;
      e.preventDefault();
      const yeni = dizi[(hedef + dizi.length) % dizi.length];
      dizi.forEach(t => t.tabIndex = t === yeni ? 0 : -1);
      yeni.focus();
    });
  });
  ulkeListesi.addEventListener('click', e => {
    const tus = e.target.closest('[data-harf]');
    if (tus) harfiSec(tus.dataset.harf, true);
  });

  const ses = new Audio();
  const durdur = () => {
    ses.pause();
    ulkeListesi.querySelector('.caliyor')?.classList.remove('caliyor');
  };
  film.addEventListener('play', durdur);
  ses.addEventListener('ended', durdur);
  ulkeListesi.querySelectorAll('[data-ses]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const caliyor = btn.classList.contains('caliyor');
      durdur();
      if (caliyor) return;
      film.pause();
      ses.src = '../assets/film/harf-yolculugu/' + btn.dataset.ses;
      btn.classList.add('caliyor');
      try { await ses.play(); }
      catch (hata) {
        if (hata.name !== 'AbortError') {
          durdur();
          btn.querySelector('span').textContent = 'Tekrar dene';
        }
      }
    });
  });

  const giris = document.getElementById('sozcugum');
  const kaydet = yol.querySelector('[data-defter-ekle]');
  const guncelle = () => {
    kaydet.disabled = !giris.value.trim();
    if (kaydet.nextElementSibling?.matches('.kucuk')) kaydet.nextElementSibling.remove();
  };
  giris.addEventListener('input', guncelle);
  giris.addEventListener('keydown', e => { if (e.key === 'Enter') kaydet.click(); });
  // platform.js belge düzeyinde kaydı ekledikten sonra yinelenmesini önle.
  document.addEventListener('click', e => {
    if (kaydet.contains(e.target) && kaydet.nextElementSibling?.matches('[role=status]')) kaydet.disabled = true;
  });
  guncelle();
  for (const harf of Object.keys(ekler)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = kucuk(harf);
    btn.setAttribute('aria-label', ekler[harf] + ' ekle');
    btn.onclick = () => {
      giris.focus();
      if (giris.value.length >= giris.maxLength && giris.selectionStart === giris.selectionEnd) return;
      giris.setRangeText(kucuk(harf), giris.selectionStart, giris.selectionEnd, 'end');
      guncelle();
    };
    yol.querySelector('.yol-ekle').append(btn);
  }

  // Rotanın denetim noktaları sayfa yüksekliklerinden değil, fotoğraf,
  // harf dizisi ve kartların gerçek konumlarından elde edilir.
  const iz = document.getElementById('ucus');
  const zarf = yol.querySelector('.yol-zarf');
  const sakin = matchMedia('(prefers-reduced-motion: reduce)');
  const dar = matchMedia('(max-width: 760px)');
  let bolumler = [], genislik, usten, kare, olculecek;

  function rotaKur() {
    const alan = yol.getBoundingClientRect();
    const kutu = eleman => {
      const r = eleman.getBoundingClientRect();
      return { x:r.left - alan.left, y:r.top - alan.top, w:r.width, h:r.height };
    };
    const bas = kutu(document.getElementById('zarf-cikis'));
    const harf = kutu(tuslar);
    const kartlar = [...yol.querySelectorAll('.yol-durak')].map(kutu);
    const fotograflar = [...yol.querySelectorAll('.yol-portre')].map(kutu);
    const bitis = kutu(yol.querySelector('.yol-hatira'));
    const w = alan.width;
    const darMi = dar.matches;
    const a = Math.min(w, 1550);
    const kenar = Math.max(17, harf.x * .5);
    const alt = kutu(yol.querySelector('.yol-giris')).h;
    const boy = Math.min(54, a * .045);
    let x = bas.x, y = bas.y;
    let rota = `M ${x} ${y}`;
    genislik = zarf.offsetWidth;
    bolumler = [];

    // Her kıvrım kendi kaydırma aralığına ait. Yatay geçişlerde de
    // mektup fotoğrafın bulunduğu ekran yüksekliğine geri gelir.
    const egri = (nx, ny, yolParcasi) => {
      const parca = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const d = yolParcasi + ' ' + nx + ' ' + ny;
      parca.setAttribute('d', `M ${x} ${y} ${d}`);
      bolumler.push({y, son:ny, parca, uzunluk:parca.getTotalLength()});
      rota += ' ' + d;
      x = nx;
      y = ny;
    };

    if (darMi) {
      egri(kenar, harf.y - 12, `C ${x + w*.5} ${y+60} ${w*.2} ${alt+8} ${w*.15} ${alt}
        S ${kenar} ${harf.y-48}`);
    } else {
      const cx = w*.63, cy = alt - a*.074;
      egri(w*.28, alt - a*.031, `C ${x+boy} ${y+boy*1.8} ${cx+boy} ${cy+boy} ${cx+boy} ${cy}
        C ${cx+boy} ${cy-boy} ${cx-boy*1.3} ${cy} ${cx-boy*.4} ${cy+boy*.6}
        S ${w*.45} ${alt-a*.018}`);
      egri(kenar, harf.y - 20, `C ${w*.16} ${alt-a*.04} ${kenar} ${alt+boy}`);
    }
    const ilki = kartlar[0];
    egri(kenar, ilki.y + boy, `C ${kenar*.94} ${harf.y+170} ${kenar*1.09} ${ilki.y-180}`);

    kartlar.forEach((kart, i) => {
      const ters = i % 2 === 1;
      const isaret = ters ? -1 : 1;
      const son = kart.y + kart.h;
      const karsi = w - x;
      const fark = darMi ? 0 : kenar*.34;
      const donus = darMi ? 48 : Math.min(a*.075,110);
      if (darMi) {
        const resim = fotograflar[i];
        const cevre = resim.y + resim.h;
        const yan = x + isaret * Math.min(w*.095, 56);
        const merkez = x;
        egri(yan, cevre-26, `C ${x} ${y+45} ${x} ${cevre-62}`);
        egri(merkez, cevre+22, `C ${yan+isaret*20} ${cevre-10} ${merkez} ${cevre-6}`);
      }
      egri(x, son - donus, `C ${x+isaret*fark} ${y+kart.h*.18} ${x-isaret*fark} ${son-kart.h*.32}`);
      if (i === kartlar.length-1) {
        egri(bitis.x + bitis.w*.06, bitis.y + bitis.h*.055, `C ${x} ${son+donus*.4} ${w*.28} ${son-donus*.08}`);
        return;
      }
      const mx = w*.5, b = boy*isaret;
      egri(karsi, son + donus, `C ${x} ${son+donus*.38} ${mx+b} ${son+boy*1.2} ${mx+b} ${son}
        C ${mx+b} ${son-boy*1.25} ${mx-b} ${son-boy*1.25} ${mx-b} ${son}
        S ${karsi} ${son-donus*.38}`);
    });
    iz.setAttribute('d', rota);
    usten = bas.y;
    zarf.style.visibility = 'visible';
  }
  function ucus() {
    kare = 0;
    if (olculecek) {
      rotaKur();
      olculecek = false;
    }
    const merkez = Math.min(usten, innerHeight / 2) - yol.getBoundingClientRect().top;
    const hedef = sakin.matches ? usten : Math.max(usten, merkez);
    const b = bolumler.find(p => hedef < p.son) || bolumler.at(-1);
    zarf.parentElement.classList.toggle('yol-teslim', b === bolumler.at(-1));
    const oran = Math.min(1, Math.max(0,(hedef - b.y) / (b.son - b.y)));
    const nokta = b.parca.getPointAtLength(oran*b.uzunluk);
    const kalan = Math.max(0,1 - (hedef-usten)/165);
    const pay = Math.min(nokta.x, yol.clientWidth-nokta.x);
    const genis = Math.min(112, Math.max(30, pay*1.65));
    const oranZarf = kalan + (1-kalan) * Math.min(1, genis / genislik);
    const aci = -12*kalan + (1-kalan)*Math.sin((hedef-usten)*.02)*14;
    zarf.style.transform = `translate3d(${nokta.x}px,${nokta.y}px,0) translate(-50%,-50%) rotate(${aci}deg) scale(${oranZarf})`;
  }
  function guncelKare() {
    if (!kare) kare = requestAnimationFrame(ucus);
  }
  function yeniRota() {
    olculecek = true;
    guncelKare();
  }
  const olcek = new ResizeObserver(yeniRota);
  olcek.observe(yol);
  olcek.observe(sonuc);
  window.addEventListener('resize', yeniRota);
  window.addEventListener('scroll', guncelKare, {passive:true});
  document.fonts.ready.then(yeniRota);
  sakin.addEventListener('change', guncelKare);
  const filmAdi = document.getElementById('film-adi');
  const devam = yol.querySelector('.yol-devam');
  film.addEventListener('play', () => {
    yol.classList.add('yol-izleniyor');
    filmAdi.hidden = false;
    devam.hidden = true;
  });
  film.addEventListener('ended', () => {
    yol.classList.remove('yol-izleniyor');
    filmAdi.hidden = true;
    devam.hidden = false;
    if (!sakin.matches) zarf.animate([{translate:'0 0'},{translate:'0 -18px'},{translate:'0 0'}],{duration:800,iterations:2});
  });
  yeniRota();

})();
