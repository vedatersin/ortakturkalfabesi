(() => {
  "use strict";
  const harita = document.querySelector("[data-alfabe-haritasi]");
  if (!harita) return;
  const sahne = harita.closest(".alfabe-sahne");
  const kart = sahne.querySelector("#ulke-karti");
  const kartta = secici => kart.querySelector(secici);
  const ulkeler = [...harita.querySelectorAll("a[data-ulke]")];
  const cizgi = harita.querySelector(".atlas-vurgu");
  const secenekler = kartta(".ulke-yazi-sec");
  const liste = kartta(".ulke-harfler");
  const aciklama = kartta(".ulke-aciklama");
  const atlasGeri = document.querySelector(".atlas-geri");
  const dar = matchMedia("(max-width:60rem)");

  const tdk = "https://tdk.gov.tr/icerik/basindan/";
  const komisyon = tdk + "turk-dunyasinda-tarihi-adim-ortak-turk-alfabesi-temelinde-kazak-ve-kirgiz-turkceleri-icin-alfabe-onerileri-ilk-kez-kamuoyuna-aciklandi/";
  const akademi = "https://turkicacademy.org/en/novost-akademii/recommended-";
  const turkce = { harfler:"A B C Ç D E F G Ğ H I İ J K L M N O Ö P R S Ş T U Ü V Y Z" };
  const ozbekYasa = "https://lex.uz/uz/docs/-112286";
  const yenilendi = Date.now() >= Date.parse("2027-04-22T00:00:00+05:00");
  const veri = {
    tr: {
      bayrak:"tr", baskent:"Ankara", dil:"Türkiye Türkçesi",
      tutum:"Türkiye ortak alfabe çalışmalarına öncülük ediyor ve Türkçeyi 29 harfle yazmayı sürdürüyor.",
      kaynak:komisyon, yazilar:[turkce]
    },
    az: {
      bayrak:"az", baskent:"Bakü", dil:"Azerbaycan Türkçesi",
      tutum:"Azerbaycan, 34 harfli ortak alfabe üzerinde uzlaşan uzmanları Bakü’de buluşturdu.",
      kaynak:"https://turkicacademy.org/en/smi/declaration-common-turkic-alphabet",
      yazilar:[{harfler:"A B C Ç D E Ə F G Ğ H X I İ J K Q L M N O Ö P R S Ş T U Ü V Y Z"}]
    },
    kk: {
      bayrak:"kz", baskent:"Astana", dil:"Kazak Türkçesi",
      tutum:"Kazakistan, Kazakçayı Kiril harflerinden Latin harflerine geçirmek için çalışıyor.",
      kaynak:komisyon,
      yazilar:[
        {ad:"Kiril alfabesi", harfler:"А Ә Б В Г Ғ Д Е Ё Ж З И Й К Қ Л М Н Ң О Ө П Р С Т У Ұ Ү Ф Х Һ Ц Ч Ш Щ Ъ Ы І Ь Э Ю Я",
         ek:"Ә Ғ Қ Ң Ө Ұ Ү Һ І", not:"Kazakça için Kiril alfabesine eklenen harfler"},
        {ad:"Latin önerisi", harfler:"A Ä B Ç D E F G Ğ H I İ J K Q L M N Ñ O Ö P R S Ş T U Ū Ü V Y Z",
         kaynak:akademi+"kazakh-alphabet-based-common-turkic-alphabet"}
      ]
    },
    ky: {
      bayrak:"kg", baskent:"Bişkek", dil:"Kırgız Türkçesi",
      tutum:"Kırgızistan ortak alfabe çalışmalarına katılıyor ve Kırgızcayı Kiril harfleriyle yazmayı sürdürüyor.",
      kaynak:komisyon,
      yazilar:[
        {ad:"Kiril alfabesi", harfler:"А Б В Г Д Е Ё Ж З И Й К Л М Н Ң О Ө П Р С Т У Ү Ф Х Ц Ч Ш Щ Ъ Ы Ь Э Ю Я",
         ek:"Ң Ө Ү", not:"Kırgızca için Kiril alfabesine eklenen harfler"},
        {ad:"Latin önerisi", harfler:"A B Ç D E F G H I İ J K L M N Ñ O Ö P R S Ş T U Ü V Y Z",
         kaynak:akademi+"kyrgyz-alphabet-based-common-turkic-alphabet"}
      ]
    },
    uz: {
      bayrak:"uz", baskent:"Taşkent", dil:"Özbek Türkçesi",
      tutum:"Özbekistan yeni alfabesinde ortak alfabedeki gibi Sh yerine Ş, Ch yerine Ç kullanmayı seçti.",
      kaynak:ozbekYasa+"?ONDATE=17.06.1995+00",
      yazilar:[
        {ad:yenilendi ? "Önceki alfabe" : "Bugün", harfler:"A B D E F G H I J K L M N O P Q R S T U V X Y Z Ch Gʻ Ng Oʻ Sh",
         sayi:"26 harf ve 3 harf birleşimi", not:"Türkiye’deki alfabeden farklı harf ve birleşimler"},
        {ad:yenilendi ? "Bugün" : "22 Nisan 2027’den itibaren", harfler:"A B D E F G Ğ H I J K L M N O Ö P Q R S Ş Ç T U V X Y Z",
         sayi:"28 harf ve kesme işareti", kaynak:ozbekYasa+"?ONDATE=22.04.2027+00"}
      ]
    },
    tk: {
      bayrak:"tm", baskent:"Aşkabat", dil:"Türkmen Türkçesi",
      tutum:"Türkmenistan ortak alfabe toplantılarına temsilci gönderiyor ve Türkmenceyi 30 harfle yazıyor.",
      kaynak:tdk+"turk-dunyasi-birligi-yolunda-ortak-alfabe-calistayi-yapildi/",
      yazilar:[{harfler:"A B Ç D E Ä F G H I J Ž K L M N Ň O Ö P R S Ş T U Ü W Y Ý Z"}]
    },
    kktc: {
      bayrak:"kktc", baskent:"Lefkoşa", dil:"Türkiye Türkçesi",
      tutum:"Kuzey Kıbrıs Türk Cumhuriyeti ortak alfabe çalışmalarına katılıyor ve Türkiye ile aynı 29 harfi kullanıyor.",
      kaynak:komisyon, yazilar:[turkce]
    }
  };
  const turkHarfleri = new Set(turkce.harfler.split(" "));
  const ekHarfler = ["Ə", "X", "Q", "Ñ", "Ū"];
  let acik = null, sabit = false, bekle, degis, donus = false;

  function harfleriYaz(ulke, sira) {
    const yazi = ulke.yazilar[sira];
    const harfler = yazi.harfler.split(" ");
    const fark = new Set(yazi.ek ? yazi.ek.split(" ") : harfler.filter(h => !turkHarfleri.has(h)));
    [...secenekler.children].forEach((btn,i) => btn.setAttribute("aria-pressed", i === sira));
    kartta("#ulke-dil").textContent = ulke.dil;
    kartta("#ulke-adet").textContent = yazi.sayi || harfler.length + " harf";
    kartta(".ulke-kaynak").href = yazi.kaynak || ulke.kaynak;
    liste.style.setProperty("--sutun", harfler.length >= 36 ? 9 : harfler.length === 28 ? 7 : 8);
    liste.replaceChildren(...harfler.map(h => {
      const hucre = document.createElement("li");
      hucre.textContent = h;
      if (fark.has(h)) {
        hucre.className = "ozel-harf";
        hucre.setAttribute("aria-label", h + ", farklı");
      }
      return hucre;
    }));
    aciklama.replaceChildren();
    if (fark.size) {
      const not = document.createElement("span");
      not.className = "ulke-ipucu";
      not.textContent = yazi.not || "Türkiye Türkçesi alfabesinde olmayan harfler";
      aciklama.append(not);
    } else {
      const bas = document.createElement("span");
      bas.textContent = "Ortak alfabedeki 5 ek harf";
      const grup = document.createElement("span");
      grup.className = "ulke-ekler";
      aciklama.append(bas, grup);
      for (const h of ekHarfler) {
        const ek = document.createElement("span");
        ek.className = "ulke-ek";
        ek.textContent = h;
        grup.append(ek);
      }
    }
  }

  function doldur(hedef) {
    const kod = hedef.dataset.ulke;
    const ulke = veri[kod];
    const ad = hedef.getAttribute("aria-label");
    kart.dataset.yon = ["tr","az","kktc"].includes(kod) ? "sag" : "sol";
    kartta(".ulke-bayrak").src = document.body.dataset.kok + "assets/img/bayrak/" + ulke.bayrak + ".svg";
    kartta("#ulke-adi").textContent = ad;
    kartta(".ulke-baskent").textContent = "Başkent · " + ulke.baskent;
    kartta("#ulke-tutum").textContent = ulke.tutum;
    const bag = kartta(".ulke-atlas");
    bag.href = hedef.getAttribute("href");
    bag.setAttribute("aria-label", ad+" sayfasını aç");
    secenekler.hidden = ulke.yazilar.length === 1;
    secenekler.replaceChildren();
    if (!secenekler.hidden) ulke.yazilar.forEach((yazi,i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = yazi.ad;
      btn.addEventListener("click", () => {
        sabit = true;
        harfleriYaz(ulke,i);
      });
      secenekler.append(btn);
    });
    harfleriYaz(ulke, kod === "uz" && yenilendi ? 1 : 0);
  }

  // Sabitlenen kart sayfa kaydırılırken haritanın içinde yer değiştirir.
  const etiketler = [...harita.querySelectorAll(".atlas-pusula, a[data-ulke] text")];
  function etiketleriAyarla() {
    const alan = !kart.hidden && !dar.matches && kart.getBoundingClientRect();
    const cakisan = etiketler.map(etiket => {
      if (!alan) return false;
      const ad = etiket.getBoundingClientRect();
      return ad.left < alan.right + 6 && ad.right > alan.left - 6 &&
             ad.top < alan.bottom + 6 && ad.bottom > alan.top - 6;
    });
    etiketler.forEach((etiket,i) => {
      const oge = etiket.closest("a[data-ulke]") || etiket;
      oge.classList.toggle("etiket-ortulu", oge !== acik && cakisan[i]);
    });
  }
  if ("ResizeObserver" in window) new ResizeObserver(etiketleriAyarla).observe(kart);
  window.addEventListener("scroll", () => {
    if (acik && !dar.matches) etiketleriAyarla();
  }, {passive:true});
  window.addEventListener("resize", etiketleriAyarla);
  kart.addEventListener("animationend",etiketleriAyarla);

  function dur() {
    clearTimeout(bekle);
    clearTimeout(degis);
  }
  function goster(hedef) {
    dur();
    if (acik === hedef) return;
    if (acik) {
      acik.classList.remove("secili");
      acik.setAttribute("aria-expanded","false");
    }
    acik = hedef;
    if (!hedef) {
      cizgi.removeAttribute("href");
      kart.hidden = true;
      etiketleriAyarla();
      return;
    }
    hedef.classList.add("secili");
    hedef.setAttribute("aria-expanded","true");
    // Kıyıdaki başkentlerin işareti seçili sınırın üzerinde kalsın.
    hedef.querySelector(".baskent")?.before(cizgi);
    cizgi.setAttribute("href","#sinir-"+hedef.dataset.ulke);
    doldur(hedef);
    kart.hidden = false;
    etiketleriAyarla();
  }
  function kapat(odak = false) {
    const onceki = acik;
    sabit = false;
    goster(null);
    if (odak && onceki) {
      donus = true;
      onceki.focus({preventScroll:true});
      donus = false;
    }
  }
  function ayril() {
    dur();
    if (!sabit && !kart.contains(document.activeElement)) bekle = setTimeout(() => kapat(), 420);
  }
  function sec(hedef, klavye) {
    if (sabit && acik === hedef) return kapat(klavye);
    sabit = true;
    goster(hedef);
    if (klavye) kart.focus({preventScroll:true});
    if (atlasGeri) kart.scrollTop = 0;
    else kart.scrollIntoView({block:"nearest",behavior:"instant"});
  }

  for (const hedef of ulkeler) {
    hedef.setAttribute("role","button");
    hedef.setAttribute("aria-expanded","false");
    hedef.setAttribute("aria-controls",kart.id);
    hedef.setAttribute("aria-describedby","harita-yonerge");
    hedef.addEventListener("pointerenter", e => {
      if (sabit || e.pointerType === "touch") return;
      dur();
      // Kartın üzerindeki bir denetime giderken arada geçilen ülkeler kartı değiştirmesin.
      if (acik && acik !== hedef) degis = setTimeout(() => goster(hedef),170);
      else goster(hedef);
    });
    hedef.addEventListener("pointerleave", e => {
      if (e.pointerType !== "touch") ayril();
    });
    hedef.addEventListener("focus", () => {
      if (donus || !hedef.matches(":focus-visible")) return;
      sabit = false;
      goster(hedef);
    });
    hedef.addEventListener("keydown", e => {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        if (!e.repeat) sec(hedef,true);
      }
    });
    hedef.addEventListener("click", e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      sec(hedef,e.detail === 0);
    });
  }
  kart.addEventListener("pointerenter",dur);
  kart.addEventListener("pointerleave",ayril);
  kart.addEventListener("focusin", () => { dur(); sabit = true; });
  kartta(".ulke-kapat").addEventListener("click",e => kapat(e.detail === 0));
  // Site içinden gelindiyse önceki sayfanın konumunu da koru.
  if (atlasGeri && document.referrer && history.length > 1) {
    const onceki = new URL(document.referrer);
    const yol = url => url.pathname.replace(/\/index\.html$/, "/");
    if (onceki.origin === location.origin && yol(onceki) !== yol(location)) {
      atlasGeri.addEventListener("click", e => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        history.back();
      });
    }
  }
  document.addEventListener("keydown",e => {
    if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
    if (acik) kapat(kart.contains(document.activeElement));
    else if (atlasGeri && !e.repeat) atlasGeri.click();
  });
  document.addEventListener("pointerdown",e => {
    if (acik && !kart.contains(e.target) && !e.target.closest("a[data-ulke]")) kapat();
  });
  document.addEventListener("focusin",e => {
    if (acik && !sahne.contains(e.target)) kapat();
  });
})();
