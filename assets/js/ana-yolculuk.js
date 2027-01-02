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
  const duraklar = [...rota.querySelectorAll(".rota-durak")];
  const iz = rota.querySelector(".rota-iz svg");
  const zarf = rota.querySelector(".rota-iz img");
  const sakin = matchMedia("(prefers-reduced-motion: reduce)");
  const bolumler = [];
  let kare = 0;

  // Her dönüş, iki durak arasındaki boşlukta gerçekleşir. Dar ekranda da
  // zarf ve yol aynı SVG eğrisini izler, yazının üzerinden geçmez.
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
    const bitis = alan.height - Math.min(120, Math.max(en * .072, 62));
    let x = en * .74, y = zarf.offsetWidth * .48;

    iz.replaceChildren();
    bolumler.length = 0;
    function egri(sonX, sonY, yol) {
      const parca = document.createElementNS(iz.namespaceURI, "path");
      parca.setAttribute("d", "M" + x + " " + y + " " + yol + " " + sonX + " " + sonY);
      iz.append(parca);
      bolumler.push({parca, ust:y, alt:sonY, uzunluk:parca.getTotalLength()});
      x = sonX;
      y = sonY;
    }
    const basla = kutular[0].ust;
    egri(sol, basla + 40, `C${en * .59} ${basla * 1.1} ${sol} ${-basla * .32}`);
    kutular.forEach((kutu, i) => {
      const yon = i % 2 ? -1 : 1;
      const son = kutu.alt - 36;
      const boy = son - y;
      egri(x, son, `C${x - yon * sapma} ${y + boy * .37} ${x + yon * sapma} ${son - boy * .3}`);
      const diger = kutular[i + 1];
      if (!diger) return;
      const seviye = (kutu.alt + diger.ust) / 2;
      const r = Math.min((diger.ust - kutu.alt) * .35, en * .048);
      const nx = yon > 0 ? sag : sol;
      const halka = orta + yon * en * .06;
      egri(nx, diger.ust + 40, `C${x} ${seviye + 1.9*r} ${halka - yon*2.6*r} ${seviye - 1.4*r} ${halka} ${seviye}
        c${yon * 1.9*r} ${1.12*r} ${-yon * 1.76*r} ${1.5*r} 0 0
        C${halka + yon*1.8*r} ${seviye - 1.55*r} ${nx} ${seviye - r}`);
    });
    egri(en * .43, bitis, `C${x} ${bitis} ${en * .22} ${bitis - 18}`);
    konumla();
  }

  function konumla() {
    kare = 0;
    const merkez = innerHeight * .53 - rota.getBoundingClientRect().top;
    const sira = bolumler.findIndex(b => b.alt >= merkez);
    const bolum = bolumler[sira < 0 ? bolumler.length - 1 : sira];
    const oran = sakin.matches ? 0 : Math.max(0, Math.min(1, (merkez - bolum.ust) / (bolum.alt - bolum.ust)));
    const nokta = bolum.parca.getPointAtLength(bolum.uzunluk * oran);
    const aci = (sira >= 0 && sira % 4 < 2 ? -1 : 1) * (10 + 8 * Math.sin(oran * Math.PI));
    zarf.style.transform = `translate3d(${nokta.x}px,${nokta.y}px,0) translate(-50%,-50%) rotate(${aci}deg)`;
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
