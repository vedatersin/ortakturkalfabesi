/* Türk Dünyası Takvimi · 2027 */
(() => {
  "use strict";

  const year = 2027;
  const months = "Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık".split(" ");
  // Tarihler ve başlıklar, takvim sayfasından indirilen 2027 belgesiyle aynıdır.
  const events = [
    {
      month: 2, day: 6,
      short: "Anma günü", brief: "6 Şubat 2023 depremlerinde hayatını kaybedenler anılır.",
      photo: "eller", alt: "Çocuk ve yetişkin dört elin birlikte tuttuğu kırmızı karanfil", position: "50% 31%",
      title: "Afetzedeleri Anma ve Dayanışma Günü", org: "Türk Devletleri Teşkilatı",
      text: "6 Şubat 2023’te Türkiye’de meydana gelen depremlerin ardından Türk dünyasının dört bir yanından yardım ekipleri yola çıktı. Afetzedeleri Anma ve Dayanışma Günü, hayatını kaybedenleri anmak ve o günlerde kurulan dayanışma bağlarını yaşatmak için Türk Devletleri Teşkilatına üye ülkelerin ortak kararıyla takvime girdi."
    },
    {
      month: 2, day: 21,
      short: "Ana Dili", brief: "UNESCO, dil çeşitliliğine dikkat çeker.",
      photo: "dedekorkut3", alt: "Ahşap masada, kapağında kopuz çalan Dede Korkut kabartması olan bordo deri ciltli Dede Korkut Hikâyeleri kitabı",
      title: "Uluslararası Ana Dili Günü", org: "UNESCO",
      text: "Bir ninni, bir tekerleme ya da büyüklerimizden dinlediğimiz bir masal, ana dilimizin ilk hatıraları arasındadır. UNESCO, 21 Şubat’ta dünyanın farklı dillerine ve bu dillerin kuşaktan kuşağa aktarılmasına dikkat çekiyor."
    },
    {
      month: 3, day: 15, end: 21, week: true,
      short: "Türk Dünyası ve Toplulukları Haftası", brief: "Her yıl 21 Mart’ın yer aldığı haftada kutlanır.",
      photo: "calgilar2", alt: "Kilim önünde bağlama, yaylı kopuz ve dombra, arkada karlı dağlar", position: "35% 50%",
      title: "Türk Dünyası ve Toplulukları Haftası", org: "Millî Eğitim Bakanlığı",
      text: "Okullarda Türk Dünyası ve Toplulukları Haftası, her yıl Nevruz’un kutlandığı 21 Mart’ı içine alır. 2027’de 15 Mart Pazartesi günü başlar ve 21 Mart Pazar günü Nevruz’la tamamlanır. Aynı ezginin farklı yorumlarını dinlemek ya da farklı ülkelerden çocuk oyunlarını denemek, haftayı sınıfta yaşatmanın iki yoludur."
    },
    {
      month: 3, day: 21,
      short: "Nevruz", brief: "Baharın gelişini ve yenilenmeyi simgeler. Birleşmiş Milletler de bu günü tanır.",
      photo: "bahar", alt: "Çiçekli çayırda pembe çiçek açmış ağaç", position: "50% 40%",
      title: "Nevruz Bayramı", org: "Birleşmiş Milletler",
      text: "Nevruz “yeni gün” demektir. Baharın gelişini karşılayan bu bayramı Azerbaycan’da Novruz, Kazakistan’da Nauryz, Kırgızistan’da Nooruz adlarıyla duyabilirsiniz. Sofralar kurulur, büyükler ziyaret edilir ve komşular bir araya gelir.",
      extra: "Birleşmiş Milletler Genel Kurulu, 2010 yılında 21 Mart’ı Uluslararası Nevruz Günü ilan etti."
    },
    {
      month: 5, day: 5, end: 6,
      short: "Hıdırellez", brief: "Bazı Türk topluluklarında yaz mevsiminin gelişi geleneksel etkinliklerle kutlanır.",
      photo: "gelincik", alt: "Kırmızı gelincikler ve papatyalarla dolu kır çayırı, arkada yeşil tepeler", position: "0% 50%",
      title: "Hıdırellez", org: "Kültür ve Turizm Bakanlığı",
      text: "5 Mayıs akşamından 6 Mayıs’a uzanan Hıdırellez, halk takviminde yaz mevsiminin başlangıcını simgeler. Bazı yörelerde aileler su kenarlarında buluşur, dileklerini gül dallarına asar ve baharın gelişini birlikte kutlar."
    },
    {
      month: 5, day: 13,
      short: "Dil Bayramı", brief: "Karamanoğlu Mehmet Bey’in 1277 tarihli fermanı anılır.",
      photo: "karaman", alt: "Taş işlemeli Selçuklu dönemi taç kapı",
      title: "Türk Dil Bayramı", org: "Türk Dil Kurumu",
      text: "Karamanoğlu Mehmet Bey’in 13 Mayıs 1277 tarihli fermanı, devlet işlerinde Türkçe kullanılmasını öngörüyordu. Türkiye’de her yıl 13 Mayıs’ta kutlanan Türk Dil Bayramı, Türkçenin Anadolu’da bir devlet ve kültür dili olarak gelişmesindeki bu önemli adımı hatırlatır."
    },
    {
      month: 5, day: 28,
      short: "Azerbaycan", brief: "1918’de Azerbaycan Demokratik Cumhuriyeti kuruldu.",
      photo: "kizkulesi", alt: "Gün batımında Bakü’deki Kız Kulesi", position: "45% 50%",
      title: "Bağımsızlık Günü", country: "Azerbaycan", org: "Azerbaycan Cumhurbaşkanlığı",
      text: "28 Mayıs 1918’de kabul edilen bağımsızlık bildirisiyle Azerbaycan Demokratik Cumhuriyeti kuruldu. Bugün Azerbaycan’da Bağımsızlık Günü olarak kutlanan bu tarih, Azerbaycan’ın bağımsız bir cumhuriyet olarak tarih sahnesine çıkışını simgeler."
    },
    {
      month: 7, day: 12,
      short: "TÜRKSOY", brief: "Altı ülkenin kültür bakanları 1993’te Almatı’da buluştu.",
      photo: "almati", alt: "Karlı dağların önünde Almatı ve televizyon kulesi",
      title: "TÜRKSOY’un kuruluşu", org: "TÜRKSOY",
      text: "Azerbaycan, Kazakistan, Kırgızistan, Özbekistan, Türkmenistan ve Türkiye’nin kültür bakanları 12 Temmuz 1993’te Almatı’da bir araya geldi. Bu buluşmada temelleri atılan Uluslararası Türk Kültürü Teşkilatı, Türk halklarının sanatını ve kültürel mirasını ortak etkinliklerde buluşturuyor."
    },
    {
      month: 8, day: 31,
      short: "Kırgızistan", brief: "Kırgızistan 1991’de bağımsızlığını ilan etti.",
      photo: "issikgol", alt: "Issık Göl kıyısında beyaz boz üy, arkada karlı dağlar", position: "35% 50%",
      title: "Bağımsızlık Günü", country: "Kırgızistan", org: "Türk Devletleri Teşkilatı",
      text: "Kırgızistan 31 Ağustos 1991’de bağımsızlığını ilan etti. Her yıl ağustosun son gününde kutlanan bu bayram, Kırgız Cumhuriyeti’nin bağımsız bir devlet olarak kendi geleceğini belirlemeye başladığı tarihi yaşatır."
    },
    {
      month: 9, day: 1,
      short: "Özbekistan", brief: "Özbekistan’ın 1991’de kazandığı bağımsızlık kutlanır.",
      photo: "registan", alt: "Semerkant’ta Registan Meydanı",
      title: "Bağımsızlık Günü", country: "Özbekistan", org: "Türk Devletleri Teşkilatı",
      text: "Özbekistan’ın 1991’de kazandığı bağımsızlık her yıl 1 Eylül’de kutlanır."
    },
    {
      month: 9, day: 11,
      short: "Alfabe", brief: "Komisyon, 2024’te Bakü’de 34 harfli öneride uzlaştı.",
      photo: "harfler2", alt: "Üzerinde Q, X, Ə, Ñ ve Ū harfleri olan ahşap küpler",
      title: "Ortak Türk Alfabesi", org: "Türk Dil Kurumu",
      text: "Türk Dünyası Ortak Alfabe Komisyonu 9–11 Eylül 2024’te Bakü’de toplandı. Üyeler, Türk dillerindeki sesleri ortak bir yazı sisteminde gösterebilmek için 34 harfli bir alfabe önerisinde uzlaştı. Bu tarih, önerinin duyurulduğu yıl dönümüdür."
    },
    {
      month: 9, day: 26,
      short: "Dil Bayramı", brief: "İlk Türk Dili Kurultayı 26 Eylül 1932’de açıldı.",
      photo: "kalem", alt: "Pencere önünde kitaplar, boş kâğıt ve dolma kalem", position: "30% 50%",
      title: "Dil Bayramı", org: "Türk Dil Kurumu",
      text: "Birinci Türk Dili Kurultayı 26 Eylül 1932’de Mustafa Kemal Atatürk’ün öncülüğünde açıldı. Türkiye’de kurultayın açılış günü Dil Bayramı olarak kutlanır. 13 Mayıs’taki Türk Dil Bayramı ise Karamanoğlu Mehmet Bey’in fermanına dayanır."
    },
    {
      month: 9, day: 27,
      short: "Türkmenistan", brief: "Türkmenistan’ın 1991’de kazandığı bağımsızlık kutlanır.",
      photo: "at", alt: "Çölde, sırtında kırmızı Türkmen dokuması olan altın renkli Ahal Teke atı", position: "25% 50%",
      title: "Bağımsızlık Günü", country: "Türkmenistan", org: "Türk Devletleri Teşkilatı",
      text: "Türkmenistan’ın 1991’de kazandığı bağımsızlık her yıl 27 Eylül’de kutlanır."
    },
    {
      month: 10, day: 3,
      short: "İş Birliği", brief: "Nahçıvan Anlaşması 3 Ekim 2009’da imzalandı.",
      photo: "mominehatun", alt: "Nahçıvan’daki Mömine Hatun Türbesi", position: "25% 50%",
      credit: "Toghrul Rahimli", link: "https://commons.wikimedia.org/wiki/File:Momine_Khatun_Mausoleum,_2013_(2).jpg",
      title: "Türk Devletleri İş Birliği Günü", org: "Türk Devletleri Teşkilatı",
      text: "Azerbaycan, Kazakistan, Kırgızistan ve Türkiye, 3 Ekim 2009’da Nahçıvan Anlaşması’nı imzaladı. Bu anlaşmayla bugünkü Türk Devletleri Teşkilatının temelleri atıldı. İmza günü, Türk devletleri arasında eğitimden kültüre uzanan iş birliğini kutlamak için seçildi."
    },
    {
      month: 10, day: 18,
      short: "Azerbaycan", brief: "Azerbaycan’ın 1991’de bağımsızlığını yeniden kazanması kutlanır.",
      photo: "baku", alt: "Akşam ışıklarında Bakü kıyısı ve Alev Kuleleri", position: "40% 50%",
      title: "Bağımsızlığın Yeniden Tesisi Günü", country: "Azerbaycan", org: "Azerbaycan Cumhurbaşkanlığı",
      text: "Azerbaycan, 18 Ekim 1991’de devlet bağımsızlığını yeniden tesis eden anayasal düzenlemeyi kabul etti. Bu tarih 1918’deki ilk bağımsızlık ilanıyla bağlantılıdır. Azerbaycan takviminde 28 Mayıs ve 18 Ekim bu iki ayrı tarihî olayı yaşatır."
    },
    {
      month: 10, day: 25,
      short: "Kazakistan", brief: "Kazakistan’ın 1990’da kabul ettiği egemenlik bildirisi anılır.",
      photo: "astana", alt: "Sonbaharda Astana’daki Bayterek Kulesi",
      title: "Cumhuriyet Günü", country: "Kazakistan", org: "Kazakistan Hükûmeti",
      text: "Kazakistan 25 Ekim 1990’da Devlet Egemenliği Bildirisi’ni kabul etti. Bu bildirinin yıl dönümü Cumhuriyet Günü olarak kutlanır. Bağımsızlık ilanı ise bir sonraki yılın aralık ayında gerçekleşti."
    },
    {
      month: 10, day: 29,
      short: "Cumhuriyet", brief: "1923’te Türkiye Büyük Millet Meclisi cumhuriyeti ilan etti.",
      photo: "anitkabir2", alt: "Anıtkabir ve tören meydanı", position: "0% 50%",
      credit: "Diego Delso", link: "https://commons.wikimedia.org/wiki/File:An%C4%B1tkabir,_Ankara,_Turqu%C3%ADa,_2024-10-03,_DD_20.jpg",
      title: "Cumhuriyet Bayramı", country: "Türkiye", org: "Türk Devletleri Teşkilatı",
      text: "29 Ekim 1923’te Türkiye Büyük Millet Meclisi, Türkiye Devleti’nin yönetim biçimini cumhuriyet olarak belirledi. Aynı gün Mustafa Kemal Atatürk Türkiye Cumhuriyeti’nin ilk cumhurbaşkanı seçildi. 29 Ekim, her yıl Cumhuriyet Bayramı olarak kutlanır."
    },
    {
      month: 11, day: 15,
      short: "KKTC", brief: "1983’te Kuzey Kıbrıs Türk Cumhuriyeti kuruldu.",
      photo: "girne", alt: "Girne Kalesi ve limanı", position: "40% 50%",
      title: "Cumhuriyet Bayramı", country: "Kuzey Kıbrıs Türk Cumhuriyeti", org: "Türk Devletleri Teşkilatı",
      text: "Kuzey Kıbrıs Türk Cumhuriyeti’nin kuruluşu 15 Kasım 1983’te ilan edildi. Kıbrıs Türkleri her yıl bu tarihte Cumhuriyet Bayramı’nı kutlar."
    },
    {
      month: 12, day: 15,
      short: "Türk Dili", brief: "Orhun Yazıtları’nın çözümünün duyurulduğu gündür.",
      photo: "orhun", alt: "Bozkırda gün batımında dikili taş",
      title: "Dünya Türk Dili Ailesi Günü", org: "UNESCO",
      text: "Danimarkalı dil bilimci Vilhelm Thomsen, Orhun Yazıtları’nı çözdüğünü 15 Aralık 1893’te duyurdu. Böylece yüzyıllar önce taşa kazınan sözler yeniden okunabilir hâle geldi.",
      extra: "UNESCO, 2025’te Semerkant’ta düzenlenen Genel Konferans’ta 15 Aralık’ı Dünya Türk Dili Ailesi Günü ilan etti."
    },
    {
      month: 12, day: 16,
      short: "Kazakistan", brief: "Kazakistan 1991’de bağımsızlığını ilan etti.",
      photo: "hansatir", alt: "Karlı bir günde Astana’daki Han Şatır",
      title: "Bağımsızlık Günü", country: "Kazakistan", org: "Kazakistan Hükûmeti",
      text: "Kazakistan, 16 Aralık 1991’de bağımsızlığını ilan etti. Ülke takvimindeki 25 Ekim Cumhuriyet Günü egemenlik bildirisini, 16 Aralık Bağımsızlık Günü ise bağımsızlık ilanını anımsatır."
    },
  ];

  const clean = value => value.toLocaleLowerCase("tr-TR").normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replaceAll("ı", "i").replace(/[^a-z0-9]+/g, " ").trim();
  const weekday = new Intl.DateTimeFormat("tr-TR", { weekday: "long" });
  for (const item of events) {
    const { month, day, end, country, title } = item;
    const name = n => weekday.format(new Date(year, month - 1, n));
    item.full = country ? `${country} ${title}` : title;
    const number = end ? `${day}–${end}` : day;
    item.date = `${number} ${months[month - 1]}`;
    item.weekday = name(day) + (end ? " – " + name(end) : "");
  }

  const dialog = document.getElementById("takvim-detay");
  function fillDialog(item) {
    dialog.querySelector(".tk-tarih").textContent = `${item.date} ${year} · ${item.weekday}`;
    dialog.querySelector("h2").textContent = item.full;
    dialog.querySelector(".tk-metin").replaceChildren(...[item.text, item.extra].filter(Boolean).map(text => {
      const p = document.createElement("p");
      p.textContent = text;
      return p;
    }));
    dialog.querySelector(".tk-kaynak").textContent = `Kaynak · ${item.org}`;
    const save = dialog.querySelector("[data-takvime-ekle]");
    save.onclick = () => saveDate(item);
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

  // Aylık görünüm iki sayfada da aynı kaydı ve aynı gün penceresini açar.
  const calendar = document.getElementById("ana-takvim");
  const sheet = calendar.closest(".at-sayfa");
  const picker = sheet.querySelector(".at-aylar");
  const summary = sheet.querySelector(".at-ozet");
  const annual = document.querySelector(".rota-takvim .rota-git");
  const heading = annual ? "h3" : "h2";
  const root = document.body.dataset.kok;
  const byMonth = months.map((_, i) => events.filter(item => item.month === i + 1));
  const today = new Date();

  picker.innerHTML = months.map((month, i) =>
    `<button type="button" aria-controls="at-tablo" ${byMonth[i].length ? "" : "disabled"}>
      ${month}<svg viewBox="0 0 80 12" aria-hidden="true" preserveAspectRatio="none">
        <path d="M6 7C22 3 48 3 74 5C56 6 36 8 24 10"/>
      </svg>
    </button>`
  ).join("");
  calendar.innerHTML = `
    <${heading} id="at-baslik"></${heading}>
    <table id="at-tablo" aria-labelledby="at-baslik">
      <thead><tr>${["Pzt","Sal","Çar","Per","Cum","Cmt","Paz"].map(day => `<th scope="col">${day}</th>`).join("")}</tr></thead>
      <tbody></tbody>
    </table>`;
  summary.innerHTML = `
    <div class="at-foto">
      <div class="at-baski"><img alt="" loading="lazy" decoding="async"></div>
      <button type="button" class="at-ikinci"></button>
    </div>
    <div class="at-bilgi">
      <p class="at-tarih"></p>
      <${heading}></${heading}>
      <p class="at-kisa"></p>
      <button class="at-oku" type="button" data-ac="takvim-detay" aria-haspopup="dialog"></button>
      <p class="at-kaynak" hidden></p>
    </div>`;

  const keys = [...picker.children];
  const grid = calendar.querySelector("tbody");
  const photo = summary.querySelector("img");
  const next = summary.querySelector(".at-ikinci");
  const read = summary.querySelector(".at-oku");
  const credit = summary.querySelector(".at-kaynak");

  function preview(item) {
    const list = byMonth[item.month - 1];
    const other = list[(list.indexOf(item) + 1) % list.length];
    grid.querySelectorAll("button").forEach(button => {
      button.setAttribute("aria-pressed", Number(button.dataset.gun) === item.day);
    });
    photo.src = `${root}assets/img/takvim/gunler/${item.photo}.webp`;
    photo.alt = item.alt;
    photo.style.objectPosition = item.position || "50% 50%";
    next.hidden = other === item;
    next.textContent = other.full;
    next.setAttribute("aria-label", `${other.date} · ${other.full} gününü göster`);
    next.onclick = () => preview(other);
    summary.querySelector(".at-tarih").textContent = `${item.date}, ${item.weekday}`;
    summary.querySelector(heading).textContent = item.full;
    summary.querySelector(".at-kisa").textContent = item.brief;
    read.textContent = item.week ? "Haftanın anlamını oku" : "Günün anlamını oku";
    read.onclick = () => fillDialog(item);
    credit.hidden = !item.credit;
    credit.innerHTML = item.credit
      ? `Fotoğraf <a href="${item.link}">${item.credit}</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr">CC BY-SA 4.0</a> · Kırpıldı`
      : "";
    if (annual) annual.href = `takvim/index.html?ay=${item.month}&gun=${item.day}`;
  }

  function renderMonth(month, selected) {
    const list = byMonth[month - 1];
    if (!list?.length) return;
    keys.forEach((key, i) => {
      key.setAttribute("aria-pressed", i === month - 1);
      key.tabIndex = i === month - 1 ? 0 : -1;
    });
    sheet.classList.toggle("at-turkuaz", month % 2 === 0);
    calendar.querySelector(heading).innerHTML = `${months[month - 1]} <span>${year}</span>`;
    const first = (new Date(year, month - 1, 1).getDay() + 6) % 7;
    const count = new Date(year, month, 0).getDate();
    grid.replaceChildren();
    for (let n = 0; n < Math.ceil((count + first) / 7) * 7; n++) {
      if (n % 7 === 0) grid.insertRow();
      const cell = grid.rows[grid.rows.length - 1].insertCell();
      const day = n - first + 1;
      if (day < 1 || day > count) continue;
      if (year === today.getFullYear() && month === today.getMonth() + 1 && day === today.getDate()) {
        cell.setAttribute("aria-current", "date");
      }
      // 21 Mart hem haftanın son günü hem de Nevruz. Dalga hafta boyunca devam eder.
      const span = list.find(event => event.end && day >= event.day && day <= event.end);
      if (span) cell.classList.add("at-dalga");
      const item = list.find(event => event.day === day);
      if (!item) {
        cell.textContent = day;
        continue;
      }
      const key = document.createElement("button");
      key.type = "button";
      key.dataset.gun = day;
      key.title = item.full;
      key.setAttribute("aria-label", `${item.date}, ${item.full}`);
      const longNote = item.short.length > 14;
      key.innerHTML = `
        <svg aria-hidden="true" viewBox="0 0 66 62" style="transform:rotate(${day * 47 % 360}deg)">
          <path d="M48 9C34 0 12 5 7 26C3 46 20 58 38 55C56 52 64 35 58 20C53 8 36 3 20 11"/>
        </svg>
        <span>${day}</span><small class="${longNote ? "at-uzun" : ""}">${item.short}</small>`;
      key.onclick = () => preview(item);
      cell.append(key);
    }
    preview(selected || list[0]);
  }

  keys.forEach((key, i) => { key.onclick = () => renderMonth(i + 1); });
  const activeMonths = keys.filter(key => !key.disabled);
  picker.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const i = activeMonths.indexOf(event.target);
    if (i < 0) return;
    const last = activeMonths.length - 1;
    const jump = {ArrowLeft:i - 1, ArrowRight:i + 1, Home:0, End:last,
      ArrowUp:i - 1, ArrowDown:i + 1}[event.key];
    if (jump === undefined) return;
    event.preventDefault();
    const target = activeMonths[(jump + activeMonths.length) % activeMonths.length];
    target.click();
    target.focus({preventScroll:true});
  });

  const params = new URLSearchParams(location.search);
  const choice = !annual && byMonth[Number(params.get("ay")) - 1]?.find(item => item.day === Number(params.get("gun")));
  if (choice) renderMonth(choice.month, choice);
  else renderMonth(3, byMonth[2].find(item => item.day === 21));
})();
