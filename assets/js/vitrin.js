/* Kitap, video ve oyun vitrinleri ile takvim. Hiçbir liste kendiliğinden ilerlemez. */
(() => {
  "use strict";

  document.querySelectorAll(".vitrin").forEach(vitrin => {
    const raf = vitrin.querySelector(".vitrin-raf");
    const kitaplar = [...raf.children];
    const bilgi = vitrin.querySelector(".vitrin-bilgi");
    const gruplar = [bilgi, ...document.querySelectorAll(`[data-vitrin="${raf.id}"]`)];
    const gecis = vitrin.querySelector(".vitrin-gecis");
    const sayi = kitaplar.length;
    const yan = Math.min(2, Math.floor(sayi / 2));
    let sira = 0;

    function goster(i) {
      sira = (i + sayi) % sayi;
      kitaplar.forEach((kitap, j) => {
        const yer = (j - sira + sayi + yan) % sayi - yan;
        if (yer <= yan) kitap.dataset.konum = yer;
        else kitap.removeAttribute("data-konum");
        kitap.tabIndex = yer === 0 ? 0 : -1;
        if (kitap.classList.contains("rota-izle")) kitap.inert = yer !== 0;
        gruplar.forEach(grup => grup.children[j].classList.toggle("acik", yer === 0));
      });
      gecis.querySelector("span").textContent = (sira + 1) + " / " + sayi;
    }

    goster(0);
    vitrin.classList.add("vitrin-hazir");
    gecis.hidden = false;
    gecis.querySelectorAll("button").forEach(btn => {
      btn.addEventListener("click", () => goster(sira + Number(btn.dataset.adim)));
    });
    vitrin.addEventListener("keydown", event => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      goster(sira + (event.key === "ArrowRight" ? 1 : -1));
      if (raf.contains(event.target)) kitaplar[sira].focus({preventScroll:true});
      if (bilgi.contains(event.target)) bilgi.children[sira].querySelector("a")?.focus({preventScroll:true});
    });

    let baslangic;
    let kaydi = false;
    raf.addEventListener("pointerdown", e => {
      kaydi = false;
      baslangic = e.isPrimary && e.button === 0 ? e : null;
    });
    raf.addEventListener("pointercancel", () => { baslangic = null; });
    raf.addEventListener("pointerup", e => {
      if (e.pointerId !== baslangic?.pointerId) return;
      const dx = e.clientX - baslangic.clientX;
      const dy = e.clientY - baslangic.clientY;
      baslangic = null;
      if (Math.abs(dx) > Math.max(35, Math.abs(dy))) {
        kaydi = true;
        goster(sira + (dx < 0 ? 1 : -1));
      }
    });

    vitrin.addEventListener("click", event => {
      if (kaydi && event.detail && raf.contains(event.target)) {
        event.preventDefault();
        return;
      }
      // Filtrelenmiş listede kapaktaki kitabın açıklamasını görünür kıl.
      const hedef = event.target.closest('a[href^="#kitap-"]');
      if (hedef && document.getElementById(hedef.hash.slice(1))?.hidden) {
        document.querySelector('[data-suz-grup="kitaplar"] [data-suz=""]').click();
      }
    });
  });

  document.querySelectorAll(".takvim-serit").forEach(alan => {
    const liste = alan.querySelector(".takvim-kayar");
    // Eski HTML önbellekten geldiğinde fotoğraf bölümünü yeniden başlatma.
    if (liste.querySelector(":scope > article.gun")) {
      alan.closest('section[aria-labelledby="b-gun"]')?.remove();
      return;
    }
    const gecis = alan.querySelector(".vitrin-gecis");
    if (liste.children.length < 2) return;
    liste.classList.add("takvim-hazir");
    gecis.hidden = false;
    function kaydir(yon) {
      // Kesirli sütun genişliğini koru, son karta kadar yuvarlama hatası birikmesin.
      const adim = liste.children[1].getBoundingClientRect().left - liste.children[0].getBoundingClientRect().left;
      const son = liste.scrollWidth - liste.clientWidth;
      const yeni = Math.round(liste.scrollLeft / adim) * adim + yon * adim;
      const yavas = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      liste.scrollTo({left:yeni < -2 ? son : yeni > son + 2 ? 0 : yeni, behavior:yavas ? "smooth" : "instant"});
    }
    gecis.querySelectorAll("button").forEach(btn => {
      btn.hidden = false;
      btn.addEventListener("click", () => kaydir(Number(btn.dataset.adim)));
    });
    liste.addEventListener("keydown", event => {
      if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
      event.preventDefault();
      const yon = event.key === "ArrowRight" ? 1 : -1;
      const kartlar = [...liste.querySelectorAll("button")];
      const sira = kartlar.indexOf(event.target);
      if (sira < 0) return kaydir(yon);
      const hedef = kartlar[(sira + yon + kartlar.length) % kartlar.length];
      hedef.focus({preventScroll:true});
      hedef.scrollIntoView({block:"nearest", inline:"nearest"});
    });
  });
})();
