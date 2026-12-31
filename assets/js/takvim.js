/* Türk Dünyası Takvimi — 2027 Maarif Takvimi seçkisi */
(() => {
  "use strict";

  const year = 2027;
  const months = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" ");
  const categories = { common: "Ortak Günler", culture: "Dil ve Kültür", national: "Millî Günler", weeks: "Haftalar" };
  const events = [
    {
      month: 2, day: 6, kind: "common", art: "dove",
      title: "Afetzedeleri Anma ve Dayanışma Günü", org: "Türk Devletleri Teşkilatı",
      text: "6 Şubat 2023’te Türkiye’de meydana gelen depremlerin ardından Türk dünyasının dört bir yanından yardım ekipleri yola çıktı. Afetzedeleri Anma ve Dayanışma Günü, hayatını kaybedenleri anmak ve o günlerde kurulan dayanışma bağlarını yaşatmak için Türk Devletleri Teşkilatına üye ülkelerin ortak kararıyla takvime girdi."
    },
    {
      month: 2, day: 21, kind: "culture", art: "book",
      title: "Uluslararası Ana Dili Günü", org: "UNESCO",
      text: "Bir ninni, bir tekerleme ya da büyüklerimizden dinlediğimiz bir masal, ana dilimizin ilk hatıraları arasındadır. UNESCO, 21 Şubat’ta dünyanın farklı dillerine ve bu dillerin kuşaktan kuşağa aktarılmasına dikkat çekiyor."
    },
    {
      month: 3, day: 15, end: 21, kind: "weeks", art: "music",
      title: "Türk Dünyası ve Toplulukları Haftası", org: "Millî Eğitim Bakanlığı",
      text: "Okullarda Türk Dünyası ve Toplulukları Haftası, her yıl Nevruz’un kutlandığı 21 Mart’ı içine alır. 2027’de 15 Mart Pazartesi günü başlar ve 21 Mart Pazar günü Nevruz’la tamamlanır. Aynı ezginin farklı yorumlarını dinlemek ya da farklı ülkelerden çocuk oyunlarını denemek, haftayı sınıfta yaşatmanın iki yoludur."
    },
    {
      month: 3, day: 21, kind: "common", art: "spring",
      title: "Nevruz Bayramı", org: "Birleşmiş Milletler",
      text: "Nevruz “yeni gün” demektir. Baharın gelişini karşılayan bu bayramı Azerbaycan’da Novruz, Kazakistan’da Nauryz, Kırgızistan’da Nooruz adlarıyla duyabilirsiniz. Sofralar kurulur, büyükler ziyaret edilir ve komşular bir araya gelir.",
      extra: "Birleşmiş Milletler Genel Kurulu, 2010 yılında 21 Mart’ı Uluslararası Nevruz Günü ilan etti."
    },
    {
      month: 5, day: 5, end: 6, kind: "common", art: "rose",
      title: "Hıdırellez", org: "Kültür ve Turizm Bakanlığı",
      text: "5 Mayıs akşamından 6 Mayıs’a uzanan Hıdırellez, halk takviminde yaz mevsiminin başlangıcını simgeler. Bazı yörelerde aileler su kenarlarında buluşur, dileklerini gül dallarına asar ve baharın gelişini birlikte kutlar."
    },
    {
      month: 5, day: 13, kind: "culture", art: "book",
      title: "Türk Dil Bayramı", org: "Türk Dil Kurumu",
      text: "Karamanoğlu Mehmet Bey’in 13 Mayıs 1277 tarihli fermanı, devlet işlerinde Türkçe kullanılmasını öngörüyordu. Türkiye’de her yıl 13 Mayıs’ta kutlanan Türk Dil Bayramı, Türkçenin Anadolu’da bir devlet ve kültür dili olarak gelişmesindeki bu önemli adımı hatırlatır."
    },
    {
      month: 5, day: 28, kind: "national", art: "baku",
      title: "Bağımsızlık Günü", country: "Azerbaycan", org: "Azerbaycan Cumhurbaşkanlığı",
      text: "28 Mayıs 1918’de kabul edilen bağımsızlık bildirisiyle Azerbaycan Demokratik Cumhuriyeti kuruldu. Bugün Azerbaycan’da Bağımsızlık Günü olarak kutlanan bu tarih, Azerbaycan’ın bağımsız bir cumhuriyet olarak tarih sahnesine çıkışını simgeler."
    },
    {
      month: 7, day: 12, kind: "culture", art: "music",
      title: "TÜRKSOY’un Kuruluşu", org: "TÜRKSOY",
      text: "Azerbaycan, Kazakistan, Kırgızistan, Özbekistan, Türkmenistan ve Türkiye’nin kültür bakanları 12 Temmuz 1993’te Almatı’da bir araya geldi. Bu buluşmada temelleri atılan Uluslararası Türk Kültürü Teşkilatı, Türk halklarının sanatını ve kültürel mirasını ortak etkinliklerde buluşturuyor."
    },
    {
      month: 8, day: 31, kind: "national", art: "yurt",
      title: "Bağımsızlık Günü", country: "Kırgızistan", org: "Türk Devletleri Teşkilatı",
      text: "Kırgızistan 31 Ağustos 1991’de bağımsızlığını ilan etti. Her yıl ağustosun son gününde kutlanan bu bayram, Kırgız Cumhuriyeti’nin bağımsız bir devlet olarak kendi geleceğini belirlemeye başladığı tarihi yaşatır."
    },
    {
      month: 9, day: 1, kind: "national", art: "registan",
      title: "Bağımsızlık Günü", country: "Özbekistan", org: "Türk Devletleri Teşkilatı",
      text: "Özbekistan’ın 1991’de kazandığı bağımsızlık her yıl 1 Eylül’de kutlanır. Bu yapraktaki resimde, Özbekistan’ın tarihî şehirlerinden Semerkant’ın çinilerle bezeli mimarisinden izler görebilirsiniz."
    },
    {
      month: 9, day: 11, kind: "culture", art: "book",
      title: "Ortak Türk Alfabesi", org: "Türk Dil Kurumu",
      text: "Türk Dünyası Ortak Alfabe Komisyonu 9–11 Eylül 2024’te Bakü’de toplandı. Üyeler, Türk dillerindeki sesleri ortak bir yazı sisteminde gösterebilmek için 34 harfli bir alfabe önerisinde uzlaştı. Bu tarih, önerinin duyurulduğu yıl dönümüdür."
    },
    {
      month: 9, day: 26, kind: "culture", art: "ankara",
      title: "Dil Bayramı", org: "Türk Dil Kurumu",
      text: "Birinci Türk Dili Kurultayı 26 Eylül 1932’de Mustafa Kemal Atatürk’ün öncülüğünde açıldı. Türkiye’de kurultayın açılış günü Dil Bayramı olarak kutlanır. 13 Mayıs’taki Türk Dil Bayramı ise Karamanoğlu Mehmet Bey’in fermanına dayanır."
    },
    {
      month: 9, day: 27, kind: "national", art: "horse",
      title: "Bağımsızlık Günü", country: "Türkmenistan", org: "Türk Devletleri Teşkilatı",
      text: "Türkmenistan’ın 1991’de kazandığı bağımsızlık her yıl 27 Eylül’de kutlanır. Bu yaprağın resminde, Türkmen kültüründe özel bir yeri olan Ahal Teke atı geleneksel süslemeleriyle yer alıyor."
    },
    {
      month: 10, day: 3, kind: "common", art: "horses",
      title: "Türk Devletleri İşbirliği Günü", org: "Türk Devletleri Teşkilatı",
      text: "Azerbaycan, Kazakistan, Kırgızistan ve Türkiye, 3 Ekim 2009’da Nahçıvan Anlaşması’nı imzaladı. Bu anlaşmayla bugünkü Türk Devletleri Teşkilatının temelleri atıldı. İmza günü, Türk devletleri arasında eğitimden kültüre uzanan iş birliğini kutlamak için seçildi."
    },
    {
      month: 10, day: 18, kind: "national", art: "baku",
      title: "Bağımsızlığın Yeniden Tesisi Günü", country: "Azerbaycan", org: "Azerbaycan Cumhurbaşkanlığı",
      text: "Azerbaycan, 18 Ekim 1991’de devlet bağımsızlığını yeniden tesis eden anayasal düzenlemeyi kabul etti. Bu tarih 1918’deki ilk bağımsızlık ilanıyla bağlantılıdır. Azerbaycan takviminde 28 Mayıs ve 18 Ekim bu iki ayrı tarihî olayı yaşatır."
    },
    {
      month: 10, day: 25, kind: "national", art: "astana",
      title: "Cumhuriyet Günü", country: "Kazakistan", org: "Kazakistan Hükûmeti",
      text: "Kazakistan 25 Ekim 1990’da Devlet Egemenliği Bildirisi’ni kabul etti. Bu bildirinin yıl dönümü Cumhuriyet Günü olarak kutlanır. Bağımsızlık ilanı ise bir sonraki yılın aralık ayında gerçekleşti."
    },
    {
      month: 10, day: 29, kind: "national", art: "ankara",
      title: "Cumhuriyet Bayramı", country: "Türkiye", org: "Türk Devletleri Teşkilatı",
      text: "29 Ekim 1923’te Türkiye Büyük Millet Meclisi, Türkiye Devleti’nin yönetim biçimini cumhuriyet olarak belirledi. Aynı gün Mustafa Kemal Atatürk Türkiye Cumhuriyeti’nin ilk cumhurbaşkanı seçildi. 29 Ekim, her yıl Cumhuriyet Bayramı olarak kutlanır."
    },
    {
      month: 11, day: 15, kind: "national", art: "cyprus",
      title: "Cumhuriyet Bayramı", country: "Kuzey Kıbrıs Türk Cumhuriyeti", org: "Türk Devletleri Teşkilatı",
      text: "Kuzey Kıbrıs Türk Cumhuriyeti’nin kuruluşu 15 Kasım 1983’te ilan edildi. Kıbrıs Türkleri her yıl bu tarihte Cumhuriyet Bayramı’nı kutlar. Takvim yaprağındaki liman resmi Girne’den esinlenmiştir."
    },
    {
      month: 12, day: 15, kind: "culture", art: "stone",
      title: "Dünya Türk Dili Ailesi Günü", org: "UNESCO",
      text: "Danimarkalı dil bilimci Vilhelm Thomsen, Orhun Yazıtları’nı çözdüğünü 15 Aralık 1893’te duyurdu. Böylece yüzyıllar önce taşa kazınan sözler yeniden okunabilir hâle geldi.",
      extra: "UNESCO, 2025’te Semerkant’ta düzenlenen Genel Konferans’ta 15 Aralık’ı Dünya Türk Dili Ailesi Günü ilan etti."
    },
    {
      month: 12, day: 16, kind: "national", art: "horses",
      title: "Bağımsızlık Günü", country: "Kazakistan", org: "Kazakistan Hükûmeti",
      text: "Kazakistan, 16 Aralık 1991’de bağımsızlığını ilan etti. Ülke takvimindeki 25 Ekim Cumhuriyet Günü egemenlik bildirisini, 16 Aralık Bağımsızlık Günü ise bağımsızlık ilanını anımsatır."
    },
    {
      kind: "weeks", art: "registan",
      title: "Türk Haftası", org: "Türk Devletleri Teşkilatı",
      text: "Türk Devletleri Teşkilatının düzenlediği Türk Haftası, Türk dünyasının kültürel mirasını uluslararası etkinliklerle tanıtır. Tarihi ve ev sahibi şehir programa göre değişir. 22–25 Nisan 2024’te Cenevre’de, 12–15 Ocak 2026’da ise Viyana’da düzenlendi."
    },
  ];

  const clean = value => value.toLocaleLowerCase("tr-TR").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").replace(/[^a-z0-9]+/g, " ").trim();
  const weekday = new Intl.DateTimeFormat("tr-TR", { weekday: "long" });
  for (const item of events) {
    const { month, day, end, country, title } = item;
    const name = n => weekday.format(new Date(year, month - 1, n));
    item.full = country ? `${country} ${title}` : title;
    item.number = end ? `${day}–${end}` : day;
    item.date = month ? `${item.number} ${months[month - 1]}` : "Değişken tarih";
    item.weekday = month ? name(day) + (end ? " – " + name(end) : "") : "";
    item.search = clean([item.date, item.full, item.weekday, categories[item.kind], item.org,
      country?.startsWith("Kuzey Kıbrıs") ? "KKTC" : ""].join(" "));
  }

  function icon(path) {
    return `<svg class="tk-ikon" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  }

  // Aynı yaprak ana sayfa şeridinde, kapakta ve yıllık takvimde kullanılır.
  function makeButton(item, row = false) {
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.ac = "takvim-detay";
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", () => fillDialog(item));
    const art = `<span class="tk-resim" data-resim="${item.art}" aria-hidden="true"></span>`;
    if (row) {
      button.className = "tk-satir";
      button.innerHTML = `
        <span class="tk-tarih">${item.date}</span>${art}
        <span class="tk-konu">${item.country ? `<small>${item.country}</small>` : ""}${item.title}</span>
        <span class="tk-tur">${categories[item.kind]}</span>${icon("m9 5 7 7-7 7")}`;
      return button;
    }

    const caption = item.kind === "weeks" ? "Haftanın Anlamı" : "Günün Anlamı";
    const title = item.month ? item.full.replace("Kuzey Kıbrıs Türk Cumhuriyeti", "KKTC") : "Kültür Buluşmaları";
    const length = title.length > 38 ? "tk-cok-uzun" : title.length > 20 ? "tk-uzun" : "";
    button.className = "tk-kart";
    button.setAttribute("aria-label", [item.date, item.weekday, item.full, caption].filter(Boolean).join(", "));
    button.innerHTML = `
      <span class="tk-kagit">
        <span class="tk-cerceve"></span>
        <span class="tk-kose"></span><span class="tk-kose sag"></span>
        <span class="tk-kose alt-sol"></span><span class="tk-kose alt-sag"></span>
        <span class="tk-sene">${item.month ? year : "TDT"}</span>
        <span class="tk-gun ${item.end || !item.month ? "tk-aralik" : ""}">${item.number || "Türk"}</span>
        <span class="tk-ay">${months[item.month - 1] || "Haftası"}</span>
        <span class="tk-hafta">${item.weekday || item.date}</span>
        <span class="tk-ayrac"></span>
        <span class="tk-ad ${length}">${title}</span>
        ${art}
        <span class="tk-oku">${icon("M12 6q-4-3-10-1v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14")}${caption}</span>
        <span class="tk-kivrim"></span>
      </span>
      <span class="tk-halka"></span><span class="tk-halka"></span>`;
    return button;
  }

  const dialog = document.getElementById("takvim-detay");
  function fillDialog(item) {
    dialog.querySelector(".tk-tarih").textContent = item.month ? `${item.date} ${year} · ${item.weekday}` : item.date;
    dialog.querySelector("h2").textContent = item.full;
    dialog.querySelector(".tk-resim").dataset.resim = item.art;
    dialog.querySelector(".tk-metin").replaceChildren(...[item.text, item.extra].filter(Boolean).map(text => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    }));
    dialog.querySelector(".tk-kaynak").textContent = `Kaynak · ${item.org}`;
    const save = dialog.querySelector("[data-takvime-ekle]");
    save.hidden = !item.month;
    save.onclick = item.month ? () => saveDate(item) : null;
    dialog.scrollTop = 0;
  }

  // iCalendar dosyasında satır sınırı bayt cinsindendir, bitiş günü hariç tutulur.
  function saveDate(item) {
    const date = day => new Date(Date.UTC(year, item.month - 1, day)).toISOString().slice(0, 10).replaceAll("-", "");
    const escape = text => text.replace(/([,;\\])/g, "\\$1").replaceAll("\n", "\\n");
    const encoder = new TextEncoder();
    function fold(line) {
      let result = "", size = 0;
      for (const letter of line) {
        const bytes = encoder.encode(letter).length;
        if (size + bytes > 75) {
          result += "\r\n ";
          size = 1;
        }
        size += bytes;
        result += letter;
      }
      return result;
    }
    const slug = clean(item.full).replaceAll(" ", "-");
    const data = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ortak Turk Alfabesi//TR", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT", `UID:${date(item.day)}-${slug}@ortakturkalfabesi`,
      "DTSTAMP:" + new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z",
      "DTSTART;VALUE=DATE:" + date(item.day), "DTEND;VALUE=DATE:" + date((item.end || item.day) + 1),
      "SUMMARY:" + escape(item.full), "DESCRIPTION:" + escape([item.text, item.extra].filter(Boolean).join(" ")),
      "END:VEVENT", "END:VCALENDAR", ""
    ].map(fold).join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([data], {type: "text/calendar;charset=utf-8"}));
    link.download = `${slug}-${year}.ics`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 5000);
  }

  const strip = document.getElementById("gunSerit");
  if (strip) {
    strip.replaceChildren();
    // Sekme tuşu yalnızca görünen yapraklara uğrar. Yön tuşları tüm şeridi gezebilir.
    const visibleCards = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.tabIndex = entry.intersectionRatio >= .9 ? 0 : -1;
    }, {root: strip, threshold: .9});
    for (const item of events) {
      const slot = document.createElement("div");
      const card = makeButton(item);
      slot.append(card);
      strip.append(slot);
      visibleCards.observe(card);
    }
    return;
  }

  const gallery = document.querySelector(".tk-galeri");
  const leaf = document.getElementById("yaprak");
  let current = events.findIndex(item => item.art === "spring");
  function turn(step) {
    const old = leaf.firstElementChild;
    const focused = old === document.activeElement;
    current = (current + step + events.length) % events.length;
    const item = events[current];
    const next = makeButton(item);
    leaf.replaceChildren(next);
    if (focused) next.focus({preventScroll: true});
    gallery.querySelector("[role=status]").textContent = `${item.date} · ${item.full}`;
    if (!old || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    old.inert = true;
    leaf.append(old);
    const page = (step > 0 ? old : next).querySelector(".tk-kagit");
    page.style.zIndex = "2";
    const animation = page.animate([
      {transform: "perspective(1450px) rotateX(0deg)", opacity: 1},
      {transform: "perspective(1450px) rotateX(-76deg)", opacity: 1, filter: "brightness(.87)", offset: .84},
      {transform: "perspective(1450px) rotateX(-90deg)", opacity: 0}
    ], {duration: 460, direction: step > 0 ? "normal" : "reverse", easing: "ease-in-out"});
    animation.onfinish = () => { old.remove(); page.style.zIndex = ""; };
  }
  gallery.hidden = false;
  turn(0);
  gallery.querySelectorAll(".tk-ok").forEach((button, i) => {
    button.onclick = () => turn(i ? 1 : -1);
  });
  gallery.addEventListener("keydown", event => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    turn(event.key === "ArrowRight" ? 1 : -1);
  });
  let touch;
  leaf.addEventListener("pointerdown", e => { touch = e.isPrimary && e.button === 0 ? e : null; });
  leaf.addEventListener("pointercancel", () => { touch = null; });
  leaf.addEventListener("pointerup", e => {
    if (touch?.pointerId !== e.pointerId) return;
    const dx = e.clientX - touch.clientX, dy = e.clientY - touch.clientY;
    touch = null;
    if (Math.abs(dx) > Math.max(38, Math.abs(dy) * 1.4)) turn(dx < 0 ? 1 : -1);
  });

  const records = document.getElementById("takvim-kayitlar");
  const query = document.getElementById("takvim-ara");
  const filters = document.querySelectorAll("[data-tur]");
  const views = document.querySelectorAll("[data-gorunum]");
  const empty = document.querySelector(".tk-bos");
  let filter = "all";
  let mode;
  function applyFilter(kind) {
    filter = kind;
    const words = clean(query.value).split(" ");
    filters.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.tur === kind)));
    let count = 0;
    events.forEach((item, index) => {
      const show = (kind === "all" || item.kind === kind) && words.every(word => item.search.includes(word));
      records.children[index].hidden = !show;
      if (show) count++;
    });
    empty.hidden = count > 0;
    document.getElementById("takvim-sonuc").textContent = `${count} kayıt bulundu`;
  }
  function render(view) {
    if (mode !== view) {
      mode = view;
      views.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.gorunum === mode)));
      records.className = `tk-${mode}`;
      records.replaceChildren(...events.map(item => {
        const li = document.createElement("li");
        li.append(makeButton(item, mode === "liste"));
        return li;
      }));
    }
    applyFilter(filter);
  }
  function reset() {
    query.value = "";
    applyFilter("all");
  }
  query.oninput = () => applyFilter(filter);
  filters.forEach(button => { button.onclick = () => applyFilter(button.dataset.tur); });
  views.forEach(button => { button.onclick = () => render(button.dataset.gorunum); });
  empty.querySelector("button").onclick = () => { reset(); query.focus(); };
  document.querySelector('.tk-giris a[href="#liste"]').addEventListener("click", () => {
    reset();
    render("liste");
  });
  const syncView = () => render(location.hash === "#liste" ? "liste" : "kartlar");
  syncView();
  window.addEventListener("hashchange", syncView);
})();
