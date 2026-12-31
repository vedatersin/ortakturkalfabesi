(() => {
  "use strict";
  const film = document.getElementById("ota-nedir-video");
  if (!film) return;
  const baslat = film.parentElement.querySelector("button");
  const giris = document.querySelector(".ota-giris");
  const anaFilm = giris?.querySelector("video") || document.querySelector("#ota-tanitim video");

  // Betik kapalıysa tarayıcının kendi kontrolleri kullanılabilir.
  if (film.paused && !film.currentTime) {
    film.controls = false;
    baslat.hidden = false;
  }
  baslat.addEventListener("click", () => {
    film.controls = true;
    baslat.hidden = true;
    film.focus({preventScroll:true});
    film.play().catch(() => { film.controls = true; });
  });

  // Ana film ekran dışına çıkıp geri geldiğinde kendiliğinden başlayabilir.
  if (anaFilm) {
    film.addEventListener("play", () => anaFilm.pause());
    anaFilm.addEventListener("play", () => {
      if (!film.paused) anaFilm.pause();
    });
    giris.querySelector(".ota-film-araclari")?.addEventListener("click", () => film.pause(), true);
  }

  // Bazı sunucular bayt aralığı yerine bütün dosyayı döndürür.
  // Yalnızca ileri sarılamayan videoda tarayıcının önbelleğini kullan.
  film.addEventListener("loadedmetadata", async () => {
    const kaynak = film.currentSrc;
    if (!kaynak.startsWith("http") || (film.seekable.length && film.seekable.end(0) > 0)) return;
    try {
      const yanit = await fetch(kaynak, {cache:"force-cache"});
      if (yanit.status !== 200 || !yanit.headers.get("content-type")?.startsWith("video/mp4")) return;
      const veri = await yanit.blob();
      if (!veri.size || film.currentSrc !== kaynak || film.ended) return;
      const konum = film.currentTime;
      const hiz = film.playbackRate;
      const altyazi = film.textTracks[0]?.mode;
      const oynuyor = !film.paused;
      film.addEventListener("loadedmetadata", () => {
        film.playbackRate = hiz;
        if (altyazi && film.textTracks[0]) film.textTracks[0].mode = altyazi;
      }, {once:true});
      film.src = URL.createObjectURL(veri);
      film.currentTime = konum;
      if (oynuyor) await film.play();
    } catch {
      // Çevrimdışı veya kısıtlı bağlantıda yerleşik oynatıcı kullanılabilir.
    }
  }, {once:true});
})();
