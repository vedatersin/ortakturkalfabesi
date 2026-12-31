// Bazı statik sunucular MP4 bayt aralığı isteğine dosyanın tümüyle yanıt verir.
// Tarayıcı bu durumda videoyu oynatır fakat ileri sarma aralığı sıfır kalır.
(() => {
  "use strict";
  const film = document.querySelector(".ota-giris video, #tanitim video");
  if (!film || location.protocol === "file:") return;

  let hazirlaniyor = false;
  async function denetle() {
    // Sessiz fon için ikinci bir istek yapma. Standart medya akışına dokunma.
    if (hazirlaniyor || !film.controls || !film.duration ||
        !film.currentSrc.startsWith("http") ||
        (film.seekable.length && film.seekable.end(0) > 0)) return;

    hazirlaniyor = true;
    const kaynak = film.currentSrc;
    try {
      const yanit = await fetch(kaynak, {cache: "force-cache"});
      if (yanit.status !== 200 || !yanit.headers.get("Content-Type")?.startsWith("video/mp4")) return;
      const dosya = await yanit.blob();
      if (film.currentSrc !== kaynak || !dosya.size) return;

      const konum = film.currentTime;
      const devam = !film.paused && !film.ended;
      const hiz = film.playbackRate;
      const altyazi = film.textTracks[0]?.mode;
      const adres = URL.createObjectURL(dosya);
      film.addEventListener("loadedmetadata", () => {
        film.playbackRate = hiz;
        if (altyazi && film.textTracks[0]) film.textTracks[0].mode = altyazi;
      }, {once:true});
      film.src = adres;
      film.currentTime = konum;
      if (devam) film.play().catch(() => {});
    } catch {
      // Bağlantı kesilirse zaten oynayan MP4'ü koru.
      hazirlaniyor = false;
    }
  }
  film.addEventListener("loadedmetadata", denetle);
  film.addEventListener("play", denetle);
  document.querySelector(".ota-film")?.addEventListener("click", denetle);
})();
