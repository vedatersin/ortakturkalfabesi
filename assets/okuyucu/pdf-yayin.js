(() => {
  'use strict';
  // The offline project ships full PDFs. Only HTTP releases share their artwork.
  if (!['https:', 'http:'].includes(location.protocol)) return;
  const books = {"bogac-han":{"base":18511059,"version":"f9338ece13ee","editions":{"az":{"parts":[[8604,8146,1091556],[8177,1108500,542994],[9246,1662807,630117],[2433,2297508,539049],[2256,2840900,552312],[2301,3397735,580044],[2335,3982867,664044],[2252,4650978,523632],[2365,5179133,1337556],[2286,6521879,469930],[2308,6996622,471346],[2435,7471870,971361],[2277,8448668,521763],[2336,8974349,1423183],[2246,10401849,490879],[2504,10896935,755389],[2317,11658464,465687],[2330,12128281,751919],[7785,12889762,3339281],[163,16229206,614985],[2129,16846320,24256],[161,16870737,12499],[143272,3982867,664044],[240,12128281,751919]],"size":18655266,"patch":465521,"sha":"4a0cc2f9b900716ff6df181c82f55a1fb08ccc402511a13c43620e9d39255f59"},"kk":{"parts":[[8572,8146,1091556],[8177,1108500,542994],[9238,1662807,630117],[2425,2297508,539049],[2248,2840900,552312],[2301,3397735,580044],[2327,3982867,664044],[2252,4650978,523632],[2365,5179133,1337556],[2278,6521879,469930],[2308,6996622,471346],[2435,7471870,971361],[2285,8448668,521763],[2336,8974349,1423183],[2238,10401849,490879],[2488,10896935,755389],[2317,11658464,465687],[2330,12128281,751919],[7785,12889762,3339281],[163,16229206,614985],[2129,16846320,24256],[161,16870737,12499],[143272,3982867,664044],[240,12128281,751919]],"size":18651963,"patch":462218,"sha":"3b0ddd2f3cb0fbb213755f847a9460efb063f49ab97f0ee9e830e5ec6d9c694b"},"ky":{"parts":[[8545,8146,1091556],[8177,1108500,542994],[9254,1662807,630117],[2433,2297508,539049],[2256,2840900,552312],[2325,3397735,580044],[2327,3982867,664044],[2260,4650978,523632],[2357,5179133,1337556],[2294,6521879,469930],[2308,6996622,471346],[2419,7471870,971361],[2301,8448668,521763],[2336,8974349,1423183],[2238,10401849,490879],[2488,10896935,755389],[2317,11658464,465687],[2330,12128281,751919],[7785,12889762,3339281],[163,16229206,614985],[2129,16846320,24256],[161,16870737,12499],[143272,3982867,664044],[240,12128281,751919]],"size":18652674,"patch":462929,"sha":"59dfe052573b45727d6c9e878548902aee3393c9eebf45591a0dbbe36b655dd5"},"uz":{"parts":[[8529,8146,1091556],[8177,1108500,542994],[9246,1662807,630117],[2433,2297508,539049],[2264,2840900,552312],[2309,3397735,580044],[2327,3982867,664044],[2276,4650978,523632],[2365,5179133,1337556],[2286,6521879,469930],[2308,6996622,471346],[2443,7471870,971361],[2301,8448668,521763],[2336,8974349,1423183],[2246,10401849,490879],[2512,10896935,755389],[2325,11658464,465687],[2330,12128281,751919],[7785,12889762,3339281],[163,16229206,614985],[2129,16846320,24256],[161,16870737,12499],[143272,3982867,664044],[240,12128281,751919]],"size":18656869,"patch":467124,"sha":"d154d787945142dcb24ee742d7637a2173dc86f4986a431e362536263f3b2292"}}},"salur-kazan-yagma":{"base":20233597,"version":"cc2a13a16a96","editions":{"az":{"parts":[[1133,738,1835687],[8294,1837427,704220],[1330,2543616,694697],[960,3239670,569264],[920,3810548,678089],[1122,4490139,646747],[911,5138422,845284],[914,5985399,812072],[1028,6798837,584515],[947,7385160,818621],[937,8205217,804891],[1033,9011793,534037],[882,9547660,883402],[858,10432388,946739],[933,11380398,860423],[964,12242241,749989],[958,12993707,866309],[858,13861498,807297],[1048,14670037,526767],[948,15198384,695144],[1073,15895084,534210],[864,16431576,1062310],[794,17495162,947711],[955,18443797,605854],[786,19051068,1048840]],"size":20424525,"patch":361406,"sha":"442413a5d8a9904e5c6a0473f583d0f4166eff46efb93dafcc050f47bb4badb4"},"kk":{"parts":[[1085,738,1835687],[8310,1837427,704220],[1330,2543616,694697],[952,3239670,569264],[920,3810548,678089],[1114,4490139,646747],[911,5138422,845284],[914,5985399,812072],[1028,6798837,584515],[939,7385160,818621],[937,8205217,804891],[1025,9011793,534037],[890,9547660,883402],[858,10432388,946739],[933,11380398,860423],[956,12242241,749989],[958,12993707,866309],[858,13861498,807297],[1056,14670037,526767],[940,15198384,695144],[1073,15895084,534210],[856,16431576,1062310],[786,17495162,947711],[955,18443797,605854],[786,19051068,1048840]],"size":20420778,"patch":357659,"sha":"45c8d8ceceb7da689b094148c5917201d5bf6d47fd1e7150c260502ae961397c"},"ky":{"parts":[[1058,738,1835687],[8318,1837427,704220],[1330,2543616,694697],[960,3239670,569264],[928,3810548,678089],[1114,4490139,646747],[919,5138422,845284],[914,5985399,812072],[1028,6798837,584515],[939,7385160,818621],[945,8205217,804891],[1033,9011793,534037],[898,9547660,883402],[866,10432388,946739],[933,11380398,860423],[964,12242241,749989],[958,12993707,866309],[858,13861498,807297],[1064,14670037,526767],[948,15198384,695144],[1081,15895084,534210],[864,16431576,1062310],[794,17495162,947711],[955,18443797,605854],[786,19051068,1048840]],"size":20423197,"patch":360078,"sha":"35b02e304c6feda91c9e60280839447beefa605028e166dc17fbc226eac764a1"},"uz":{"parts":[[1054,738,1835687],[8310,1837427,704220],[1330,2543616,694697],[952,3239670,569264],[920,3810548,678089],[1122,4490139,646747],[919,5138422,845284],[914,5985399,812072],[1028,6798837,584515],[939,7385160,818621],[945,8205217,804891],[1033,9011793,534037],[890,9547660,883402],[858,10432388,946739],[933,11380398,860423],[964,12242241,749989],[958,12993707,866309],[858,13861498,807297],[1056,14670037,526767],[948,15198384,695144],[1073,15895084,534210],[872,16431576,1062310],[794,17495162,947711],[955,18443797,605854],[786,19051068,1048840]],"size":20424072,"patch":360953,"sha":"ea17a4ba207520e60d37e86d690b36af13d18dce5b391f3ce3fe86f6cf1f3697"}}}};
  const query = new URL(location.href).searchParams;
  let requested = query.get('kitap');
  if (!requested && window.parent !== window) {
    try { requested = new URL(window.parent.location.href).searchParams.get('kitap'); }
    catch { /* A cross-origin frame must specify its own book. */ }
  }
  const bookId = requested === 'salur-kazan-yagma' ? requested : 'bogac-han';
  const info = books[bookId];
  const root = 'books/' + bookId + '/';
  const edition = lang => Object.prototype.hasOwnProperty.call(info.editions, lang)
    ? info.editions[lang] : null;

  async function getFile(path, length) {
    const response = await fetch(root + path);
    if (!response.ok) throw Error('Belgeye ulaşılamadı.');
    const blob = await response.blob();
    if (blob.size !== length) throw Error('Belge eksik.');
    return blob;
  }

  async function prepare(lang) {
    const spec = edition(lang);
    if (!spec) throw Error('Bu dil seçeneği bulunamadı.');
    const [base, patch] = await Promise.all([
      getFile('source.pdf?v=' + info.version, info.base),
      getFile(lang + '/pdf-metin.bin?v=' + spec.sha.slice(0, 12), spec.patch)
    ]);
    const slices = [];
    let pos = 0;
    for (const [keep, offset, length] of spec.parts) {
      slices.push(patch.slice(pos, pos + keep), base.slice(offset, offset + length));
      pos += keep;
    }
    slices.push(patch.slice(pos));
    const file = new Blob(slices, {type:'application/pdf'});
    if (file.size !== spec.size) throw Error('Eksik PDF verisi.');
    if (globalThis.crypto?.subtle) {
      const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', await file.arrayBuffer()));
      const sum = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
      if (sum !== spec.sha) throw Error('Belge doğrulanamadı.');
    }
    return URL.createObjectURL(file);
  }

  const status = document.getElementById('pdf-status');
  if (status) {
    const heading = bookId === 'salur-kazan-yagma'
      ? 'Salur Kazan’ın Evinin Yağmalanması Destanı' : 'Boğaç Han Destanı';
    document.title = heading + ' · PDF';
    document.querySelector('h1').textContent = heading;
    // A plain target=_blank link starts this tab synchronously, including on mobile.
    const params = new URL(location.href).searchParams;
    const lang = params.get('lang');
    const retry = document.getElementById('pdf-retry');
    const ready = document.getElementById('pdf-ready');
    retry.onclick = () => location.reload();
    prepare(lang).then(url => {
      status.textContent = 'Belge hazır.';
      ready.href = url;
      ready.hidden = false;
      if (params.has('indir')) {
        ready.download = bookId + '-' + lang + '.pdf';
        ready.textContent = 'PDF’yi indir';
        ready.click();
      } else {
        location.replace(url);
      }
    }).catch(() => {
      status.textContent = 'PDF açılamadı. Bağlantını kontrol edip yeniden dene.';
      retry.hidden = false;
    });
    return;
  }

  const download = document.getElementById('sourcePdf');
  const preview = document.getElementById('referenceStory');
  if (!download || !preview) return;
  // app.js and story.js are loaded dynamically. Update their translated links
  // when each becomes available, preserving right clicks and keyboard access.
  const observe = new MutationObserver(update);
  for (const link of [download, preview]) observe.observe(link, {attributeFilter:['href']});
  function update() {
    const lang = window.BOOK_CONFIG?.language;
    if (!edition(lang)) return;
    for (const link of [download, preview]) {
      if (link.pathname !== new URL(root + lang + '/source.pdf', location.href).pathname) continue;
      link.href = 'kitap-pdf.html?lang=' + lang + '&kitap=' + bookId + (link === download ? '&indir=1' : '');
      if (link === download) link.removeAttribute('download');
    }
    if (download.hasAttribute('href') && preview.hasAttribute('href')) observe.disconnect();
  }
  update();
  download.addEventListener('click', async event => {
    const lang = window.BOOK_CONFIG?.language;
    if (!edition(lang) || download.protocol === 'blob:' ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (download.getAttribute('aria-busy') === 'true') return;
    download.setAttribute('aria-busy', 'true');
    const label = download.textContent;
    download.textContent = 'PDF hazırlanıyor…';
    try {
      download.href = await prepare(lang);
      download.download = bookId + '-' + lang + '.pdf';
      // A second physical click also works if automatic downloads are disabled.
      download.click();
    } catch {
      window.toast?.('PDF indirilemedi. Bağlantını kontrol edip yeniden dene.');
    } finally {
      download.textContent = label;
      download.removeAttribute('aria-busy');
    }
  });
})();
