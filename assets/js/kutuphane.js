(() => {
  'use strict';
  const root = document.querySelector('.kutuphane');
  if (!root) return;
  const notice = root.querySelector('#raf-durum');

  // Küçük resim hemen görünür. Daha büyük ekranlarda okuyucunun özgün
  // çizimlerini ve aynı baskı ölçülerindeki yazı katmanını birlikte göster.
  function printPage(page, viewBox) {
    const make = tag => document.createElementNS('http://www.w3.org/2000/svg',tag);
    const svg = make('svg');
    svg.setAttribute('class','dk-baski');
    svg.setAttribute('viewBox',viewBox || '0 0 639 824.88');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    (page.typeset || []).forEach(([x,y,font,size,color,spacing,scale],i)=>{
      const line = make('text');
      line.setAttribute('transform','translate('+x+' '+y+') scale('+scale+' 1)');
      line.setAttribute('font-family','Bogac'+font);
      line.setAttribute('font-size',size);
      line.setAttribute('letter-spacing',spacing);
      line.setAttribute('fill',color);
      line.textContent = page.textLines[i][5];
      svg.append(line);
    });
    return svg;
  }
  function preview(book) {
    const slug = book.dataset.kitap;
    const name = book.querySelector('h2').textContent;
    const spread = book.querySelector('.dk-acik');
    const leaves = [...spread.querySelectorAll('.dk-yaprak')];
    const before = book.querySelector('.dk-once');
    const after = book.querySelector('.dk-sonra');
    const last = Number(book.dataset.son);
    let first = Number(new URL(spread.href).searchParams.get('sayfa'));
    let press, data;
    const highRes = matchMedia('(min-width: 700px), (min-resolution: 1.4dppx)');
    function enhance() {
      if (!data || !highRes.matches) return;
      const start = first;
      const images = leaves.map((_,i)=>{
        const img = new Image();
        img.alt = '';
        img.src = '../assets/okuyucu/'+data.pages[start+i].src;
        return img;
      });
      Promise.all(images.map(img=>img.decode())).then(()=>{
        if (first !== start) return;
        leaves.forEach((leaf,i)=>leaf.replaceChildren(images[i], printPage(data.pages[start+i],data.viewBox)));
      }).catch(()=>{}); // Bağlantı zayıfsa basılı küçük sayfaları koru.
    }
    if ('DecompressionStream' in window && highRes.matches && !navigator.connection?.saveData) {
      fetch('../assets/okuyucu/books/'+slug+'/book.bin?v=90')
        .then(res=>new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).json())
        .then(({config})=>{data=config; enhance()}).catch(()=>{});
    }
    function turn(step) {
      first += 2*step;
      if (first > last) first = 1;
      if (first < 1) first = last;
      spread.href = slug+'.html?lang=tr&sayfa='+first;
      spread.setAttribute('aria-label',name+' kitabını '+first+'. sayfadan oku');
      leaves.forEach((leaf,i)=>{
        const img = new Image();
        img.alt = '';
        img.src = '../assets/okuyucu/books/'+slug+'/page-'+String(first+i).padStart(4,'0')+'-thumb.webp';
        leaf.replaceChildren(img);
      });
      enhance();
      spread.style.setProperty('--yon',step*4+'px');
      spread.classList.remove('dk-cevir');
      requestAnimationFrame(()=>spread.classList.add('dk-cevir'));
      book.querySelector('[role=status]').textContent = name+', '+first+' ve '+(first+1)+'. sayfalar';
    }
    before.hidden = after.hidden = false;
    before.onclick = ()=>turn(-1);
    after.onclick = ()=>turn(1);
    book.querySelector('.dk-kitap').addEventListener('keydown',e=>{
      if (e.altKey || e.ctrlKey || e.metaKey || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
      e.preventDefault();
      turn(e.key === 'ArrowRight' ? 1 : -1);
    });
    let swiped = false;
    spread.addEventListener('pointerdown',e=>{
      swiped = false;
      if (!e.isPrimary || e.button !== 0) return;
      press = {x:e.clientX,y:e.clientY,id:e.pointerId};
      spread.setPointerCapture(e.pointerId);
    });
    spread.addEventListener('pointercancel',()=>{press=null});
    spread.addEventListener('pointerup',e=>{
      if (e.pointerId !== press?.id) return;
      const x=e.clientX-press.x, y=e.clientY-press.y;
      press=null;
      if (Math.abs(x)>34 && Math.abs(x)>1.5*Math.abs(y)) {
        swiped=true;
        turn(x<0 ? 1 : -1);
      }
    });
    spread.addEventListener('click',e=>{
      if (swiped && e.detail) e.preventDefault();
      swiped=false;
    });
    spread.addEventListener('dragstart',e=>e.preventDefault());
  }
  root.querySelectorAll('.dk-cilt').forEach(preview);

  const cards = [...root.querySelectorAll('[data-hikaye]')];
  const storageKey = 'ota.kutuphane.ayraclar';
  const ids = new Set(cards.map(c=>c.dataset.hikaye));
  const bar = root.querySelector('#ayraclar');
  const all = bar.querySelector('[data-grup=hepsi]');
  const saved = bar.querySelector('#raf-kayit');
  const empty = root.querySelector('.dk-bos');
  const shelf = root.querySelector('#raf-liste');
  let filtered = location.hash === '#ayraclar';
  function readMarks() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || '[]');
      return new Set(data.filter(key=>ids.has(key)));
    } catch { return new Set(); }
  }
  let marks = readMarks();
  function display() {
    all.setAttribute('aria-pressed',String(!filtered));
    saved.setAttribute('aria-pressed',String(filtered));
    saved.querySelector('b').textContent=marks.size;
    all.querySelector('b').textContent=cards.length;
    empty.hidden = !filtered || marks.size > 0;
    shelf.hidden = !empty.hidden;
    cards.forEach(card=>{
      const active=marks.has(card.dataset.hikaye);
      const btn=card.querySelector('.raf-ayrac');
      btn.hidden=false;
      btn.setAttribute('aria-pressed',String(active));
      btn.setAttribute('aria-label',card.querySelector('h3').textContent+(active?' kaydını kaldır':' hikâyesini kaydet'));
      btn.title=active?'Kaydı kaldır':'Kaydet';
      card.hidden=filtered && !active;
    });
  }
  function filter(on) {
    filtered=on;
    display();
    if (location.hash==='#ayraclar' && !on) history.replaceState(null,'','#raf-baslik');
    notice.textContent=(filtered?marks.size:cards.length)+' hikâye gösteriliyor.';
  }
  all.onclick=()=>filter(false);
  saved.onclick=()=>filter(true);
  shelf.addEventListener('click',e=>{
    const button=e.target.closest('.raf-ayrac');
    if (!button) return;
    const key=button.closest('[data-hikaye]').dataset.hikaye;
    const add=!marks.has(key);
    const idx=cards.filter(c=>!c.hidden).findIndex(c=>c.dataset.hikaye===key);
    if(add) marks.add(key); else marks.delete(key);
    try {
      localStorage.setItem(storageKey,JSON.stringify([...marks]));
      notice.textContent=add?'Hikâye kaydedildi.':'Hikâye kayıtlardan çıkarıldı.';
    } catch {notice.textContent='Değişiklik yalnızca bu sayfada geçerli.'}
    display();
    if (filtered && !add) {
      const left=cards.filter(c=>!c.hidden);
      const next=left[Math.min(idx,left.length-1)];
      (next?.querySelector('.raf-ayrac') || all).focus({preventScroll:true});
    }
  });
  window.addEventListener('storage',e=>{
    if(e.key===storageKey || !e.key){marks=readMarks(); display()}
  });
  window.addEventListener('pageshow',e=>{if(e.persisted){marks=readMarks();display()}});
  window.addEventListener('hashchange',()=>{
    if(['#raf-baslik','#dede-korkut','#destanlar','#ayraclar'].includes(location.hash)) filter(location.hash==='#ayraclar');
  });
  bar.hidden=false;
  display();
})();
