(() => {
  const alan = document.getElementById("alfabe-karsilastirma");
  const ulkeler = alan.querySelectorAll("[data-yok]");
  const harfler = alan.querySelectorAll(".ota-harfler a");

  function karsilastir(secim) {
    let sade = 0, beyaz = 0, karsiliksiz = 0;
    ulkeler.forEach(ulke => {
      ulke.setAttribute("aria-selected", ulke === secim);
      ulke.tabIndex = ulke === secim ? 0 : -1;
    });
    alan.querySelector("#ota-harf-alani").setAttribute("aria-labelledby", secim.id);
    harfler.forEach(harf => {
      const yok = secim.dataset.yok.includes(harf.textContent);
      const ek = harf.classList.contains("ek-harf");
      if (yok) karsiliksiz++;
      else if (ek) beyaz++;
      else sade++;
      harf.classList.toggle("karsiliksiz", yok);
      const grup = ek ? "beş ek harften biri" : "Türkiye Türkçesindeki 29 harften biri";
      harf.setAttribute("aria-label", harf.textContent + " harfi, " + grup + ", karşılığı " + (yok ? "yok" : "var"));
    });
    alan.querySelector("#ota-secili-ulke").textContent = secim.textContent + ". ";
    alan.querySelector("#ota-sade").textContent = sade;
    alan.querySelector("#ota-ek").textContent = beyaz;
    alan.querySelector("#ota-karsiliksiz").textContent = karsiliksiz;
    alan.querySelector("#ota-var").textContent = sade + beyaz;
    alan.querySelector("#ota-yok").textContent = karsiliksiz;
  }

  ulkeler.forEach((ulke, sira) => {
    ulke.addEventListener("click", () => karsilastir(ulke));
    ulke.addEventListener("keydown", e => {
      const hedef = {
        ArrowLeft: (sira + ulkeler.length - 1) % ulkeler.length,
        ArrowRight: (sira + 1) % ulkeler.length,
        Home: 0, End: ulkeler.length - 1
      }[e.key];
      if (hedef === undefined) return;
      e.preventDefault();
      karsilastir(ulkeler[hedef]);
      ulkeler[hedef].focus();
    });
  });
  karsilastir(ulkeler[0]);
})();
