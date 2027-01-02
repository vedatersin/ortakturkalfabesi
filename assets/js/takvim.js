/* Türk Dünyası Takvimi · 2027 */
(() => {
  "use strict";

  const year = 2027;
  const months = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" ");
  const categories = { common: "Ortak Günler", culture: "Dil ve Kültür", national: "Millî Günler", weeks: "Haftalar" };
  const events = [
    {
      month: 2, day: 6, kind: "common", art: "dove",
      short: "Anma günü", brief: "6 Şubat 2023 depremlerinde hayatını kaybedenler anılır.",
      title: "Afetzedeleri Anma ve Dayanışma Günü", org: "Türk Devletleri Teşkilatı",
      text: "6 Şubat 2023’te Türkiye’de meydana gelen depremlerin ardından Türk dünyasının dört bir yanından yardım ekipleri yola çıktı. Afetzedeleri Anma ve Dayanışma Günü, hayatını kaybedenleri anmak ve o günlerde kurulan dayanışma bağlarını yaşatmak için Türk Devletleri Teşkilatına üye ülkelerin ortak kararıyla takvime girdi."
    },
    {
      month: 2, day: 21, kind: "culture", art: "book",
      short: "Ana Dili", brief: "Ninniler ve masallar, ana dilimizi kuşaktan kuşağa taşır.",
      title: "Uluslararası Ana Dili Günü", org: "UNESCO",
      text: "Bir ninni, bir tekerleme ya da büyüklerimizden dinlediğimiz bir masal, ana dilimizin ilk hatıraları arasındadır. UNESCO, 21 Şubat’ta dünyanın farklı dillerine ve bu dillerin kuşaktan kuşağa aktarılmasına dikkat çekiyor."
    },
    {
      month: 3, day: 15, end: 21, kind: "weeks", art: "music",
      short: "Türk Dünyası", brief: "Türk dünyasının ortak ezgileri, masalları ve gelenekleri tanıtılır.",
      title: "Türk Dünyası ve Toplulukları Haftası", org: "Millî Eğitim Bakanlığı",
      text: "Okullarda Türk Dünyası ve Toplulukları Haftası, her yıl Nevruz’un kutlandığı 21 Mart’ı içine alır. 2027’de 15 Mart Pazartesi günü başlar ve 21 Mart Pazar günü Nevruz’la tamamlanır. Aynı ezginin farklı yorumlarını dinlemek ya da farklı ülkelerden çocuk oyunlarını denemek, haftayı sınıfta yaşatmanın iki yoludur."
    },
    {
      month: 3, day: 21, kind: "common", art: "spring",
      short: "Nevruz", brief: "Baharın gelişi Türk dünyasının dört bir yanında kutlanır.",
      title: "Nevruz Bayramı", org: "Birleşmiş Milletler",
      text: "Nevruz “yeni gün” demektir. Baharın gelişini karşılayan bu bayramı Azerbaycan’da Novruz, Kazakistan’da Nauryz, Kırgızistan’da Nooruz adlarıyla duyabilirsiniz. Sofralar kurulur, büyükler ziyaret edilir ve komşular bir araya gelir.",
      extra: "Birleşmiş Milletler Genel Kurulu, 2010 yılında 21 Mart’ı Uluslararası Nevruz Günü ilan etti."
    },
    {
      month: 5, day: 5, end: 6, kind: "common", art: "rose",
      short: "Hıdırellez", brief: "Dilekler gül dallarına asılır, yazın gelişi kutlanır.",
      title: "Hıdırellez", org: "Kültür ve Turizm Bakanlığı",
      text: "5 Mayıs akşamından 6 Mayıs’a uzanan Hıdırellez, halk takviminde yaz mevsiminin başlangıcını simgeler. Bazı yörelerde aileler su kenarlarında buluşur, dileklerini gül dallarına asar ve baharın gelişini birlikte kutlar."
    },
    {
      month: 5, day: 13, kind: "culture", art: "book",
      short: "Türk Dili", brief: "Karamanoğlu Mehmet Bey’in Türkçe fermanı hatırlanır.",
      title: "Türk Dil Bayramı", org: "Türk Dil Kurumu",
      text: "Karamanoğlu Mehmet Bey’in 13 Mayıs 1277 tarihli fermanı, devlet işlerinde Türkçe kullanılmasını öngörüyordu. Türkiye’de her yıl 13 Mayıs’ta kutlanan Türk Dil Bayramı, Türkçenin Anadolu’da bir devlet ve kültür dili olarak gelişmesindeki bu önemli adımı hatırlatır."
    },
    {
      month: 5, day: 28, kind: "national", art: "baku",
      short: "Azerbaycan", brief: "1918’de Azerbaycan Demokratik Cumhuriyeti kuruldu.",
      title: "Bağımsızlık Günü", country: "Azerbaycan", org: "Azerbaycan Cumhurbaşkanlığı",
      text: "28 Mayıs 1918’de kabul edilen bağımsızlık bildirisiyle Azerbaycan Demokratik Cumhuriyeti kuruldu. Bugün Azerbaycan’da Bağımsızlık Günü olarak kutlanan bu tarih, Azerbaycan’ın bağımsız bir cumhuriyet olarak tarih sahnesine çıkışını simgeler."
    },
    {
      month: 7, day: 12, kind: "culture", art: "music",
      short: "TÜRKSOY", brief: "1993’te Almatı’da Türk dünyasının kültür örgütü kuruldu.",
      title: "TÜRKSOY’un Kuruluşu", org: "TÜRKSOY",
      text: "Azerbaycan, Kazakistan, Kırgızistan, Özbekistan, Türkmenistan ve Türkiye’nin kültür bakanları 12 Temmuz 1993’te Almatı’da bir araya geldi. Bu buluşmada temelleri atılan Uluslararası Türk Kültürü Teşkilatı, Türk halklarının sanatını ve kültürel mirasını ortak etkinliklerde buluşturuyor."
    },
    {
      month: 8, day: 31, kind: "national", art: "yurt",
      short: "Kırgızistan", brief: "Kırgızistan 1991’de bağımsızlığını ilan etti.",
      title: "Bağımsızlık Günü", country: "Kırgızistan", org: "Türk Devletleri Teşkilatı",
      text: "Kırgızistan 31 Ağustos 1991’de bağımsızlığını ilan etti. Her yıl ağustosun son gününde kutlanan bu bayram, Kırgız Cumhuriyeti’nin bağımsız bir devlet olarak kendi geleceğini belirlemeye başladığı tarihi yaşatır."
    },
    {
      month: 9, day: 1, kind: "national", art: "registan",
      short: "Özbekistan", brief: "Özbekistan’ın 1991’de kazandığı bağımsızlık kutlanır.",
      title: "Bağımsızlık Günü", country: "Özbekistan", org: "Türk Devletleri Teşkilatı",
      text: "Özbekistan’ın 1991’de kazandığı bağımsızlık her yıl 1 Eylül’de kutlanır. Bu yapraktaki resimde, Özbekistan’ın tarihî şehirlerinden Semerkant’ın çinilerle bezeli mimarisinden izler görebilirsiniz."
    },
    {
      month: 9, day: 11, kind: "culture", art: "book",
      short: "Alfabe", brief: "2024’te Bakü’de 34 harfli ortak alfabe önerisinde uzlaşıldı.",
      title: "Ortak Türk Alfabesi", org: "Türk Dil Kurumu",
      text: "Türk Dünyası Ortak Alfabe Komisyonu 9–11 Eylül 2024’te Bakü’de toplandı. Üyeler, Türk dillerindeki sesleri ortak bir yazı sisteminde gösterebilmek için 34 harfli bir alfabe önerisinde uzlaştı. Bu tarih, önerinin duyurulduğu yıl dönümüdür."
    },
    {
      month: 9, day: 26, kind: "culture", art: "ankara",
      short: "Dil Bayramı", brief: "1932’de İstanbul’da Birinci Türk Dili Kurultayı açıldı.",
      title: "Dil Bayramı", org: "Türk Dil Kurumu",
      text: "Birinci Türk Dili Kurultayı 26 Eylül 1932’de Mustafa Kemal Atatürk’ün öncülüğünde açıldı. Türkiye’de kurultayın açılış günü Dil Bayramı olarak kutlanır. 13 Mayıs’taki Türk Dil Bayramı ise Karamanoğlu Mehmet Bey’in fermanına dayanır."
    },
    {
      month: 9, day: 27, kind: "national", art: "horse",
      short: "Türkmenistan", brief: "Türkmenistan’ın 1991’de kazandığı bağımsızlık kutlanır.",
      title: "Bağımsızlık Günü", country: "Türkmenistan", org: "Türk Devletleri Teşkilatı",
      text: "Türkmenistan’ın 1991’de kazandığı bağımsızlık her yıl 27 Eylül’de kutlanır. Bu yaprağın resminde, Türkmen kültüründe özel bir yeri olan Ahal Teke atı geleneksel süslemeleriyle yer alıyor."
    },
    {
      month: 10, day: 3, kind: "common", art: "horses",
      short: "İşbirliği", brief: "2009’da imzalanan Nahçıvan Anlaşması, Türk Devletleri Teşkilatının temelini attı.",
      title: "Türk Devletleri İşbirliği Günü", org: "Türk Devletleri Teşkilatı",
      text: "Azerbaycan, Kazakistan, Kırgızistan ve Türkiye, 3 Ekim 2009’da Nahçıvan Anlaşması’nı imzaladı. Bu anlaşmayla bugünkü Türk Devletleri Teşkilatının temelleri atıldı. İmza günü, Türk devletleri arasında eğitimden kültüre uzanan iş birliğini kutlamak için seçildi."
    },
    {
      month: 10, day: 18, kind: "national", art: "baku",
      short: "Azerbaycan", brief: "Azerbaycan’ın 1991’de bağımsızlığını yeniden kazanması kutlanır.",
      title: "Bağımsızlığın Yeniden Tesisi Günü", country: "Azerbaycan", org: "Azerbaycan Cumhurbaşkanlığı",
      text: "Azerbaycan, 18 Ekim 1991’de devlet bağımsızlığını yeniden tesis eden anayasal düzenlemeyi kabul etti. Bu tarih 1918’deki ilk bağımsızlık ilanıyla bağlantılıdır. Azerbaycan takviminde 28 Mayıs ve 18 Ekim bu iki ayrı tarihî olayı yaşatır."
    },
    {
      month: 10, day: 25, kind: "national", art: "astana",
      short: "Kazakistan", brief: "Kazakistan’ın 1990’da kabul ettiği egemenlik bildirisi anılır.",
      title: "Cumhuriyet Günü", country: "Kazakistan", org: "Kazakistan Hükûmeti",
      text: "Kazakistan 25 Ekim 1990’da Devlet Egemenliği Bildirisi’ni kabul etti. Bu bildirinin yıl dönümü Cumhuriyet Günü olarak kutlanır. Bağımsızlık ilanı ise bir sonraki yılın aralık ayında gerçekleşti."
    },
    {
      month: 10, day: 29, kind: "national", art: "ankara",
      short: "Türkiye", brief: "1923’te Türkiye Büyük Millet Meclisi cumhuriyeti ilan etti.",
      title: "Cumhuriyet Bayramı", country: "Türkiye", org: "Türk Devletleri Teşkilatı",
      text: "29 Ekim 1923’te Türkiye Büyük Millet Meclisi, Türkiye Devleti’nin yönetim biçimini cumhuriyet olarak belirledi. Aynı gün Mustafa Kemal Atatürk Türkiye Cumhuriyeti’nin ilk cumhurbaşkanı seçildi. 29 Ekim, her yıl Cumhuriyet Bayramı olarak kutlanır."
    },
    {
      month: 11, day: 15, kind: "national", art: "cyprus",
      short: "KKTC", brief: "1983’te Kuzey Kıbrıs Türk Cumhuriyeti kuruldu.",
      title: "Cumhuriyet Bayramı", country: "Kuzey Kıbrıs Türk Cumhuriyeti", org: "Türk Devletleri Teşkilatı",
      text: "Kuzey Kıbrıs Türk Cumhuriyeti’nin kuruluşu 15 Kasım 1983’te ilan edildi. Kıbrıs Türkleri her yıl bu tarihte Cumhuriyet Bayramı’nı kutlar. Takvim yaprağındaki liman resmi Girne’den esinlenmiştir."
    },
    {
      month: 12, day: 15, kind: "culture", art: "stone",
      short: "Dil Ailesi", brief: "Orhun Yazıtları’nın okunuşunun duyurulduğu gün anılır.",
      title: "Dünya Türk Dili Ailesi Günü", org: "UNESCO",
      text: "Danimarkalı dil bilimci Vilhelm Thomsen, Orhun Yazıtları’nı çözdüğünü 15 Aralık 1893’te duyurdu. Böylece yüzyıllar önce taşa kazınan sözler yeniden okunabilir hâle geldi.",
      extra: "UNESCO, 2025’te Semerkant’ta düzenlenen Genel Konferans’ta 15 Aralık’ı Dünya Türk Dili Ailesi Günü ilan etti."
    },
    {
      month: 12, day: 16, kind: "national", art: "horses",
      short: "Kazakistan", brief: "Kazakistan 1991’de bağımsızlığını ilan etti.",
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

  // Aynı yaprak kapakta ve yıllık takvimde kullanılır.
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

  // Ana sayfa ve yıllık takvim aynı etkinlikleri ve ayrıntı penceresini kullanır.
  const calendar = document.getElementById("ana-takvim");
  if (calendar) {
    const today = new Date();
    const dated = events.filter(item => item.month);
    const currentMonth = today.getFullYear() === year ? today.getMonth() + 1 : 1;
    const start = dated.find(item => item.month === currentMonth && item.day === today.getDate())
      || dated.find(item => item.month === currentMonth && (item.end || item.day) >= today.getDate())
      || dated.find(item => item.month >= currentMonth) || dated[0];
    const compact = {
      "Anma günü":"Anma", "Türk Dünyası":"Hafta", "Türk Dili":"Dil", "TÜRKSOY":"Kuruluş",
      "Dil Bayramı":"Dil", "Dil Ailesi":"Diller", "Azerbaycan":"AZ", "Kırgızistan":"KG",
      "Özbekistan":"UZ", "Türkmenistan":"TM", "Kazakistan":"KZ", "Türkiye":"TR"
    };
    const weekdays = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
    const byMonth = months.map((_, i) => dated.filter(item => item.month === i + 1));
    calendar.innerHTML = `
      <div class="at-aylar" role="toolbar" aria-label="Ay seç">
        ${months.map((month, i) => `<button type="button" aria-controls="at-tablo" class="${byMonth[i].length ? "" : "at-bos"}"><span>${month}</span></button>`).join("")}
      </div>
      <h3 id="at-baslik"></h3>
      <table id="at-tablo" aria-labelledby="at-baslik">
        <thead><tr>${weekdays.map(day => `<th scope="col">${day}</th>`).join("")}</tr></thead>
        <tbody></tbody>
      </table>
      <div class="at-ozet" aria-live="polite" aria-atomic="true"></div>`;

    const picker = calendar.querySelector(".at-aylar");
    const keys = [...picker.children];
    const grid = calendar.querySelector("tbody");
    const summary = calendar.querySelector(".at-ozet");

    function preview(item, active) {
      grid.querySelectorAll("button").forEach(button => button.setAttribute("aria-pressed", button === active));
      const list = byMonth[item.month - 1];
      const next = list[(list.indexOf(item) + 1) % list.length];
      const picture = data => `<span class="tk-resim" data-resim="${data.art}" aria-hidden="true"></span>`;
      summary.innerHTML = `
        <div class="at-foto">
          <div class="at-baski">${picture(item)}</div>
          ${next !== item ? `<button type="button" class="at-ikinci" aria-label="${next.date} · ${next.full}">${picture(next)}</button>` : ""}
        </div>
        <div class="at-bilgi">
          <p class="at-tarih">${item.date}, ${item.weekday}</p>
          <h4>${item.full}</h4>
          <p>${item.brief}</p>
          <button class="at-oku" type="button" data-ac="takvim-detay" aria-haspopup="dialog">${item.kind === "weeks" ? "Haftanın" : "Günün"} anlamını oku</button>
        </div>`;
      summary.querySelector(".at-oku").onclick = () => fillDialog(item);
      if (next !== item) summary.querySelector(".at-ikinci").onclick = () => {
        const target = grid.querySelector(`[data-gun="${next.day}"]`);
        preview(next, target);
        target.focus({preventScroll:true});
      };
    }

    function renderMonth(month, selected) {
      keys.forEach((key, i) => {
        key.setAttribute("aria-pressed", i === month - 1);
        key.tabIndex = i === month - 1 ? 0 : -1;
      });
      calendar.querySelector("h3").innerHTML = `${months[month - 1]} <span>${year}</span>`;
      const list = byMonth[month - 1];
      const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
      const count = new Date(year, month, 0).getDate();
      grid.replaceChildren();
      for (let n = 0; n < Math.ceil((count + first) / 7) * 7; n++) {
        if (n % 7 === 0) grid.insertRow();
        const cell = grid.rows[grid.rows.length - 1].insertCell();
        const day = n - first + 1;
        if (day < 1 || day > count) continue;
        if (year === today.getFullYear() && month === currentMonth && day === today.getDate()) {
          cell.setAttribute("aria-current", "date");
        }
        // Bir hafta ile özel gün çakışıyorsa o tarihteki özel gün öne çıkar.
        const item = list.find(event => event.day === day) || list.find(event => event.day < day && day <= event.end);
        if (!item) {
          cell.textContent = day;
          continue;
        }
        const key = document.createElement("button");
        key.type = "button";
        key.dataset.gun = day;
        key.dataset.tur = item.kind;
        key.title = item.full;
        key.setAttribute("aria-label", `${day} ${months[month - 1]}, ${item.full}`);
        key.innerHTML = `<span>${day}</span>`;
        if (item.day === day) key.innerHTML += `<small data-kisa="${compact[item.short] || item.short}">${item.short}</small>`;
        else key.className = "at-devam";
        key.onclick = () => preview(item, key);
        cell.append(key);
      }
      if (list.length) {
        const initial = selected || list[0];
        preview(initial, grid.querySelector(`[data-gun="${initial.day}"]`));
      } else {
        const next = dated.find(item => item.month > month) || dated[0];
        summary.innerHTML = `<div class="at-bos-ay">
          <p>Bu ay için takvimde özel gün yok.</p>
          <button class="at-oku" type="button">${next.date} · ${next.full} ${icon("M4 12h16m-7-7 7 7-7 7")}</button>
        </div>`;
        summary.querySelector("button").onclick = () => {
          renderMonth(next.month);
          keys[next.month - 1].focus({preventScroll:true});
        };
      }
    }

    keys.forEach((key, i) => { key.onclick = () => renderMonth(i + 1); });
    picker.addEventListener("keydown", e => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const i = keys.indexOf(e.target);
      const columns = getComputedStyle(picker).gridTemplateColumns.split(" ").length;
      const j = {ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:11,
        ArrowUp:i - columns, ArrowDown:i + columns}[e.key];
      if (j === undefined || Math.abs(j - i) === keys.length) return;
      e.preventDefault();
      const target = keys[(j + keys.length) % keys.length];
      target.click();
      target.focus();
    });
    renderMonth(start.month, start);
    return;
  }

  const gallery = document.querySelector(".tk-galeri");
  const leaf = document.getElementById("yaprak");
  if (!gallery || !leaf) return;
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
