(() => {
  'use strict';
  const root = document.querySelector('.vm');
  const find = selector => root.querySelector(selector);
  const box = find('.vm-cinema');
  const library = find('.vm-library');
  const filters = find('.vm-filters');
  const groups = [...library.querySelectorAll('.vm-shelf')];
  const cards = [...library.querySelectorAll('[data-video]')];
  const first = find('.vm-first');

  const hero = find('.vm-hero');
  const preview = find('.vm-preview');
  function setupSlider() {
    const slides = [...hero.querySelectorAll('[data-series]')];
    const dots = find('.vm-dots');
    const series = slides.map((slide, index) => {
      const id = slide.dataset.series;
      const shelf = groups.find(group => group.id === id);
      const title = slide.querySelector('h1,h2').textContent;
      const cover = hero.querySelector('[data-cover="' + id + '"]');
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.title = title;
      dot.setAttribute('aria-label',(index + 1) + '. seri, ' + title);
      dot.addEventListener('click', () => select(index));
      dots.append(dot);
      return {id, slide, shelf, title, cover, dot};
    });
    let active = 0;

    function select(index, all = false, announce = true) {
      const direction = index < active ? -1 : 1;
      active = (index + series.length) % series.length;
      const current = series[active];
      const startCard = current.shelf.querySelector('[data-video]');
      hero.style.setProperty('--vm-shift', direction * 18 + 'px');
      hero.classList.toggle('is-moving', announce);
      library.classList.toggle('is-filtered', !all);
      series.forEach(({slide, shelf, cover, dot},i) => {
        const selected = i === active;
        slide.setAttribute('aria-hidden', String(!selected));
        cover.hidden = !selected;
        dot.setAttribute('aria-pressed', String(selected));
        shelf.hidden = !all && !selected;
      });
      first.href = preview.href = startCard.href;
      first.querySelector('span').textContent = current.slide.dataset.action;
      preview.setAttribute('aria-label',current.title + ', ' + current.slide.dataset.action.toLocaleLowerCase('tr'));
      for (const button of filters.querySelectorAll('button')) {
        button.setAttribute('aria-pressed', String(button.dataset.filter === (all ? 'all' : current.id)));
      }
      if (announce) {
        const total = all ? cards.length : current.shelf.querySelectorAll('[data-video]').length;
        find('#vm-results').textContent = (all ? 'Tümü' : current.title) + ', ' + total + ' video gösteriliyor.';
      }
    }

    filters.addEventListener('click', event => {
      const button = event.target.closest('[data-filter]');
      if (!button) return;
      const id = button.dataset.filter;
      if (id === 'all') select(0, true);
      else select(series.findIndex(entry => entry.id === id));
    });
    find('.vm-prev').addEventListener('click', () => select(active-1));
    find('.vm-next').addEventListener('click', () => select(active+1));
    hero.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
      event.preventDefault();
      select(active + (event.key === 'ArrowRight' ? 1 : -1));
      if (dots.contains(event.target)) series[active].dot.focus({preventScroll:true});
    });

    // Keep vertical page scrolling native and suppress a click at the end of a swipe.
    let drag, swiped = false;
    hero.addEventListener('pointerdown', event => {
      swiped = false;
      drag = event.isPrimary && event.button === 0 && !event.target.closest('.vm-nav,.vm-first')
        ? {id:event.pointerId, x:event.clientX, y:event.clientY} : null;
    });
    hero.addEventListener('pointercancel', () => { drag = null; });
    hero.addEventListener('pointerup', event => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      drag = null;
      if (Math.abs(dx) < 42 || Math.abs(dx) < Math.abs(dy)*1.4) return;
      swiped = true;
      select(active + (dx < 0 ? 1 : -1));
    });
    hero.addEventListener('click', event => {
      if (swiped && event.detail) {
        event.preventDefault();
        event.stopPropagation();
        swiped = false;
      }
    },true);

    function followLink() {
      const target = document.getElementById(location.hash.slice(1));
      const index = series.findIndex(entry => entry.shelf.contains(target));
      if (index < 0) return;
      select(index, false, false);
      target.scrollIntoView();
    }
    select(0, true, false);
    filters.hidden = false;
    find('.vm-nav').hidden = false;
    followLink();
    window.addEventListener('hashchange', followLink);
    return () => series[active].shelf;
  }

  const currentShelf = filters ? setupSlider() : () => groups[0];
  if (!box?.showModal) return;

  const media = find('.vm-media');
  const end = find('.vm-end');
  const stops = find('.vm-stops');
  const auto = find('#vm-next');
  const go = find('.vm-go');
  const tally = find('.vm-tally');
  const items = cards.map(card => {
    const film = !card.classList.contains('vm-lesson');
    const title = card.querySelector('strong').textContent;
    const sub = card.querySelector('small').textContent;
    const letter = card.querySelector('.vm-char')?.textContent;
    const button = document.createElement('button');
    button.type = 'button';
    button.title = letter ? letter + ' · ' + title : title;
    button.setAttribute('aria-label', button.title);
    if (letter) {
      button.classList.add(...Array.from(card.classList).filter(name=>!['vm-lesson','vm-card'].includes(name)));
      button.textContent = letter;
    } else {
      const image = card.querySelector('img').cloneNode();
      image.alt = '';
      image.loading = 'lazy';
      button.append(image);
    }
    button.addEventListener('click', () => show(queue.indexOf(entry)));
    stops.append(button);
    const entry = {card, button, film, title, sub, letter, id:card.dataset.video};
    card.setAttribute('aria-haspopup','dialog');
    card.addEventListener('click', event => {
      if (event.metaKey || event.shiftKey || event.altKey || event.ctrlKey || event.button) return;
      event.preventDefault();
      start(entry,entry.card.closest('.vm-shelf'));
    });
    return entry;
  });

  let queue = items;
  let current = -1;
  function start(entry,shelf) {
    queue = items.filter(item => shelf.contains(item.card));
    items.forEach(item => { item.button.hidden = !queue.includes(item); });
    show(queue.indexOf(entry));
  }
  for (const link of [first, preview]) {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.shiftKey || event.altKey || event.ctrlKey || event.button) return;
      event.preventDefault();
      const shelf = currentShelf();
      start(items.find(item => shelf.contains(item.card)), shelf);
    });
  }
  let pendingNext = 0;
  let flight;
  let trackChanges;
  let release;
  const key = 'ota-video-mektuplari-1';
  const seen = new Set();
  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      return {watched:Array.isArray(saved?.watched) ? saved.watched : [], auto:saved?.auto !== false};
    } catch { return {watched:[], auto:true}; }
  }
  function refreshProgress() {
    const saved = readProgress();
    seen.clear();
    items.forEach(({id}) => { if (saved.watched.includes(id)) seen.add(id); });
    auto.checked = saved.auto;
    markSeen();
  }
  function remember() {
    // A series page only displays a subset of the full catalogue.
    const watched = [...new Set([...readProgress().watched, ...seen])];
    try { localStorage.setItem(key, JSON.stringify({watched, auto:auto.checked})); } catch {}
  }
  function markSeen() {
    items.forEach(({card, button, id}) => {
      card.classList.toggle('vm-seen',seen.has(id));
      button.classList.toggle('vm-seen',seen.has(id));
      button.setAttribute('aria-label', button.title + (seen.has(id) ? ', izlendi' : ''));
    });
    tally.hidden = !seen.size;
    tally.textContent = seen.size === items.length
      ? 'Tüm videoları izledin!'
      : items.length + ' videodan ' + seen.size + ' tanesini izledin.';
  }
  refreshProgress();
  window.addEventListener('storage', e => {
    if (e.key === key) { refreshProgress(); schedule(); }
  });
  window.addEventListener('pageshow', e => { if (e.persisted) refreshProgress(); });

  // Fly from the postcard on entry, then between the actual stops in the player.
  function fly(from,to) {
    flight?.remove();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return;
    const plane = flight = find('.vm-letter').cloneNode(true);
    plane.setAttribute('aria-hidden','true');
    plane.setAttribute('class','vm-flying');
    box.append(plane);
    const dest = to.getBoundingClientRect();
    const dx = dest.x + dest.width/2 - from.x - from.width/2;
    const dy = dest.y + dest.height/2 - from.y - from.height/2;
    const distance = Math.hypot(dx,dy);
    const curve = Math.min(165,Math.max(66,distance * .42));
    plane.style.left = (from.x + from.width/2 - plane.clientWidth/2) + 'px';
    plane.style.top = (from.y + from.height/2 - plane.clientHeight/2) + 'px';
    const frames = Array.from({length:35}, (_,i) => {
      const p=i/34, arc = Math.sin(p*Math.PI);
      const x=p*dx + arc * Math.min(120,Math.abs(dy)*.34);
      const y=p*dy - arc * curve;
      const turn=(dx>0?1:-1)*(p*51-28);
      return {transform:'translate('+x+'px,'+y+'px) rotate('+turn+'deg) scale('+(.48+arc*.68)+')',
              opacity:Math.min(1,p*9,(1-p)*6)};
    });
    plane.animate(frames,{duration:850,easing:'cubic-bezier(.23,.57,.44,1)'}).onfinish = () => plane.remove();
  }

  function schedule() {
    clearTimeout(pendingNext);
    end.classList.remove('vm-counting');
    if (end.hidden || !auto.checked || !box.open || document.hidden || current >= queue.length-1) return;
    end.classList.add('vm-counting');
    pendingNext = setTimeout(() => show(current+1), 5000);
  }
  auto.addEventListener('change', () => { remember(); schedule(); });
  document.addEventListener('visibilitychange',schedule);

  function finish(entry) {
    if (!box.open || queue[current] !== entry || !end.hidden) return;
    seen.add(entry.id);
    remember();
    markSeen();
    if (document.fullscreenElement) document.exitFullscreen?.().catch(()=>{});
    const next = queue[current+1];
    end.querySelector('small').textContent = next ? 'Sıradaki video' : 'İzleme tamamlandı';
    end.querySelector('h3').textContent = next
        ? (next.letter ? next.letter+' · ' : '') + next.title
        : (seen.size===items.length ? 'Tüm videoları izledin!' : 'Tebrikler!');
    go.textContent = next ? 'Sıradakini izle' : 'Videolara dön';
    end.hidden = false;
    media.inert = true;
    if (box.contains(document.activeElement) && media.contains(document.activeElement)) go.focus({preventScroll:true});
    schedule();
  }

  function empty() {
    clearTimeout(pendingNext);
    trackChanges?.disconnect();
    trackChanges = null;
    const player = media.querySelector('video');
    if (player) {
      player.pause();
      player.removeAttribute('src');
      player.load();
    }
    media.replaceChildren(); // Discard the lesson's audio context along with its iframe.
    release?.();
    release = null;
    media.inert = false;
    box.classList.remove('vm-activity');
    end.hidden = true;
    end.classList.remove('vm-counting');
  }

  function failed(entry) {
    const text = document.createElement('p');
    const link = document.createElement('a');
    link.href = entry.card.href;
    link.textContent = 'Videoyu doğrudan aç';
    text.append('Video yüklenemedi. ',link);
    media.replaceChildren(text);
  }

  function openFilm(entry) {
    const video = document.createElement('video');
    video.poster = entry.card.querySelector('img').src;
    video.controls = video.playsInline = true;
    video.setAttribute('aria-label',entry.title);
    video.src = entry.card.href;
    let track;
    if (entry.card.dataset.track) {
      track = document.createElement('track');
      track.kind = 'captions';
      track.srclang = 'tr';
      track.label = 'Türkçe';
      track.src = entry.card.dataset.track;
      video.append(track);
    }
    media.append(video);
    video.addEventListener('ended',()=>finish(entry));
    video.addEventListener('error',()=>{ if(video.isConnected) failed(entry); });
    // Some static hosts serve a single 200 response instead of supporting ranges.
    // Only in that case, use a seekable copy of the same video and preserve captions.
    const canSeekToEnd=()=>video.seekable.length && video.seekable.end(video.seekable.length-1)>=video.duration-.1;
    video.addEventListener('loadedmetadata',async()=>{
      if (!video.isConnected || location.protocol === 'file:' || canSeekToEnd()) return;
      try {
        const copy = new AbortController();
        release = () => copy.abort();
        const response = await fetch(video.src,{cache:'force-cache',signal:copy.signal});
        if (response.status!==200 || !response.headers.get('content-type')?.startsWith('video/mp4')) return;
        const blob=await response.blob();
        if (!video.isConnected || !blob.size || video.ended || canSeekToEnd()) return;
        const playing=!video.paused;
        const pos=video.currentTime, speed=video.playbackRate, captions=track?.track.mode;
        const url=URL.createObjectURL(blob);
        release=()=>URL.revokeObjectURL(url);
        video.src=url;
        video.currentTime=pos;
        video.addEventListener('loadedmetadata',()=>{video.playbackRate=speed; if (track) track.track.mode=captions;},{once:true});
        if (playing) video.play().catch(()=>{});
      } catch { /* Leave the original stream playing if the copy is unavailable. */ }
    },{once:true});
    video.play().catch(()=>{ /* Native controls remain available when autoplay is disabled. */ });
  }

  function openLesson(entry) {
    const frame=document.createElement('iframe');
    frame.title=entry.letter+' · '+entry.title+' · '+entry.sub;
    frame.allow='autoplay; fullscreen';
    frame.allowFullscreen=true;
    frame.onload=()=>{
      if (!frame.isConnected) return;
      const doc=frame.contentDocument;
      if (!doc) return; // A file: embed may only expose its own controls.
      const stage=doc.getElementById('stage');
      const video=doc.getElementById('video');
      if (!video || !stage) return failed(entry);
      const resize=()=>box.classList.toggle('vm-activity',['entering','scene'].includes(stage.dataset.mode));
      trackChanges=new MutationObserver(resize);
      trackChanges.observe(stage,{attributes:true,attributeFilter:['data-mode']});
      // Wait for the subtitled replay, not the initial pause for exercises.
      video.addEventListener('ended',()=>{
        if (doc.getElementById('marker').classList.contains('done')) finish(entry);
      });
      doc.addEventListener('keydown', event=>{
        if (event.key==='Escape' && !doc.fullscreenElement && !document.fullscreenElement) box.close();
      });
      doc.getElementById('centerPlay').click();
    };
    frame.src=entry.card.href;
    media.append(frame);
  }

  function show(index) {
    const entry=queue[index];
    if (!entry) return;
    const origin = box.open ? queue[current].button : hero.contains(document.activeElement) ? first : entry.card;
    const from=origin.getBoundingClientRect();
    empty();
    current=index;
    find('#vm-title').textContent=entry.letter ? entry.letter+' · '+entry.title : entry.title;
    find('#vm-meta').textContent=(index+1)+' / '+queue.length+' · '+entry.sub;
    queue.forEach(({button},i)=>{
      if(i===index) button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    if (!box.open) box.showModal();
    box.scrollTop=0;
    const target = entry.button.getBoundingClientRect();
    const row = stops.getBoundingClientRect();
    if (target.left < row.left || target.right > row.right) {
      stops.scrollLeft += target.left - row.left - (row.width - target.width) / 2;
    }
    if (entry.film) openFilm(entry);
    else openLesson(entry);
    if (origin!==entry.button && from.width > 0) fly(from,entry.button);
  }

  box.addEventListener('click',event=>{
    if(event.target!==box) return;
    const area=box.getBoundingClientRect();
    if(event.clientX < area.left || event.clientX > area.right ||
       event.clientY < area.top || event.clientY > area.bottom) box.close();
  });
  find('.vm-close').onclick=()=>box.close();
  find('.vm-replay').onclick=()=>show(current);
  go.onclick=()=>current<queue.length-1 ? show(current+1) : box.close();
  // Dispose the lesson before the next paint, including native Escape and backdrop closes.
  new MutationObserver(()=>{
    if (box.open) return;
    empty();
    flight?.remove();
    current=-1;
  }).observe(box,{attributes:true,attributeFilter:['open']});
  window.addEventListener('pagehide',()=>{ if(box.open) box.close(); });
})();

