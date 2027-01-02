(() => {
  "use strict";

  // Kartlar betik olmadan da ilgili filme veya etkileşimli derse gider.
  const pencere = document.getElementById("rota-film");
  const film = pencere.querySelector("video");
  const baslik = document.getElementById("rota-film-baslik");
  let acan, ders, gozlem;

  function dersAc(bag) {
    const cerceve = document.createElement("iframe");
    ders = cerceve;
    cerceve.title = bag.dataset.baslik;
    cerceve.allow = "autoplay; fullscreen";
    cerceve.addEventListener("load", () => {
      const belge = cerceve.contentDocument;
      const sahne = belge?.getElementById("stage");
      if (!sahne || !cerceve.isConnected) return;
      // Dikey telefonda alıştırma açılınca metinler ve düğmeler için yer aç.
      const boyutla = () => cerceve.classList.toggle("etkinlik", ["scene","entering"].includes(sahne.dataset.mode));
      gozlem = new MutationObserver(boyutla);
      gozlem.observe(sahne, {attributes:true, attributeFilter:["data-mode"]});
      belge.addEventListener("keydown", e => {
        if (e.key === "Escape" && !belge.fullscreenElement && !document.fullscreenElement) pencere.close();
      });
      belge.getElementById("centerPlay")?.click();
    }, {once:true});
    cerceve.src = bag.href;
    pencere.append(cerceve);
  }

  // Vitrin sürükleme sonundaki tıklamayı önce değerlendirir.
  document.querySelector(".rota-video").addEventListener("click", event => {
    const izle = event.target.closest(".rota-izle");
    if (!izle || event.defaultPrevented || !pencere.showModal ||
        event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    acan = izle;
    baslik.textContent = izle.dataset.baslik;
    film.hidden = izle.hasAttribute("data-etkinlik");
    pencere.showModal();
    document.querySelectorAll(".ota-giris video, #ota-nedir-video").forEach(video => video.pause());
    if (film.hidden) return dersAc(izle);
    if (film.src !== izle.href) film.src = izle.href;
    film.play().catch(() => { /* Oynatmaya tarayıcının denetimlerinden de başlanabilir. */ });
  });
  // Yerleşik video ve ders denetimleri de sekme sırasına girsin.
  pencere.querySelector(".kapat").addEventListener("keydown", e => {
    if (e.key === "Tab") e.stopPropagation();
  });
  pencere.addEventListener("close", () => {
    film.pause();
    gozlem?.disconnect();
    ders?.remove();
    gozlem = ders = null;
    acan?.focus({preventScroll:true});
  });
  window.addEventListener("pagehide", () => pencere.close());

  // Ülke bilgi sayfasının bağlantısı, haritadaki konumunu da gösterir.
  const harita = document.getElementById("haritaDevlet");
  document.querySelectorAll(".rota-ulkeler a").forEach(bag => {
    const ulke = harita.querySelector('[data-ulke="' + bag.dataset.kod + '"]');
    const vurgula = () => ulke.classList.toggle("secili", bag.matches(":hover,:focus-visible"));
    ["pointerenter", "pointerleave", "focus", "blur"].forEach(tur => bag.addEventListener(tur, vurgula));
  });

  const rota = document.querySelector(".ana-patika");
  const ustMenu = document.querySelector(".ota-ust");
  const duraklar = [...rota.querySelectorAll(".rota-durak, .ota-tarih")];
  const tarih = rota.querySelector(".ota-tarih");
  const fotograflar = [...tarih.querySelectorAll(".ota-kare")];
  const filmAlani = document.querySelector(".ota-sinema");
  const giris = rota.querySelector(".ota-nedir .kap");
  const harfler = document.getElementById("alfabe-karsilastirma");
  const hat = rota.querySelector("#patika-hatti");
  const izler = rota.querySelector(".patika-izler");
  const geyik = rota.querySelector(".alageyik");
  const tuval = geyik.querySelector("canvas");
  const sakin = matchMedia("(prefers-reduced-motion: reduce)");
  const bolumler = [];
  const sinir = (n,alt,ust) => Math.min(ust, Math.max(alt,n));
  const svg = (tur, ozellikler) => {
    const el = document.createElementNS(hat.namespaceURI,tur);
    for (const [ad,deger] of Object.entries(ozellikler)) el.setAttribute(ad,deger);
    return el;
  };

  // İlk dönüşte, özellikle telefonda, başlığa varmadan yürüyüş boyuna yaklaş.
  function olcekBul(b, yol) {
    const t = (yol-b.ilk)/(b.son-b.ilk);
    const oran = b===bolumler[0] && boy<=100 ? 1-(1-t)**1.65 : t;
    return b.bas+(b.olcek-b.bas)*oran;
  }
  const zemin = (yol, en) => Math.min(1,yol/150)*en*.24;
  const ilkBakis = -1.21;
  const onAyakX = (en, yon) => Math.sin(yon)*en*.31;

  // Ön ayaklar yarım döngü arayla yere değer. Fotoğraf altında kalan adımlar
  // da sayılır, böylece izler yeniden göründüğünde sağ ve sol karışmaz.
  const toynaklar = [];
  let sonIz = 0, adimSayisi = 0;
  function izleriCiz(alan) {
    const daireler = fotograflar.map(f => {
      const r = f.getBoundingClientRect();
      return {x:r.left - alan.left + r.width/2, y:r.top - alan.top + r.height/2, pay:r.width*.57};
    });
    toynaklar.length = 0;
    sonIz = 0;
    const parcalar = document.createDocumentFragment();
    let yol = 0;
    for (const b of bolumler) {
      while (yol < b.son) {
        const k = toynaklar.length;
        const en = boy*olcekBul(b,yol);
        const d = yol - b.ilk;
        const a = b.parca.getPointAtLength(Math.max(0,d-2));
        const p = b.parca.getPointAtLength(d);
        const c = b.parca.getPointAtLength(d+2);
        const yon = Math.atan2(c.y-a.y,c.x-a.x);
        const taraf = k%2 ? 1 : -1;
        const x = p.x - Math.sin(yon)*taraf*en*.06;
        const y = p.y + zemin(yol,en) + Math.cos(yon)*taraf*en*.031;
        let el;
        if (k && (!b.tarih || !daireler.some(f => Math.hypot(x-f.x,y-f.y)<f.pay))) {
          const aci = (yon*180/Math.PI + 90 + taraf*6).toFixed(1);
          const olcek = sinir(en*.008,.34,1.14).toFixed(2);
          el = svg("use", {href:"#cift-tirnak",
            transform:`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${aci}) scale(${olcek})`});
          parcalar.append(el);
        }
        const aralik = en*.24;
        toynaklar.push({el,yol,aralik});
        yol += aralik;
      }
    }
    adimSayisi = adimBul(toplam);
    izler.replaceChildren(parcalar);
  }

  function adimBul(yol) {
    const i = toynaklar.findLastIndex(iz => iz.yol<=yol);
    const iz = toynaklar[i];
    return i + (yol-iz.yol)/iz.aralik;
  }
  // Tarihte aşağı ve yukarı kıvrılan kesim de tek yönde ilerler.
  // Her fotoğrafın konumu, o anki ekran boyutunda çizilen çemberden gelir.
  function tarihYolu(alan) {
    const yatay = matchMedia("(width > 65rem)").matches;
    const tekSutun = matchMedia("(max-width:43rem)").matches;
    const durak = fotograflar.map((foto, i) => {
      const kutu = foto.getBoundingClientRect();
      const r = kutu.width / 2;
      const x = kutu.left - alan.left + r;
      const y = kutu.top - alan.top + r;
      const yon = i % 2 ? -1 : 1;
      if (yatay) {
        const kenar = y + yon * r * .74;
        return {
          giris:[x - r * .67, kenar], cikis:[x + r * .67, kenar],
          kavis:[x, y + yon * r * 1.17]
        };
      }
      const kenar = x - yon * r * (tekSutun ? .1 : .31);
      return {
        giris:[kenar, y - r], cikis:[kenar, y + r],
        kavis:[x + (tekSutun ? -1 : yon) * r * 1.4, y]
      };
    });
    let d = "";
    durak.forEach(({giris, kavis, cikis}, i) => {
      if (i) {
        const [x, y] = durak[i - 1].cikis;
        const [u, v] = giris;
        const kayma = yatay ? (u - x) * .15 : 0;
        const orta = (y + v) / 2;
        d += `C${x + kayma} ${orta} ${u - kayma} ${orta} ${giris}`;
      }
      d += `Q${kavis} ${cikis}`;
    });
    return {giris:durak[0].giris, cikis:durak.at(-1).cikis, d, yatay};
  }

  let boy, ilkAdim, bitis, toplam;
  function ciz() {
    const alan = rota.getBoundingClientRect();
    const en = alan.width;
    const geyikEni = geyik.offsetWidth;
    if (!en || !geyikEni) return;
    boy = geyikEni;
    const dar = matchMedia("(max-width:51rem)").matches;
    const kutu = el => {
      const r = el.getBoundingClientRect();
      return {ust:r.top-alan.top, alt:r.bottom-alan.top, kenar:r.left-alan.left};
    };
    const kutular = duraklar.map(kutu);
    const sol = Math.max(kutular[0].kenar * .53, kutular[0].kenar - (dar ? 36 : 78));
    const sag = en - sol;
    const orta = en / 2;
    const donus = dar ? 38 : sinir(en*.068,55,96);
    const icPay = dar ? 30 : 36;
    const serit = tarihYolu(alan);
    const ilk = kutu(giris);
    const solIlk = Math.max(ilk.kenar * .48, ilk.kenar - 80);
    const alfabe = kutu(harfler);
    const ilkAlt = Math.max(kutu(giris.querySelector(".ota-nedir-film")).alt,
      kutu(giris.querySelector(".ota-nedir-metin")).alt);
    const yuru = sinir(sol*1.45,38,dar ? 62 : 105) / boy;
    const once = Math.min(yuru,sinir(solIlk*1.43,36,98) / boy);
    const tarihBoyu = Math.min(yuru,46 / boy);
    // Kısa dizüstü ekranlarında boynuzlar giriş düğmesinin altında kalsın.
    const dugme = kutu(filmAlani.querySelector(".ota-kesfet"));
    ilkAdim = Math.round(ilk.ust*.38);
    const basBoyu = sinir((ilkAdim-dugme.alt-14)/(boy*.87),.62,1);
    const araclar = kutu(filmAlani.querySelector(".ota-film-araclari"));
    bitis = alan.height - Math.max(18, yuru*boy*.3);
    // Başlangıçta gövde film düğmelerinden uzakta, patikanın ucu ön ayakta.
    const basX = Math.min(orta,araclar.kenar-boy*.36-12);
    let x = basX + onAyakX(boy*basBoyu,ilkBakis), y = ilkAdim;
    toplam = 0;
    bolumler.length = 0;
    let tumYol = `M${x} ${y}`;
    // Yatay tarih şeridinde kaydırma aralığı ile yolun uç noktaları farklıdır.
    function ekle(sonX,sonY,d,alt=sonY,olcek=yuru,tarih=false) {
      const parca = svg("path",{d:`M${x} ${y} ${d}`});
      const onceki = bolumler.at(-1);
      const ilk = toplam;
      toplam += parca.getTotalLength();
      bolumler.push({parca,ust:onceki?.alt ?? y,alt,bas:onceki?.olcek ?? basBoyu,olcek,ilk,son:toplam,tarih});
      tumYol += d;
      x = sonX;
      y = sonY;
    }
    // Yanlarda yayın ortası sayfanın dışına doğru açılır. Giriş ve çıkış
    // teğetlerini dikey tutarak bir sonraki kıvrıma kesintisiz bağla.
    function kenardan(son,olcek=yuru) {
      const yon = x < orta ? 1 : -1;
      const h = son-y;
      const pay = Math.min(x,en-x);
      const yay = Math.min(118,h*.25,Math.max(0,pay - boy*olcek*.39 - 4));
      const tepe = x - yon*yay;
      const cy = y + h*(yon===1 ? .45 : .55);
      ekle(x,son,`C${x} ${y+h*.14} ${tepe} ${cy-h*.27} ${tepe} ${cy}
        S${x} ${son-h*.14} ${x} ${son}`,son,olcek);
    }
    // Her geçiş, üstteki ve alttaki içeriğin arasındaki gerçek boşluğa göre çizilir.
    // Kıvrımların tepeleri duraktan durağa değişir.
    function karsiya(nx,ust,alt,tepeler,olcek=yuru) {
      const w=nx-x, h=alt-ust, son=alt+donus;
      const [a,b,c,ortaX]=tepeler;
      const yatay = t=>x+w*t;
      const dusey = t=>ust+h*(dar ? .5+(t-.5)*.52 : t);
      const kenar = dar ? .24 : .19;
      const x1=yatay(kenar), x2=yatay(ortaX), x3=yatay(1-kenar);
      const y1=dusey(a), y2=dusey(b), y3=dusey(c);
      ekle(nx,son,`C${x} ${y1} ${yatay(kenar*.43)} ${y1} ${x1} ${y1}
        S${x2-w*.12} ${y2} ${x2} ${y2}
        S${x3-w*.1} ${y3} ${x3} ${y3}
        S${nx} ${y3} ${nx} ${son}`,son,olcek);
    }
    function tarihtenGec(kutu, sonraki) {
      const [u, v] = serit.giris;
      const [a, b] = serit.cikis;
      const baslik = tarih.querySelector("h2").getBoundingClientRect().bottom - alan.top;
      if (serit.yatay) {
        const ic = x + Math.min(en*.125,195);
        const tepe = kutu.ust - (kutu.ust-y-donus)*.38;
        ekle(u,v,`C${x} ${tepe-55} ${ic} ${tepe-100} ${ic} ${tepe}
          S${u-53} ${v-160} ${u} ${v}`,baslik,tarihBoyu);
      } else {
        // Dikey şeride, başlığın altındaki boşluktan gir.
        const kenar = Math.min(x, en * .05);
        const ara = (baslik + v) / 2;
        ekle(kenar, baslik, `C${x} ${y + 75} ${kenar} ${baslik - 145} ${kenar} ${baslik}`, baslik, tarihBoyu);
        ekle(u, v, `C${kenar} ${ara + 22} ${u} ${ara - 8} ${u} ${v}`, v, tarihBoyu);
      }
      ekle(a, b, serit.d, serit.yatay ? kutu.alt + 12 : b, tarihBoyu,true);
      const son = sonraki.ust + donus;
      const ara = (kutu.alt + sonraki.ust) / 2;
      if (serit.yatay) {
        const ic = sag - Math.min(en*.14,210);
        ekle(sag,son,`C${a+66} ${kutu.alt+23} ${ic} ${kutu.alt-10} ${ic} ${ara-10}
          S${sag} ${ara+28} ${sag} ${son}`);
      } else {
        ekle(sag,son,`C${a} ${ara+30} ${sag} ${ara-55} ${sag} ${son}`);
      }
    }

    // İlk adım film kenarında. Metin ve filmden sonra harflerin üstündeki boşluğu kullan.
    ekle(solIlk,ilk.ust+icPay,`C${x-en*.14} ${y+ilk.ust*.5} ${solIlk} ${y-ilk.ust*.64} ${solIlk} ${ilk.ust+icPay}`,ilk.ust+icPay,once);
    kenardan(ilkAlt-icPay,once);
    karsiya(en-solIlk,ilkAlt,alfabe.ust,[.58,.74,.51,.46],once);
    kenardan(alfabe.alt-donus,once);
    karsiya(sol,alfabe.alt,kutular[0].ust,[.69,.32,.54,.58]);

    kutular.forEach((d,i) => {
      const diger = kutular[i+1];
      if (duraklar[i] === tarih) return tarihtenGec(d,diger);
      kenardan(d.alt-donus);
      if (!diger || duraklar[i+1] === tarih) return;
      if (x < orta) karsiya(sag,d.alt,diger.ust,[.61,.34,.65,.46]);
      else if (duraklar[i].classList.contains("rota-atlas")) karsiya(sol,d.alt,diger.ust,[.43,.73,.37,.44]);
      else karsiya(sol,d.alt,diger.ust,[.49,.79,.38,.57]);
    });
    const sonY = kutular.at(-1).alt + (bitis-kutular.at(-1).alt)*.78;
    ekle(orta,bitis,`C${x} ${sonY} ${en*.13} ${sonY} ${en*.21} ${sonY}
      S${en*.405} ${bitis-(dar?70:152)} ${orta} ${bitis}`);
    tumYol += `L${orta+(dar?15:28)} ${alan.height+8}`;
    hat.setAttribute("d",tumYol);
    izleriCiz(alan);
    rota.classList.add("iz-hazir");
    hedefBul(true);
  }
  // Konum birimi iki ardışık iz arasıdır. Hız sınırı hem gövdeye hem ayaklara uygulanır.
  const saniyedeAdim = 3.2;
  let hedef = 0, konum = 0, yon = ilkBakis, tempo = 0;
  let kare = 0, sonZaman = 0, gorunur = false, poz, yukleniyor = false;
  let sonAdim = 0, yonuKur = true, ileri = 1, sonKaydirma = 0;

  // Yalnızca patikadaki dikey tekerlek hareketini yumuşat. Dokunma,
  // klavye, yakınlaştırma ve bileşenlerin kendi kaydırması tarayıcıda kalır.
  let kaymaHedefi = null, kaymaY = 0, kaymaOrani = .65;
  function kaymayiKes() { kaymaHedefi = null; }
  function tekerlek(e) {
    if (sakin.matches || !e.cancelable || e.defaultPrevented || !(e.target instanceof Element) ||
        e.ctrlKey || e.metaKey || e.altKey || e.shiftKey ||
        Math.abs(e.deltaY)<=Math.abs(e.deltaX) || document.querySelector("dialog[open]") ||
        e.target.closest("input,textarea,select,[contenteditable],video")) return;
    for (let el=e.target; el && el!==document.body; el=el.parentElement) {
      if (el.scrollHeight>el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return;
    }
    const birim = e.deltaMode===1 ? 16 : e.deltaMode===2 ? innerHeight : 1;
    const artis = e.deltaY*birim*kaymaOrani;
    const son = document.documentElement.scrollHeight-innerHeight;
    if ((scrollY<=0 && artis<0) || (scrollY>=son && artis>0)) return;
    e.preventDefault();
    if (kaymaHedefi===null) {
      // Dokunmatik yüzeyden gelen bir pikselden kısa hareketleri de biriktir.
      if (Math.abs(kaymaY-scrollY)>.5) kaymaY=scrollY;
      kaymaHedefi=kaymaY;
    } else if ((kaymaHedefi-kaymaY)*artis<0) kaymaHedefi=kaymaY=scrollY;
    kaymaHedefi=sinir(kaymaHedefi+artis,0,son);
    baslat();
  }

  function hedefBul(aninda = false) {
    if (!bolumler.length) return;
    const alan = rota.getBoundingClientRect();
    // Ekranın altında az yer varsa da son adım alt bilgiye ulaşsın.
    const kalan = document.documentElement.scrollHeight - scrollY - innerHeight;
    const merkez = Math.max(innerHeight*.54 - alan.top, bitis - kalan);
    const b = bolumler.find(k => k.alt >= merkez) || bolumler.at(-1);
    // İlk kıvrıma ekranın altındayken başla, kısa bir kaydırmaya sıkıştırma.
    const baslangic = Math.max(ilkAdim-innerHeight*.22,merkez-scrollY+65);
    const ust = b===bolumler[0] ? Math.min(b.alt-1,baslangic) : b.ust;
    const pay = sinir((merkez-ust)/(b.alt-ust),0,1);
    // Aynı kaydırma yatay geçişte daha fazla yol aldırır.
    kaymaOrani = sinir(.72*Math.sqrt((b.alt-ust)/(b.son-b.ilk)),.42,.72);
    const nokta = sakin.matches ? 0 : adimBul(b.ilk+(b.son-b.ilk)*pay);
    const degisim = nokta-sonKaydirma;
    sonKaydirma = nokta;
    // Bağlantıyla veya hızlı kaydırmayla ekran dışında kalan yolu koşarak telafi etme.
    const kutu = geyik.getBoundingClientRect();
    if (aninda || kutu.bottom<ustMenu.getBoundingClientRect().bottom || kutu.top>innerHeight) {
      ileri=nokta<konum ? -1 : 1;
      if (!aninda && !sakin.matches && Math.abs(nokta-konum)>1) {
        geyik.animate([{opacity:0},{opacity:1}],350);
      }
      hedef=konum=nokta;
      tempo=0;
      yonuKur=true;
    } else if (!nokta || merkez>=bitis) {
      hedef=nokta;
    } else if (degisim) {
      // Kaydırma durunca en fazla bir saniyelik yol kalsın. Geri dönüşte
      // önceki yönde birikmiş adımları yürütmeden yeni yöne dön.
      const uzaklik = nokta-konum;
      const fark = uzaklik*degisim>=0 ? uzaklik : degisim;
      const bekleyen=sinir(fark,-saniyedeAdim,saniyedeAdim);
      hedef=sinir(konum+bekleyen,0,adimSayisi);
    }
    baslat();
  }

  function baslat() {
    if (!kare && gorunur && bolumler.length && !document.hidden) kare=requestAnimationFrame(guncelle);
  }
  function guncelle(zaman) {
    kare=0;
    if (!gorunur || document.hidden) return;
    const dt = zaman-sonZaman>100 ? 1000/60 : sinir(zaman-sonZaman,1,50);
    sonZaman=zaman;
    if (kaymaHedefi!==null) {
      const kalan=kaymaHedefi-kaymaY;
      if (Math.abs(kalan)<.6) {
        kaymaY=kaymaHedefi;
        kaymayiKes();
      } else kaymaY+=kalan*(1-Math.exp(-dt/105));
      window.scrollTo({top:kaymaY,behavior:"instant"});
    }
    const once = konum;
    const fark = hedef-konum;
    const sinirAdim = saniyedeAdim*dt/1000;
    konum += Math.abs(fark)<.002 ? fark : sinir(fark*(1-Math.exp(-dt/145)),-sinirAdim,sinirAdim);
    const i = Math.min(Math.floor(konum),toynaklar.length-1);
    const iz = toynaklar[i];
    const yol = Math.min(toplam,iz.yol+(konum-i)*iz.aralik);
    const b=bolumler.find(k=>k.son>=yol) || bolumler.at(-1);
    const d=sinir(yol-b.ilk,0,b.son-b.ilk);
    const olcek=olcekBul(b,yol);
    while (sonIz < i) {
      toynaklar[++sonIz].el?.classList.add("basildi");
    }
    while (sonIz > i) {
      toynaklar[sonIz--].el?.classList.remove("basildi");
    }
    const hareket=konum-once;
    if (hareket) {
      ileri=Math.sign(hareket);
      sonAdim=zaman;
    }
    if (!konum) yon=ilkBakis;
    else if (hareket || yonuKur) {
      const a=b.parca.getPointAtLength(Math.max(0,d-5));
      const c=b.parca.getPointAtLength(d+5);
      // Ön çapraz görüşte, dört bacak da dar patikada okunur.
      const egim=Math.atan2((c.x-a.x)*ileri,Math.abs(c.y-a.y));
      const aci=sinir(egim*.84-.03,-1.32,1.12);
      const bakis=ilkBakis+(aci-ilkBakis)*Math.min(1,konum/2);
      yon = yonuKur ? bakis : yon+(bakis-yon)*(1-Math.exp(-dt/115));
    }
    yonuKur=false;
    const hiz=Math.abs(hareket)*1000/dt;
    tempo+=(Math.min(1,hiz)-tempo)*(1-Math.exp(-dt/90));
    const adim=ileri*konum/2;
    const p=b.parca.getPointAtLength(d);
    // Yandan bakışta yere değen ön toynak gövde merkezinin önündedir.
    const en=olcek*boy;
    const x=p.x-onAyakX(en,yon)*sinir(adimSayisi-konum,0,1);
    const yatay=b===bolumler[0] ? Math.max(x,en*.37+2) : x;
    const ayak=p.y+zemin(yol,en);
    geyik.style.transform=`translate3d(${yatay}px,${ayak}px,0) translate(-50%,-92%) scale(${olcek})`;
    if (poz) {
      poz(yon,adim,tempo,zaman/1000);
      geyik.classList.add("hazir");
    } else {
      geyik.classList.toggle("yuruyor",tempo>.1);
      geyik.style.setProperty("--kare",Math.floor((adim-Math.floor(adim))*12)*100/11+"%");
      geyik.style.setProperty("--yon",yon>0 ? -1 : 1);
    }
    if (!sakin.matches && (kaymaHedefi!==null || hedef!==konum || tempo>.003 || zaman-sonAdim<1250)) baslat();
  }

  // WebGL olmayan cihazlarda da aynı modelden alınan saydam adım karelerini kullan.
  async function modeliYukle() {
    if (yukleniyor || sakin.matches || !window.WebGL2RenderingContext) return;
    yukleniyor = true;
    try {
      const {alageyik} = await import("./alageyik.js?v=2");
      poz=await alageyik(tuval);
      baslat();
    } catch {
      geyik.classList.remove("hazir");
    }
  }
  tuval.addEventListener("webglcontextlost",event=>{
    event.preventDefault();
    geyik.classList.remove("hazir");
    poz=null;
  });
  tuval.addEventListener("webglcontextrestored",()=>{yukleniyor=false;modeliYukle()});

  const boyut=new ResizeObserver(ciz);
  [rota,filmAlani,giris,harfler,...duraklar].forEach(el=>boyut.observe(el));
  sakin.addEventListener("change",()=>{
    kaymayiKes();
    hedefBul(true);
    modeliYukle();
  });
  document.addEventListener("visibilitychange",()=>{kaymayiKes(); baslat()});
  for (const tur of ["pointerdown","touchstart","keydown"]) {
    window.addEventListener(tur,kaymayiKes,{passive:true,capture:true});
  }
  function kaydir() {
    if (Math.abs(scrollY-kaymaY)>1) kaymayiKes();
    hedefBul();
  }
  ciz();
  new IntersectionObserver(([alan])=>{
    gorunur=alan.isIntersecting;
    if (gorunur) {
      hedefBul(true);
      modeliYukle();
      window.addEventListener("scroll",kaydir,{passive:true});
      window.addEventListener("wheel",tekerlek,{passive:false});
    } else {
      kaymayiKes();
      window.removeEventListener("scroll",kaydir);
      window.removeEventListener("wheel",tekerlek);
    }
  },{rootMargin:"180px"}).observe(rota);
})();
