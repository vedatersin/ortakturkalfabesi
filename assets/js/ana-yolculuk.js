(() => {
  "use strict";

  // Bağlantı, betik çalışmadığında da doğrudan filmi açar.
  const izle = document.querySelector(".rota-izle");
  const pencere = document.getElementById("rota-film");
  const film = pencere.querySelector("video");
  izle.addEventListener("click", event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || !pencere.showModal) return;
    event.preventDefault();
    pencere.showModal();
    document.querySelectorAll(".ota-giris video, #ota-nedir-video").forEach(video => video.pause());
    if (!film.src) film.src = izle.href;
    film.play().catch(() => { /* Oynatmaya tarayıcının denetimlerinden de başlanabilir. */ });
  });
  pencere.addEventListener("close", () => {
    film.pause();
    izle.focus({preventScroll:true});
  });
  window.addEventListener("pagehide", () => film.pause());

  // Ülke bilgi sayfasının bağlantısı, haritadaki konumunu da gösterir.
  const harita = document.getElementById("haritaDevlet");
  document.querySelectorAll(".rota-ulkeler a").forEach(bag => {
    const ulke = harita.querySelector('[data-ulke="' + bag.dataset.kod + '"]');
    const vurgula = () => ulke.classList.toggle("secili", bag.matches(":hover,:focus-visible"));
    ["pointerenter", "pointerleave", "focus", "blur"].forEach(tur => bag.addEventListener(tur, vurgula));
  });

  const rota = document.querySelector(".ana-rota");
  const duraklar = [...rota.querySelectorAll(".rota-durak, .ota-tarih")];
  const tarih = rota.querySelector(".ota-tarih");
  const fotograflar = [...tarih.querySelectorAll(".ota-kare")];
  const iz = rota.querySelector(".rota-iz svg");
  const zarf = rota.querySelector(".rota-iz img");
  const sakin = matchMedia("(prefers-reduced-motion: reduce)");
  const bolumler = [];
  let kare = 0;

  // Tarihte aşağı ve yukarı kıvrılan kesim de tek yönde ilerler.
  // Her fotoğrafın konumu, o anki ekran boyutunda çizilen çemberden gelir.
  function tarihYolu(alan) {
    const yatay = matchMedia("(width > 65rem)").matches;
    const tekSutun = matchMedia("(max-width:43rem)").matches;
    const durak = fotograflar.map((foto, i) => {
      const kutu = foto.getBoundingClientRect();
      const r = kutu.width / 2;
      const x = kutu.left - alan.left + r;
      const y = kutu.top - alan.top + r;
      const yon = i % 2 ? -1 : 1;
      if (yatay) {
        const kenar = y + yon * r * .74;
        return {
          giris:[x - r * .67, kenar], cikis:[x + r * .67, kenar],
          kavis:[x, y + yon * r * 1.17]
        };
      }
      const kenar = x - yon * r * (tekSutun ? .1 : .31);
      return {
        giris:[kenar, y - r], cikis:[kenar, y + r],
        kavis:[x + (tekSutun ? -1 : yon) * r * 1.4, y]
      };
    });
    let d = "";
    durak.forEach(({giris, kavis, cikis}, i) => {
      if (i) {
        const [x, y] = durak[i - 1].cikis;
        const [u, v] = giris;
        const kayma = yatay ? (u - x) * .15 : 0;
        const orta = (y + v) / 2;
        d += `C${x + kayma} ${orta} ${u - kayma} ${orta} ${giris}`;
      }
      d += `Q${kavis} ${cikis}`;
    });
    return {giris:durak[0].giris, cikis:durak.at(-1).cikis, d, yatay};
  }

  function ciz() {
    const alan = rota.getBoundingClientRect();
    const en = alan.width;
    const dar = matchMedia("(max-width:51rem)").matches;
    const kutular = duraklar.map(durak => {
      const kutu = durak.getBoundingClientRect();
      return {ust:kutu.top - alan.top, alt:kutu.bottom - alan.top, kenar:kutu.left};
    });
    const sol = Math.max(kutular[0].kenar * .56, kutular[0].kenar - (dar ? 36 : 78));
    const sag = en - sol;
    const orta = en / 2;
    const sapma = Math.min(sol * (dar ? .27 : .4), 45);
    const bitis = alan.height - Math.min(80, alan.width * .05 + 25);
    const serit = tarihYolu(alan);
    const tarihBoyu = Math.min(1, 44 / zarf.offsetWidth);
    let x = en * .74, y = zarf.offsetWidth * .48;

    iz.replaceChildren();
    bolumler.length = 0;
    // Yatay tarih şeridinde kaydırma aralığı ile yolun uç noktaları farklıdır.
    function ekle(sonX, sonY, d, alt = sonY, olcek = 1) {
      const parca = document.createElementNS(iz.namespaceURI, "path");
      parca.setAttribute("d", `M${x} ${y} ${d}`);
      iz.append(parca);
      const onceki = bolumler.at(-1);
      bolumler.push({parca, ust:onceki?.alt ?? y, alt, bas:onceki?.olcek ?? 1, olcek,
        uzunluk:parca.getTotalLength(), aci:sonX < orta ? -14 : 14});
      x = sonX;
      y = sonY;
    }

    function tarihtenGec(kutu, sonraki) {
      const [u, v] = serit.giris;
      const [a, b] = serit.cikis;
      const baslik = tarih.querySelector("h2").getBoundingClientRect().bottom - alan.top;
      if (serit.yatay) {
        ekle(u, v, `C${x} ${y + 110} ${x - sapma} ${v - 65} ${u} ${v}`, baslik, tarihBoyu);
      } else {
        // Dikey şeride, başlığın altındaki boşluktan gir.
        const kenar = Math.min(x, en * .05);
        const ara = (baslik + v) / 2;
        ekle(kenar, baslik, `C${x} ${y + 75} ${kenar} ${baslik - 145} ${kenar} ${baslik}`, baslik, tarihBoyu);
        ekle(u, v, `C${kenar} ${ara + 22} ${u} ${ara - 8} ${u} ${v}`, v, tarihBoyu);
      }
      ekle(a, b, serit.d, serit.yatay ? kutu.alt + 12 : b, tarihBoyu);
      const son = sonraki.ust + 48;
      const ara = (kutu.alt + sonraki.ust) / 2;
      ekle(sag, son, `C${a} ${ara} ${sag} ${ara - 55} ${sag} ${son}`);
    }

    // Harita ve takvim dâhil tüm geçişler sadece durakların arasındaki boşlukta.
    const basla = kutular[0].ust;
    ekle(sol, basla + 40, `C${en * .59} ${basla * 1.1} ${sol} ${-basla * .32} ${sol} ${basla + 40}`);
    kutular.forEach((kutu, i) => {
      const diger = kutular[i + 1];
      if (duraklar[i] === tarih) {
        tarihtenGec(kutu, diger);
        return;
      }
      const yon = x < orta ? 1 : -1;
      const son = kutu.alt - 36;
      const boy = son - y;
      ekle(x, son, `C${x - yon * sapma} ${y + boy * .37} ${x + yon * sapma} ${son - boy * .3} ${x} ${son}`);
      if (!diger || duraklar[i + 1] === tarih) return;
      const seviye = (kutu.alt + diger.ust) / 2;
      const r = Math.min((diger.ust - kutu.alt) * .32, en * .048);
      const nx = yon > 0 ? sag : sol;
      const halka = orta + yon * en * .06;
      ekle(nx, diger.ust + 40, `C${x} ${seviye + 1.9*r} ${halka - yon*2.6*r} ${seviye - 1.4*r} ${halka} ${seviye}
        c${yon * 1.9*r} ${1.12*r} ${-yon * 1.76*r} ${1.5*r} 0 0
        C${halka + yon*1.8*r} ${seviye - 1.55*r} ${nx} ${seviye - r} ${nx} ${diger.ust + 40}`);
    });
    ekle(orta, bitis, `C${x} ${bitis + 35} ${orta * .5} ${bitis - 25} ${orta} ${bitis}`);
    rota.classList.add("iz-hazir");
    konumla();
  }

  function konumla() {
    kare = 0;
    const merkez = innerHeight * .53 - rota.getBoundingClientRect().top;
    const bolum = bolumler.find(b => b.alt >= merkez) || bolumler.at(-1);
    const oran = Math.max(0, Math.min(1, (merkez - bolum.ust) / (bolum.alt - bolum.ust)));
    const nokta = bolum.parca.getPointAtLength(bolum.uzunluk * oran);
    const olcek = bolum.bas + (bolum.olcek - bolum.bas) * oran;
    const aci = bolum.aci * Math.sin(oran * Math.PI);
    zarf.style.transform = `translate3d(${nokta.x}px,${nokta.y}px,0) translate(-50%,-50%) rotate(${aci}deg) scale(${olcek})`;
    zarf.style.visibility = sakin.matches ? "hidden" : "visible";
  }
  function kaydir() {
    if (!kare && !sakin.matches) kare = requestAnimationFrame(konumla);
  }
  const boyut = new ResizeObserver(ciz);
  [rota, ...duraklar].forEach(el => boyut.observe(el));
  sakin.addEventListener("change", konumla);
  ciz();
  new IntersectionObserver(([alan]) => {
    if (alan.isIntersecting) {
      kaydir();
      window.addEventListener("scroll", kaydir, {passive:true});
    } else {
      window.removeEventListener("scroll", kaydir);
    }
  }).observe(rota);
})();
