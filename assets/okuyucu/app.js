'use strict';
// Content is generated independently by scripts/import_pdf.py.
const book=window.BOOK_CONFIG,$=s=>document.querySelector(s),area=$('.reader-area'),shell=$('#book-shell');
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let flip=null,zoom=1,bookPan={x:0,y:0},pendingZoom=null,fitFrame=0,toastTimer,panStart=null,bookmark=0;
const storageKey='pdf-reader-'+book.id+'-'+book.revision;
try{bookmark=Number(localStorage.getItem(storageKey+'-bookmark'))||0}catch{}
function toast(text){$('#toast').textContent=text;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',3500)}
document.title=book.title+' · Kitap Okuyucu';$('#bookTitle').textContent=book.title;$('#sourcePdf').href=book.source||'#pdf-indir';$('#sourcePdf').download=book.id+'.pdf';
if (location.protocol==='file:' && book.source) {
  const sourceLink=$('#sourcePdf');
  sourceLink.removeAttribute('download');
  sourceLink.target='_blank';
  sourceLink.rel='noopener';
  sourceLink.textContent='PDF’yi aç';
}
$('#sourcePdf').onclick=async e=>{if(!book.sourceParts)return;e.preventDefault();const button=e.currentTarget;if(button.getAttribute('aria-busy')==='true')return;button.setAttribute('aria-busy','true');const label=button.textContent;try{const chunks=[];for(let i=0;i<book.sourceParts.length;i++){button.textContent='PDF hazırlanıyor '+(i+1)+'/'+book.sourceParts.length;const response=await fetch(book.sourceParts[i]);if(!response.ok)throw Error('PDF indirilemedi.');chunks.push(await response.arrayBuffer())}const url=URL.createObjectURL(new Blob(chunks,{type:'application/pdf'})),a=document.createElement('a');a.href=url;a.download=book.id+'.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch{toast('PDF indirilemedi. İnternet bağlantını kontrol edip yeniden dene.')}finally{button.textContent=label;button.removeAttribute('aria-busy')}};
const activities=(window.BOOK_ACTIVITIES?.[book.id]||[]).filter(a=>Number.isInteger(a.page)&&a.page>=0&&a.page<book.pages.length&&(a.view||/^https?:\/\//.test(a.url)));
const pageNumber = i => i + (book.pageOffset || 0);
const pageName=i=>/^\d+$/.test(book.pages[i].label)?'Sayfa '+book.pages[i].label:book.pages[i].label;
function activityFrame(a){
  const r=a.rect;
  const href=a.view?'#sayfa-'+a.page:a.url;
  const dialog=a.view?'storyDialog':'activityDialog';
  const style=`left:${r.x}%;top:${r.y}%;width:${r.w}%;height:${r.h}%`;
  return `<a class="activity-frame${a.view?' local-activity':''}" style="${style}" href="${escapeHTML(href)}" data-activity-id="${escapeHTML(a.id)}" aria-haspopup="dialog" aria-controls="${dialog}" aria-label="Sayfa etkinliği: ${escapeHTML(a.title)}"><span>${escapeHTML(a.label)}</span></a>`;
}
function openActivity(activity){
  closeMenu();
  if (activity.view) {
    document.dispatchEvent(new CustomEvent('bookactivity', {detail: activity.view}));
    return;
  }
  const dialog=$('#activityDialog'),frame=$('#activityGame');
  $('#activityTitle').textContent=activity.title;frame.title=activity.title;
  $('#activityLoading').hidden=false;frame.setAttribute('aria-busy','true');
  frame.onload=()=>{$('#activityLoading').hidden=true;frame.removeAttribute('aria-busy')};
  frame.src=activity.url;if(!dialog.open)dialog.showModal();
}
$('#activityDialog').addEventListener('close',()=>{const frame=$('#activityGame');frame.onload=null;frame.src='about:blank';frame.removeAttribute('aria-busy');$('#activityLoading').hidden=true});
function renderActivityStickers(){const stickers=activities.filter(a=>a.sticker);$('#activityStickers').innerHTML=stickers.map(a=>`<a class="activity-sticker" href="#sayfa-${a.page}" data-activity-page="${a.page}" aria-label="${pageNumber(a.page)}. sayfaya git"><strong>${pageNumber(a.page)}. sayfa</strong></a>`).join('');$('#activityStickers').querySelectorAll('[data-activity-page]').forEach(a=>a.onclick=e=>{e.preventDefault();closeMenu();jump(a.dataset.activityPage)});positionActivityStickers()}

function positionActivityStickers(){
  const holder=$('#activityStickers');if(!holder||!holder.firstElementChild||!flip)return;
  const bounds=shell.getBoundingClientRect(),viewport=area.getBoundingClientRect(),panel=holder.offsetParent.getBoundingClientRect(),tab=holder.firstElementChild;
  const edge=shell.classList.contains('is-back')?bounds.left+bounds.width/2:bounds.right;
  const x=Math.min(viewport.right-tab.offsetWidth-3,Math.max(viewport.left+3,edge-5));
  const y=Math.min(viewport.bottom-tab.offsetHeight-12,Math.max(viewport.top+12,bounds.top+bounds.height*.15));
  holder.style.left=Math.round(x-panel.left)+'px';holder.style.top=Math.round(y-panel.top)+'px';
}
// Localized editions share the artwork. Draw text in original PDF
// points so resizing or zooming preserves every word's hit area.
function printedText(page) {
  if (!page.typeset?.length) return '';
  const lines = page.typeset.map(([x, y, font, size, ink, tracking, scale], i) =>
    `<text transform="translate(${x} ${y}) scale(${scale} 1)" font-family="Bogac${font}" font-size="${size}" fill="${ink}" letter-spacing="${tracking}">${escapeHTML(page.textLines[i][5])}</text>`
  );
  return `<svg class="book-print" viewBox="${book.viewBox || '0 0 639 824.88'}" preserveAspectRatio="none" aria-hidden="true" focusable="false">${lines.join('')}</svg>`;
}
function pageHTML(page,index){const frames=activities.filter(a=>a.page===index&&a.rect).map(activityFrame).join('');const links=page.links.map(l=>{const style=`left:${l.x}%;top:${l.y}%;width:${l.w}%;height:${l.h}%`;return 'page' in l?`<button class="pdf-link" style="${style}" data-page="${l.page}" aria-label="${escapeHTML(l.label)}"></button>`:`<a class="pdf-link" style="${style}" href="${escapeHTML(l.url)}" target="_blank" rel="noopener" aria-label="${escapeHTML(l.label)}"></a>`}).join('');return `<article class="page pdf-page" data-index="${index}" data-density="${index===0||(index===book.pages.length-1&&index%2===1)?'hard':'soft'}" aria-label="${escapeHTML(pageName(index))}"><img class="pdf-image" loading="${index < 3 ? 'eager' : 'lazy'}" fetchpriority="${index === 0 ? 'high' : 'low'}" src="${index < 3 ? page.src : (page.preview || page.thumb)}" data-hires="${page.src}" data-thumb="${page.preview || page.thumb}" alt="${escapeHTML(page.alt || book.title+' · '+pageName(index))}" draggable="false">${printedText(page)}<div class="pdf-text-layer"></div>${links}${frames}</article>`}
const textMetrics=document.createElement('canvas').getContext('2d');
textMetrics.font='100px Arial';
const visibleTextLayers=new Set();

function renderSelectableText(first,last){
  for(const index of visibleTextLayers){
    if(index>=first&&index<=last)continue;
    $(`.pdf-page[data-index="${index}"] .pdf-text-layer`).replaceChildren();
    visibleTextLayers.delete(index);
  }
  for(let index=first;index<=last;index++){
    if(visibleTextLayers.has(index))continue;
    const layer=$(`.pdf-page[data-index="${index}"] .pdf-text-layer`);
    const fragment=document.createDocumentFragment();
    for(const [x,y,width,height,angle,content] of book.pages[index].textLines||[]){
      const line=document.createElement('div');
      const measured=textMetrics.measureText(content).width/100;
      if(!measured)continue;
      const scale=width*book.width/(height*book.height*measured);
      line.className='pdf-text-line';
      line.style.cssText=`left:${x}%;top:${y}%;font-size:${height}cqh;transform:rotate(${angle}deg) scaleX(${scale})`;
      line.append(content,document.createElement('br'));
      fragment.appendChild(line);
    }
    layer.appendChild(fragment);
    visibleTextLayers.add(index);
  }
}

// Only the bottom edge accepts a drag or swipe. Leave text and links to the reader.
for(const event of ['mousedown','touchstart']){
  $('#book').addEventListener(event,e=>{
    const point = e.changedTouches?.[0] || e;
    const bounds = e.currentTarget.getBoundingClientRect();
    if (point.clientY < bounds.bottom - bounds.height / 4 ||
        e.target.closest('.pdf-text-line, button, a')) e.stopPropagation();
  },{capture:true,passive:true});
}
// Reserve the first requests for the cover, the opening spread and narration.
function prepareImages(index) {
  document.querySelectorAll('.pdf-image').forEach(img => {
    const distance = Math.abs(Number(img.closest('.pdf-page').dataset.index) - index);
    if (distance <= (index === 0 ? 2 : 3)) {
      if (img.getAttribute('src') !== img.dataset.hires) img.src = img.dataset.hires;
      img.loading = 'eager';
    } else if (distance > 10 && img.getAttribute('src') !== img.dataset.thumb) {
      img.loading = 'lazy';
      img.src = img.dataset.thumb;
    }
  });
}
// Touch taps may synthesize a mousemove without a matching mouseout.
const previewCorners = matchMedia('(hover: hover) and (pointer: fine)').matches;
const singlePage = matchMedia('(max-width: 650px), (orientation: portrait), (max-width: 960px) and (max-height: 420px)');
function fitBook(update=true){const portrait=singlePage.matches,style=getComputedStyle(area),columns=portrait?1:2,width=Math.max(1,Math.min(1400,area.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight),(area.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom))*book.width/book.height*columns)*zoom);shell.style.width=width+'px';shell.style.setProperty('--book-pan-x',bookPan.x+'px');shell.style.setProperty('--book-pan-y',bookPan.y+'px');if(update&&flip){const settings=flip.getSettings();settings.minWidth=portrait?width:1;settings.usePortrait=portrait;settings.showPageCorners=previewCorners&&zoom===1;flip.update();updateUI()}return {width,portrait}}
const current=()=>flip?flip.getCurrentPageIndex():0;
// A corner preview is idle. PageFlip cancels it when an arrow starts a turn.
function canTurn(state = flip.getState()){return state === 'read' || state === 'fold_corner'}
function updateUI(state){if(!flip)return;const n=current(),landscape=flip.getOrientation()==='landscape',last=book.pages.length-1,end=Math.min(n+(landscape&&n>0?1:0),last);$('#readerStatus').textContent=n===0||n===last?pageName(n):`Sayfa ${pageNumber(n)}${end>n?'–'+pageNumber(end):''}`;$('#pageInput').min=pageNumber(0);$('#pageInput').value=pageNumber(n);$('#pageInput').max=pageNumber(last);$('#total').textContent='/ '+pageNumber(last);shell.classList.toggle('is-cover',n===0&&landscape);shell.classList.toggle('is-back',n===last&&landscape&&last%2===1);const busy=!canTurn(typeof state==='string'?state:undefined);['#firstPage','#prev'].forEach(s=>$(s).disabled=n===0||busy);['#lastPage','#next'].forEach(s=>$(s).disabled=n>=last||busy);const section=book.sections.reduce((best,s)=>s.page<=end&&s.page>=best.page?s:best,book.sections[0]);if (window.updateStoryControls) window.updateStoryControls(n);document.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-current',Number(b.dataset.section)===book.sections.indexOf(section)?'page':'false'));$('#bookmark').setAttribute('aria-pressed',String(n===bookmark));prepareImages(n);renderSelectableText(n,end);positionActivityStickers()}
function showPage(index){
  closePageThumbnails();
  prepareImages(index);
  flip.turnToPage(index);
  updateUI();
}
function jump(index){
  if(!flip)return;
  index=Math.max(0,Math.min(book.pages.length-1,Math.floor(Number(index)||0)));
  if(!window.readerNarration?.navigate(index))showPage(index);
}
const reduceTurnMotion=matchMedia('(prefers-reduced-motion: reduce)');
const pageTurnSound=new Audio('assets/page-turn.wav');
pageTurnSound.preload='auto';
pageTurnSound.volume=.5;

function playPageTurnSound(){
  pageTurnSound.currentTime=0;
  pageTurnSound.play().catch(()=>{});
}

function next(){closePageThumbnails();if(flip&&canTurn()&&current()<book.pages.length-1){prepareImages(current()+2);flip.flipNext('bottom')}}
function prev(){closePageThumbnails();if(flip&&canTurn()&&current()>0){prepareImages(current()-2);flip.flipPrev('bottom')}}
function mount(){$('#book').innerHTML=book.pages.map(pageHTML).join('');const geometry=fitBook(false);flip=new St.PageFlip($('#book'),{width:book.width,height:book.height,size:'stretch',minWidth:geometry.portrait?geometry.width:1,maxWidth:3000,minHeight:1,maxHeight:5000,showCover:true,startPage:0,usePortrait:geometry.portrait,autoSize:true,drawShadow:true,maxShadowOpacity:.6,flippingTime:reduceTurnMotion.matches?1:600,mobileScrollSupport:true,swipeDistance:35,clickEventForward:true,useMouseEvents:true,showPageCorners:previewCorners,bottomCornersOnly:true,disableFlipByClick:true});flip.on('flip',updateUI);flip.on('changeOrientation',updateUI);flip.on('changeState',e=>{if(e.data==='flipping')playPageTurnSound();updateUI(e.data);if(e.data==='read'&&pendingZoom){const r=pendingZoom;pendingZoom=null;requestAnimationFrame(()=>setZoom(r.value,r.anchor))}});flip.loadFromHTML($('#book').querySelectorAll('.page'));reduceTurnMotion.addEventListener('change',e=>{flip.getSettings().flippingTime=e.matches?1:600});$('#book').querySelectorAll('[data-activity-id]').forEach(a=>a.onclick=e=>{e.preventDefault();e.stopPropagation();const activity=activities.find(item=>item.id===a.dataset.activityId);if(activity)openActivity(activity)});$('#book').querySelectorAll('[data-page]').forEach(b=>b.onclick=e=>{e.stopPropagation();jump(b.dataset.page)});$('#book').querySelectorAll('.pdf-image').forEach(img=>img.onerror=()=>{if(img.dataset.failed)return;img.dataset.failed='true';toast('Bir sayfa görseli yüklenemedi. Sayfayı yenileyebilirsin.')});fitBook();updateUI()}
function applyPan(x,y){const columns=singlePage.matches?1:2,visibleWidth=shell.classList.contains('is-cover')||shell.classList.contains('is-back')?shell.offsetWidth/columns:shell.offsetWidth,maxX=Math.max(0,(visibleWidth-area.clientWidth)/2+40),maxY=Math.max(0,(shell.offsetWidth/columns*book.height/book.width-area.clientHeight)/2+40);bookPan={x:Math.max(-maxX,Math.min(maxX,x)),y:Math.max(-maxY,Math.min(maxY,y))};shell.style.setProperty('--book-pan-x',bookPan.x+'px');shell.style.setProperty('--book-pan-y',bookPan.y+'px');positionActivityStickers()}
function setZoom(value,anchor=null){if(!flip)return;if(flip.getState()!=='read'){pendingZoom={value,anchor};return}const before=shell.getBoundingClientRect(),previous=zoom;zoom=Math.max(1,Math.min(1.8,value));if(Math.abs(zoom-previous)<.0001)return;$('#zoomValue').textContent=Math.round(zoom*100)+'%';bookPan={x:0,y:0};area.classList.toggle('zoomed',zoom>1);fitBook();if(anchor&&zoom>1){const after=shell.getBoundingClientRect(),ratio=zoom/previous;applyPan(anchor.x-after.left-(anchor.x-before.left)*ratio,anchor.y-after.top-(anchor.y-before.top)*ratio)}}
function resetView(){bookPan={x:0,y:0};if(zoom===1)fitBook();else setZoom(1)}
function toc(){const q=$('#search').value.toLocaleLowerCase('tr');$('#tocList').innerHTML=book.sections.map((s,i)=>({s,i})).filter(({s})=>s.title.toLocaleLowerCase('tr').includes(q)).map(({s,i})=>`<button data-section="${i}"><small>${i+1}</small><img src="${book.pages[s.page].thumb}" alt="" loading="lazy"><span><em>${escapeHTML(pageName(s.page))}</em>${escapeHTML(s.title)}</span></button>`).join('')||'<p>Aramana uygun konu bulunamadı.</p>';$('#tocList').querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>{closeMenu();jump(book.sections[Number(b.dataset.section)].page)});updateUI()}
const menuDialog = $('#tocDialog');
const menuTabs = [...document.querySelectorAll('.reader-menu-tabs [role="tab"]')];
function syncMenuButton() {
  $('#frameMenu').setAttribute('aria-expanded', String(menuDialog.open));
  $('#frameMenu').setAttribute('aria-label', menuDialog.open ? 'Kitap menüsünü kapat' : 'Kitap menüsünü aç');
}
function closeMenu() {
  if (menuDialog.open) menuDialog.close();
  syncMenuButton();
}
function selectMenuTab(id, focus = false) {
  menuTabs.forEach(tab => {
    const selected = tab.id === id;
    tab.setAttribute('aria-selected', String(selected));
    tab.tabIndex = selected ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !selected;
  });
  if (id === 'contentsTab') toc();
  menuDialog.scrollTop = 0;
  if (focus) document.getElementById(id).focus({preventScroll: true});
}
function openMenu() {
  selectMenuTab('contentsTab');
  if (!menuDialog.open) menuDialog.show();
  syncMenuButton();
  menuDialog.focus({preventScroll: true});
}
menuTabs.forEach(tab => {
  tab.onclick = () => selectMenuTab(tab.id);
  tab.addEventListener('keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const tabs = menuTabs.filter(item => !item.hidden);
    let index = tabs.indexOf(tab);
    if (event.key === 'Home') index = 0;
    else if (event.key === 'End') index = tabs.length - 1;
    else index = (index + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length;
    selectMenuTab(tabs[index].id, true);
  });
});
menuDialog.addEventListener('close', syncMenuButton);
$('#frameMenu').onclick = () => {
  if (menuDialog.open) { closeMenu(); $('#frameMenu').focus({preventScroll: true}); }
  else openMenu();
};
$('#search').oninput = toc;
document.querySelectorAll('[data-close]').forEach(button => button.onclick = () => {
  const dialog = document.getElementById(button.dataset.close);
  dialog.close();
  if (dialog === menuDialog) { syncMenuButton(); $('#frameMenu').focus({preventScroll: true}); }
});
document.addEventListener('pointerdown', event => {
  if (menuDialog.open && !menuDialog.contains(event.target) && !$('#frameMenu').contains(event.target)) closeMenu();
});
$('#menuCover').onclick=()=>{closeMenu();jump(0)};
function closePageThumbnails(){
  $('#thumbnailPanel').hidden=true;
  $('.reader-frame').classList.remove('has-thumbnails');
  area.removeAttribute('inert');
  $('#thumbnailView').setAttribute('aria-pressed','false');
}
function openPageThumbnails(){
  closeMenu();
  $('#thumbList').innerHTML=book.pages.map((page,index)=>
    `<button class="thumb pdf-thumb ${index===current()?'active':''}" data-thumb="${index}" aria-label="${escapeHTML(pageName(index))}" aria-current="${index===current()?'page':'false'}">
      <img src="${page.thumb}" alt=""><small>${escapeHTML(pageName(index))}</small>
    </button>`).join('');
  $('#thumbList').querySelectorAll('[data-thumb]').forEach(button=>{
    button.onclick=()=>{
      closePageThumbnails();
      jump(button.dataset.thumb);
      $('#thumbnailView').focus({preventScroll:true});
    };
  });
  $('#thumbnailPanel').hidden=false;
  $('.reader-frame').classList.add('has-thumbnails');
  area.setAttribute('inert','');
  $('#thumbnailView').setAttribute('aria-pressed','true');
  const active=$('#thumbList .active');
  active.focus({preventScroll:true});
  active.scrollIntoView({block:'nearest'});
}
$('#menuPages').onclick=openPageThumbnails;
$('#thumbnailView').onclick=()=>{
  if($('#thumbnailPanel').hidden)openPageThumbnails();
  else closePageThumbnails();
};
$('#returnToBook').onclick=()=>{
  closePageThumbnails();
  $('#thumbnailView').focus({preventScroll:true});
};
$('#bookmark').onclick=()=>{bookmark=current();try{localStorage.setItem(storageKey+'-bookmark',bookmark);toast('Sayfa işaretlendi.')}catch{toast('Yer imi bu oturumda tutuluyor.')}updateUI()};$('#resume').onclick=()=>{closeMenu();jump(bookmark)};$('#helpBtn').onclick=()=>selectMenuTab('helpTop', true);
$('#firstPage').onclick=()=>jump(0);$('#lastPage').onclick=()=>jump(book.pages.length-1);$('#prev').onclick=prev;$('#next').onclick=next;$('#pageInput').onchange=e=>jump(e.target.value-pageNumber(0));$('#zoomIn').onclick=()=>setZoom(zoom+.2);$('#zoomOut').onclick=()=>setZoom(zoom-.2);$('#resetView').onclick=resetView;
// The compact reader shares the same zoom controls as the desktop toolbar.
const zoomMenu = $('#zoomMenu');
const zoomGroup = zoomMenu.parentElement;
const closeZoom = () => zoomMenu.setAttribute('aria-expanded', 'false');
zoomMenu.onclick = () => zoomMenu.setAttribute('aria-expanded', String(zoomMenu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('pointerdown', event => {
  if (!zoomGroup.contains(event.target)) closeZoom();
});
document.addEventListener('focusin', event => {
  if (!zoomGroup.contains(event.target)) closeZoom();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && zoomMenu.getAttribute('aria-expanded') === 'true') {
    event.preventDefault();
    event.stopImmediatePropagation();
    closeZoom();
    zoomMenu.focus();
  }
});
$('#pageInput').addEventListener('keydown', event => {
  if (event.key === 'Enter') event.target.blur();
});
document.querySelectorAll('.player-dock button[aria-label]').forEach(button => {
  button.title = button.getAttribute('aria-label');
});
const readerFrame = window.frameElement;
function updateFullButton() {
  const expanded = !!document.fullscreenElement || !!readerFrame?.classList.contains('okur-tam');
  $('#full').title = expanded ? 'Tam ekrandan çık' : 'Tam ekran';
  $('#full').setAttribute('aria-label', $('#full').title);
  $('#full').setAttribute('aria-pressed', String(expanded));
}
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (readerFrame?.classList.contains('okur-tam')) readerFrame.classList.remove('okur-tam');
    else await document.documentElement.requestFullscreen();
  } catch {
    if (readerFrame) readerFrame.classList.add('okur-tam');
    else toast('Tam ekran bu tarayıcıda kullanılamıyor.');
  }
  updateFullButton();
};
updateFullButton();
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!$('#thumbnailPanel').hidden){e.preventDefault();closePageThumbnails();$('#thumbnailView').focus({preventScroll:true});return}if(menuDialog.open){e.preventDefault();closeMenu();$('#frameMenu').focus({preventScroll:true});return}}if([...document.querySelectorAll('dialog')].some(d=>d.open)||/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;if(e.key==='ArrowRight'){e.preventDefault();next()}if(e.key==='ArrowLeft'){e.preventDefault();prev()}});
let wheelFrame=0,wheelTarget=null,wheelAnchor=null;
area.addEventListener('wheel',e=>{if(e.ctrlKey||!e.target.closest('#book')||[...document.querySelectorAll('dialog')].some(d=>d.open)||!e.deltaY)return;e.preventDefault();const delta=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?area.clientHeight:1);wheelTarget=Math.max(1,Math.min(1.8,(wheelTarget??pendingZoom?.value??zoom)*Math.exp(-Math.max(-120,Math.min(120,delta))*.0015)));wheelAnchor={x:e.clientX,y:e.clientY};if(!wheelFrame)wheelFrame=requestAnimationFrame(()=>{const value=wheelTarget,anchor=wheelAnchor;wheelFrame=0;wheelTarget=null;setZoom(value,anchor)})},{passive:false});
area.addEventListener('pointerdown',e=>{if(zoom<=1||e.button!==0||e.target.closest('button,a,input,.pdf-text-line'))return;const bounds=shell.getBoundingClientRect();if(e.clientX-bounds.left<48||bounds.right-e.clientX<48)return;const page=e.target.closest('.page');if(page){const rect=page.getBoundingClientRect(),edge=Math.min(48,rect.width*.15);if(e.clientX-rect.left<edge||rect.right-e.clientX<edge)return}e.preventDefault();e.stopPropagation();panStart={x:e.clientX,y:e.clientY,panX:bookPan.x,panY:bookPan.y};area.setPointerCapture(e.pointerId);area.classList.add('panning')},true);
area.addEventListener('pointermove',e=>{if(panStart){e.preventDefault();applyPan(panStart.panX+e.clientX-panStart.x,panStart.panY+e.clientY-panStart.y)}});for(const event of ['pointerup','pointercancel'])area.addEventListener(event,()=>{panStart=null;area.classList.remove('panning')});
function scheduleFit(){cancelAnimationFrame(fitFrame);fitFrame=requestAnimationFrame(()=>{bookPan={x:0,y:0};fitBook()})}window.addEventListener('resize',scheduleFit);document.addEventListener('fullscreenchange',()=>{
  updateFullButton();
  scheduleFit();
});if(window.visualViewport)visualViewport.addEventListener('resize',scheduleFit);
mount();renderActivityStickers();
