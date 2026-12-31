(() => {
  "use strict";
  const giris = document.querySelector(".ota-giris");
  const kutu = document.getElementById("ota-tanitim");
  const film = kutu.querySelector("video");
  const buyut = giris.querySelector(".ota-film");
  const ses = giris.querySelector(".ota-ses");
  const hareket = giris.querySelector(".ota-hareket");
  let sessiz = true;
  let altyaziAcik = false;
  let duraklatildi = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let gorunur = true;

  function dugme(oge, etkin, etiket) {
    oge.classList.toggle("etkin", etkin);
    oge.setAttribute("aria-label", etiket);
    oge.title = etiket;
  }

  function dugmeleriGuncelle() {
    const durdu = film.paused || film.ended;
    dugme(hareket, durdu, durdu ? "Arka plan videosunu oynat" : "Arka plan videosunu duraklat");
    dugme(ses, !sessiz, sessiz ? "Sesi aç" : "Sesi kapat");
  }

  function oynat() {
    film.play().catch(() => {
      // Otomatik oynatmayı engelleyen tarayıcılarda kullanıcı başlatabilir.
      if (kutu.open) film.focus();
      else dugmeleriGuncelle();
    });
  }

  function arkaPlan() {
    if (kutu.open) return;
    if (duraklatildi || !gorunur || document.hidden) film.pause();
    else oynat();
    dugmeleriGuncelle();
  }

  // Filmin kendi başlıkları ve alfabe tablosu fonda sloganla çakışmasın.
  // Ses kesilmeden film doğal süresinde döner.
  function fonuGuncelle() {
    const t = film.currentTime;
    giris.classList.toggle("film-yazit", t >= 49.3 && t < 54.6);
    const harita = t >= 61.3 && t < 71.2;
    const alfabe = t >= 103 && t < 122.3;
    film.classList.toggle("film-yazili", harita || alfabe);
    // Başlık kartında kapak, MEB animasyonunda filmin kendi kapanışı görünür.
    const logo = t >= 179.68 && t < 184.28;
    giris.classList.toggle("meb-kapanis", logo);
    film.classList.toggle("film-kapanis", t < 0.45 || (t >= 174.7 && !logo));
  }

  // Aynı video iki görünüm arasında taşınır. Oynatma konumu kaybolmaz.
  function fonaAl() {
    // Büyük oynatıcıdaki altyazı tercihi, arka plandaki sloganı örtmesin.
    const altyazi = film.textTracks[0];
    if (altyazi && film.controls) {
      altyaziAcik = altyazi.mode === "showing";
      altyazi.mode = "disabled";
    }
    film.controls = false;
    film.muted = sessiz;
    film.loop = true;
    fonuGuncelle();
    film.setAttribute("aria-hidden", "true");
    giris.prepend(film);
    arkaPlan();
  }

  // İlk kare ekrana gelene kadar arka planda aynı sahnenin fotoğrafı kalsın.
  const hazir = () => film.classList.add("film-hazir");
  if (film.requestVideoFrameCallback) film.requestVideoFrameCallback(hazir);
  else film.addEventListener("playing", hazir, { once: true });
  film.addEventListener("timeupdate", fonuGuncelle);
  film.addEventListener("play", dugmeleriGuncelle);
  film.addEventListener("pause", dugmeleriGuncelle);
  hareket.addEventListener("click", () => {
    duraklatildi = !film.paused;
    arkaPlan();
  });
  ses.addEventListener("click", () => {
    sessiz = !sessiz;
    if (!sessiz && !film.volume) film.volume = 1;
    film.muted = sessiz;
    if (!sessiz) duraklatildi = false;
    arkaPlan();
  });
  fonaAl();
  document.addEventListener("visibilitychange", arkaPlan);
  new IntersectionObserver(([kayit]) => {
    gorunur = kayit.isIntersecting;
    arkaPlan();
  }).observe(giris);

  // Pencerenin açılışını ve odağın dönüşünü platform.js yönetir.
  buyut.addEventListener("click", () => {
    kutu.append(film);
    film.removeAttribute("aria-hidden");
    film.controls = true;
    if (altyaziAcik && film.textTracks[0]) film.textTracks[0].mode = "showing";
    film.loop = false;
    film.muted = false;
    oynat();
  });
  kutu.addEventListener("close", fonaAl);
  kutu.addEventListener("keydown", e => {
    if (e.key === "Tab") e.stopImmediatePropagation();
  });
})();
