// Shared by every timed, illustrated edition. The printed PDF and the
// narration timeline stay intact; only the reader's presentation changes.
(() => {
  'use strict';
  const letters = {
    'ə': ['e-acik', 'Açık e', 'Ağzını e derken olduğundan biraz daha aç.'],
    'ä': ['e-acik', 'Açık e', 'Kazakçada Ä ile gösterilen bu sesin ortak alfabedeki diğer yazımı Ə.'],
    'q': ['q', 'Kalın k', 'K sesine benzer. Dilin biraz daha gerisinden çıkar.'],
    'x': ['x', 'Hırıltılı h', 'H sesine benzer. Boğazdan hafif bir sürtünmeyle çıkar.'],
    'ñ': ['n-geniz', 'Geniz n’si', 'Dilin arkasını damağına yaklaştır. Ses genzinden gelir.'],
    'ū': ['u-kisa', 'Kısa u', 'U sesine göre daha kısa ve kapalı söylenir.']
  };
  const guides = {
    tr: {
      name:'Türkiye Türkçesi', forms:'əxqñū', example:'günəş', meaning:'güneş',
      steps:[
        ['Beş yeni harf', 'Türkiye Türkçesindeki 29 harfe beş harf daha eklenince Ortak Türk Alfabesi oluşur. Bu harfleri görmek için kitabı başka bir dilde açabilirsin.'],
        ['Koyu turkuaz kelimeler', 'Örneğin Azerbaycan Türkçesinde “güneş” böyle yazılır. Kalın harfe dikkat et. Bir kelimeye dokununca hikâye oradan başlar.'],
        ['Heceleri keşfet', 'Kelimenin üzerine gel veya dokun. “Harfi tanı” harf sayfasını açar. “Detaylı incele” ile kelimeyi dinleyip Türkçesini öğrenirsin. Kutuyu kapatınca hikâye devam eder.']
      ], nav:['Geri','İleri','Anladım','Kapat']
    },
    az: {
      name:'Azərbaycan türkcəsi', forms:'əqx', example:'günəş', meaning:'güneş',
      steps:[
        ['Üç fərqli hərf', 'Bu dastanda Ə, Q və X hərflərinə rast gələcəksən. Bu hərflər Türkiyə türkcəsinin əlifbasında yoxdur.'],
        ['Sözü seç', 'Tünd firuzəyi fonda fərqli hərflər qalın yazılıb. Sözə toxunsan, dastanı həmin yerdən dinləyəcəksən.'],
        ['Hecələri kəşf et', 'Sözün üzərinə gəl və ya ona toxun. “Harfi tanı” hərfin səhifəsini açır. “Detaylı incele” ilə sözü dinlə və Türkiyə türkcəsində mənasını öyrən. Pəncərəni bağlayanda dastan davam edəcək.']
      ], nav:['Geri','İrəli','Başlayaq','Bağla']
    },
    kk: {
      "name": "Qazaq tili",
      "forms": "äqñū",
      "example": "qonaq",
      "meaning": "konuk",
      "steps": [
        ["Tört erekşe ärip", "Būl jırda Ä, Q, Ñ, Ū äripteri kezdesedi. Türik älipbiinde būl äripter joq. Ortaq türki älipbiinde ä dıbısı Ə ärpimen tañbalanadı."],
        ["Sözdi tañda", "Qoyu kökşil jasıl tüspen belgilengen sözderde osı äripter qalıñ qarippen jazılğan. Sözdi bassañ, jırdı sol jerden bastap tıñdaysıñ."],
        ["Sözdiñ buındarın kör", "Meñzerdi sözdiñ üstine apar nemese sözdi bas. “Harfi tanı” tüymesin bassañ, ärip turalı bet aşıladı. “Detaylı incele” arqılı sözdi tıñdap, türikşe mağınasın bile alasıñ. Terezeni japsañ, jır jalğasadı."]
      ],
      "nav": ["Artqa", "Kelesi", "Bastayıq", "Jabu"]
    },
    ky: {
      "name": "Kırgız tili",
      "forms": "ñ",
      "example": "miñ",
      "meaning": "bin",
      "steps": [
        ["Ñ tamgası", "Bul dastanda Ñ tamgası murun arkıluu aytılgan «ñ» tıbışın bildiret. Türk tilinin alfavitinde bul tamga jok."],
        ["Sözdü tanda", "Koçkul kök-jaşıl fondogu sözdördö Ñ tamgası kalıñ jazılgan. Sözdü bassañ, dastan oşol jerden ulanat."],
        ["Muundardı taanı", "Körsötküçtü sözdün üstünö alıp kel je sözdü bas. “Harfi tanı” tamga jönündögü betti açat. “Detaylı incele” arkıluu sözdü ugup, anın türkçö maanisin bil. Terezeni japsañ, dastan ulanat."]
      ],
      "nav": ["Artka", "Kiyinki", "Baştaylı", "Jabuu"]
    },
    uz: {
      "name": "Özbek tili",
      "forms": "qx",
      "example": "qora",
      "meaning": "kara",
      "steps": [
        ["İkki farqli harf", "Bu dostonda Q va X harflari çuqur til orqa undoşlarini ifodalaydi. Turkiya turk tilining alifbosida bu harflar yöq."],
        ["Sözni tanla", "Töq firuza rang bilan ajratilgan sözlarda Q va X harflari qalin yozilgan. Sözni bossang, doston öşa joydan davom etadi."],
        ["Böğinlarni örgan", "Körsatkiçni söz ustiga olib kel yoki sözni bos. “Harfi tanı” tugmasi harf haqidagi sahifani oçadi. “Detaylı incele” orqali sözni tinglab, uning turkça maʼnosini bilib ol. Oynani yopsang, doston davom etadi."]
      ],
      "nav": ["Orqaga", "Keyingi", "Boşlaymiz", "Yopiş"]
    }
  };
  const icons = {
    settings:'<path d="m9 3 1-1h4l1 3 2 1 3-.5 2 3.5-2 2v2l2 2-2 3.5-3-.5-2 1-1 3h-4l-1-3-2-1-3 .5L2 15l2-2v-2L2 9l2-3.5L7 6l2-1Z"/><circle cx="12" cy="12" r="3.3"/>',
    close:'<path d="m6 6 12 12M6 18 18 6"/>',
    book:'<path d="M12 6c-2-2-6-2.6-10-2v15c4-.7 8 0 10 2 2-2 6-2.7 10-2V4c-4-.6-8 0-10 2Zm0 0v15"/>',
    search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="M16 16l5 5M7.5 10.5h6m-3-3v6"/>',
    audio:'<path d="M3 9h4l5-4v14l-5-4H3zm13-1c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
    help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.65 2.65 0 1 1 4.15 2.4c-1 .65-1.55 1.05-1.55 2.1m0 3.25v.05"/>',
    hand:'<path d="M8 13V5a1.7 1.7 0 0 1 3.4 0v6-1a1.65 1.65 0 0 1 3.3 0v1a1.6 1.6 0 0 1 3.2 0v1a1.6 1.6 0 0 1 3.2.3v4c0 3-2.6 5.7-6 5.7h-2.7c-2 0-3.3-.6-4.6-2.2l-4.3-6a1.6 1.6 0 0 1 2.4-2.1L8 14Z"/>'
  };
  const icon = key => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[key]}</svg>`;
  const lower = s => s.toLocaleLowerCase('tr');
  const upper = s => s.toLocaleUpperCase('tr');
  const marked = s => Array.from(new Set([...lower(s)].filter(ch => letters[ch])));
  const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function ink(s, tag = 'b') {
    return [...s].map(ch => letters[lower(ch)] ? `<${tag} class="am-black">${esc(ch)}</${tag}>` : esc(ch)).join('');
  }
  function splitSyllables(text, lang, override) {
    if (override && override.join('') === lower(text)) {
      let a = 0;
      return override.map(part => text.slice(a, a += part.length));
    }
    // In vowel clusters the next syllable starts at the second vowel.
    // Otherwise the last consonant goes with the following vowel.
    const s = lower(text);
    const nuclei = [];
    const vowel = ch => /[aäeəiıoöuūüâîû]/u.test(ch);
    for (let i=0; i<s.length; i++) {
      if (!vowel(s[i])) continue;
      if (lang === 'ky' && s[i] === s[i-1]) continue;
      if (lang === 'kk' && s[i] === 'u' && (vowel(s[i-1]) || (!i && vowel(s[1])))) continue;
      nuclei.push(i);
    }
    const cuts = [0];
    for (let j=1; j<nuclei.length; j++) {
      const i = nuclei[j], prev = nuclei[j-1];
      const back = lang === 'uz' && s.slice(i-2,i) === 'ng' ? 2 : 1;
      cuts.push(Math.max(prev+1, i-back));
    }
    return cuts.map((start,i) => text.slice(start,cuts[i+1]));
  }
  function node(tag, className, html='') {
    const el = document.createElement(tag);
    el.className = className;
    el.innerHTML = html;
    return el;
  }
  function stored(key, value) {
    try {
      if (value !== undefined) localStorage.setItem('ota-alphabet-'+key, value);
      return localStorage.getItem('ota-alphabet-'+key) === '1';
    } catch { return false; }
  }
  class AlphabetMode {
    constructor(config, reading, narration, flip) {
      this.book = config;
      this.data = reading;
      this.narration = narration;
      this.flip = flip;
      this.lang = config.language || document.getElementById('book').lang || 'tr';
      this.slug = config.source?.split('/')[1] || config.id;
      this.guide = guides[this.lang] || guides.tr;
      this.words = reading.words;
      this.items = new Map();
      this.words.forEach((word,index) => {
        const forms = marked(word.text);
        if (forms.length) this.items.set(index,{ ...word, index, forms });
      });
      this.surface = document.getElementById('book');
      this.mobile = matchMedia('(max-width: 850px), (max-height: 420px) and (max-width: 960px)');
      this.toolbar();
      this.events();
      this.change(stored('active'));
      const picker = document.getElementById('languageDialog');
      if (picker.open) picker.addEventListener('close', () => this.firstUse(), {once:true});
      else this.firstUse();
    }
    toolbar() {
      const langButton = document.getElementById('chooseLanguage');
      this.tools = node('div','am-tools',`
        <button type="button" class="am-gear" aria-label="Okuma ayarları" aria-controls="alphabetSettings" aria-expanded="false">${icon('settings')}</button>
        <div id="alphabetSettings">
          <button type="button" role="switch" id="alphabetSwitch" aria-checked="false" aria-label="Ortak Alfabe Tanıma Modu">
            <span class="am-toggle" aria-hidden="true"></span>Ortak Alfabe Tanıma Modu
          </button>
          <button type="button" class="am-help" title="Mod nasıl çalışır?" aria-label="Mod nasıl çalışır?">${icon('help')}</button>
        </div>`);
      langButton.before(this.tools);
      this.gear = this.tools.querySelector('.am-gear');
      this.control = this.tools.querySelector('[role=switch]');
      this.gear.onclick = () => this.settings(!this.tools.classList.contains('open'));
      this.control.onclick = () => {
        this.change(!this.active);
        stored('active',this.active ? '1' : '0');
        this.firstUse();
      };
      this.tools.querySelector('.am-help').onclick = () => this.wizard();
      this.mobile.addEventListener('change',()=>this.settings(false));
      this.dialog = node('dialog','am-dialog');
      this.dialog.setAttribute('aria-labelledby','am-title');
      this.dialog.addEventListener('close',()=>{
        this.shade?.remove();
        this.stopSample(true);
        // Returning via Escape should not reopen the word card or cancel a new hover.
        this.restoring=true;
        this.returnFocus?.focus({preventScroll:true});
        this.restoring=false;
        this.resume?.();
        this.resume = null;
      });
      this.dialog.addEventListener('click',e=>{
        const r=this.dialog.getBoundingClientRect();
        if (e.target===this.dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)) this.dialog.close();
      });
      this.tip = node('div','am-tip');
      this.tip.hidden = true;
      this.tip.setAttribute('role','group');
      this.tip.setAttribute('aria-label','Kelime araçları');
      document.body.append(this.dialog, this.tip);
    }
    settings(show) {
      this.tools.classList.toggle('open',show);
      this.gear.setAttribute('aria-expanded',String(show));
    }
    firstUse() {
      if (this.active && !this.seen && !stored('intro-'+this.lang)) this.wizard();
    }
    change(on) {
      this.active = on;
      this.control.setAttribute('aria-checked',String(on));
      this.tools.classList.toggle('active',on);
      this.hideTip();
      document.body.classList.toggle('alphabet-active',on);
      if (on) this.paint();
      else this.surface.querySelectorAll('.am-word').forEach(el=>{
        el.replaceChildren();
        el.classList.remove('am-word');
        for (const attribute of ['tabindex','role','aria-label','aria-haspopup']) el.removeAttribute(attribute);
      });
    }
    paint() {
      if (!this.active || !this.items.size) return;
      const first = this.flip.getCurrentPageIndex();
      const last = first + (first && this.flip.getOrientation()==='landscape' ? 1 : 0);
      const vb = (this.book.viewBox || '0 0 639 824.88').split(' ').map(Number);
      let keyboard = true;
      // Only typeset nearby pages. The hit boxes already follow page turns, pan and zoom.
      this.surface.querySelectorAll('.pdf-page').forEach(page=>{
        const num = Number(page.dataset.index);
        if (num<first-2 || num>last+2) return;
        const model = this.book.pages[num];
        page.querySelectorAll('.pdf-audio-highlight').forEach(el=>{
          const index = Number(el.dataset.audioWord), word=this.items.get(index);
          if (!word) return;
          el.tabIndex = keyboard && num>=first && num<=last ? 0 : -1;
          if (!el.tabIndex) keyboard=false;
          if (el.classList.contains('am-word')) return;
          const [left,top,width,height] = word.rect;
          const line = model.textLines?.findIndex(([x,y,w,h])=>Math.abs(y-top)<.16 && left>=x-.2 && left<x+w+.2);
          const font = model.typeset?.[line]?.[2] || 'Body';
          const ratio = width*vb[2]/(height*vb[3]);
          const w = Math.round(116*ratio);
          el.classList.add('am-word');
          el.setAttribute('role','button');
          el.setAttribute('aria-label',word.text+' · Dinle ve hecele');
          el.innerHTML = `<svg aria-hidden="true" viewBox="0 0 ${w} 116" preserveAspectRatio="none"><text y="86" font-family="Bogac${font}" font-size="100" fill="white" textLength="${w}" lengthAdjust="spacingAndGlyphs">${ink(word.text,'tspan')}</text></svg>`;
        });
      });
    }
    decorateText(el,index) {
      const item = this.items.get(index);
      if (!this.active || !item) return;
      el.classList.add('am-inline');
      el.innerHTML = ink(item.text);
    }
    describe(item) {
      const key = lower(item.text);
      const data = this.book.alphabet || {};
      const lex = window.alphabetLexicon?.[this.lang] || {};
      return {
        parts: splitSyllables(item.text,this.lang,data.syllables?.[key] || lex.syllables?.[key]),
        meaning:data.occurrences?.[item.index] || data.meanings?.[key] || lex.meanings?.[this.slug+':'+item.index] || lex.meanings?.[key]
      };
    }
    syllables(parts,focus) {
      return parts.map(part=>`<span class="am-syl${lower(part).includes(focus)?' selected':''}">${ink(part)}</span>`).join('<span class="am-dot" aria-hidden="true">·</span>');
    }
    badges(forms,focus) {
      return forms.map(f=>`<button type="button" data-letter="${f}" class="am-letter" aria-pressed="${focus===f}" aria-label="${upper(f)} harfini seç">${upper(f)}<span>${f}</span></button>`).join('');
    }
    link(focus) {
      return `<a class="am-link" href="../../alfabe/harf/${letters[focus][0]}.html" target="_blank" rel="noopener">${icon('book')}Harfi tanı</a>`;
    }

    events() {
      const move = event => {
        if (!this.active || event.pointerType === 'touch' || event.buttons || this.dialog.open) return;
        if (this.tip.contains(event.target)) return this.cancelDelay();
        const inline = event.target.closest('.am-inline');
        const page = event.target.closest('.spoken-page');
        const index = inline ? Number(inline.dataset.audioWord)
          : page ? this.narration.wordAt(page,event.clientX,event.clientY,.6) : null;
        if (this.hover === index) return;
        this.cancelDelay();
        this.hover = index;
        if (this.items.has(index)) {
          if (index !== this.shown) this.delay = setTimeout(()=>this.onWord(index,inline),100);
        } else if (!this.tip.hidden) this.delay = setTimeout(()=>this.hideTip(),220);
      };
      document.addEventListener('pointermove',move,{passive:true});
      document.documentElement.addEventListener('pointerleave',e=>{
        if (e.pointerType==='mouse') this.hideTip();
      });
      this.tip.addEventListener('pointerenter',()=>this.cancelDelay());
      this.tip.addEventListener('pointerleave',e=>{
        if (e.pointerType!=='touch') {
          this.cancelDelay();
          this.delay = setTimeout(()=>this.hideTip(),210);
        }
      });
      document.addEventListener('pointerdown',e=>{
        if (!this.tools.contains(e.target)) this.settings(false);
        if (!this.tip.contains(e.target)) this.hideTip();
      },true);
      document.addEventListener('keydown', e=>{
        if (this.dialog.open) return;
        const el=e.target.closest('.am-word');
        if (e.key==='Escape') {
          if (this.tools.classList.contains('open')) { this.settings(false); this.gear.focus(); }
          if (!this.tip.hidden) {
            const target=this.anchor;
            target?.focus({preventScroll:true});
            this.hideTip();
          }
        }
        if (!el || !this.active) return;
        const index=Number(el.dataset.audioWord);
        if (e.key==='Enter' || e.key===' ') {
          e.preventDefault();
          this.narration.listenWord(index);
          this.onWord(index);
        } else if (e.key==='Tab' && !e.shiftKey && !this.tip.hidden) {
          e.preventDefault();
          this.tip.querySelector('a').focus({preventScroll:true});
        } else if (e.key==='ArrowUp' || e.key==='ArrowDown') {
          e.preventDefault();
          const marks=Array.from(this.surface.querySelectorAll('.am-word')).filter(n=>n.getClientRects().length);
          const next=marks[marks.indexOf(el)+(e.key==='ArrowUp'?-1:1)];
          if (next) { el.tabIndex=-1; next.tabIndex=0; next.focus({preventScroll:true}); }
        }
      });
      document.addEventListener('focusin',e=>{
        if (this.restoring) return;
        if (!this.tools.contains(e.target)) this.settings(false);
        if (this.tip.contains(e.target)) return;
        if (e.target.matches('.am-word:focus-visible')) this.onWord(Number(e.target.dataset.audioWord));
        else this.hideTip();
      });
      this.flip.on('flip',()=>{this.hideTip();this.paint();});
      this.flip.on('changeState',({data})=>{if (data==='flipping' || data==='user_fold') this.hideTip();});
      this.flip.on('changeOrientation',()=>{this.hideTip();this.paint();});
      window.addEventListener('resize',()=>this.hideTip());
      this.surface.addEventListener('wheel',()=>this.hideTip(),{passive:true});
      document.getElementById('storyDialog').addEventListener('close',()=>this.hideTip());
      document.getElementById('storyDialogBody').addEventListener('scroll',()=>this.hideTip(),true);
      document.addEventListener('visibilitychange',()=>{
        // Background tabs may throttle the timer that limits a sample to one word.
        if (document.hidden && this.sample) this.stopSample();
      });
      window.addEventListener('pagehide',()=>{
        this.shade?.remove();
        this.stopSample(true);
      });
      window.addEventListener('pageshow',()=>{ if (this.dialog.open) this.shadeHost(); });
    }
    cancelDelay() {
      clearTimeout(this.delay);
      this.hover=undefined;
    }
    hideTip() {
      this.cancelDelay();
      this.anchor?.classList.remove('am-inspecting');
      this.tip.hidden=true;
      this.shown=null;
    }
    onWord(index,inline) {
      this.hideTip();
      const item=this.items.get(index);
      if (!this.active || !item || this.dialog.open) return;
      const anchor=inline || this.surface.querySelector(`.pdf-page[data-index="${item.page}"] .am-word[data-audio-word="${index}"]`);
      if (!anchor || !anchor.getClientRects().length) return;
      this.anchor=anchor;
      this.shown=this.hover=index;
      anchor.classList.add('am-inspecting');
      const owner=anchor.closest('dialog') || document.body;
      if (this.tip.parentNode!==owner) owner.append(this.tip);
      this.offer(item,item.forms[0]);
    }
    offer(item,focus) {
      const {parts}=this.describe(item);
      const tip=this.tip;
      tip.innerHTML=`
        <div class="am-top">
          <div class="am-letters">${this.badges(item.forms,focus)}<span class="am-caption">${letters[focus][1]}</span></div>
          <button type="button" class="am-close" aria-label="Kutuyu kapat">${icon('close')}</button>
        </div>
        <div lang="${this.lang}" class="am-parts">${this.syllables(parts,focus)}</div>
        <div class="am-bottom">
          ${this.link(focus)}
          <button type="button" class="am-primary" aria-haspopup="dialog">${icon('search')}Detaylı incele</button>
        </div>`;
      tip.hidden=false;
      tip.querySelector('.am-primary').onclick=()=>this.details(item,focus);
      tip.querySelector('.am-close').onclick=()=>this.hideTip();
      tip.querySelectorAll('[data-letter]').forEach(b=>b.onclick=()=>{
        const f=b.dataset.letter;
        this.offer(item,f);
        tip.querySelector(`[data-letter="${f}"]`).focus({preventScroll:true});
      });
      const box=this.anchor.getBoundingClientRect();
      const w=tip.offsetWidth, h=tip.offsetHeight, mid=box.left+box.width/2;
      const above=box.top>h+16 || box.bottom+h+16>innerHeight && box.top>innerHeight-box.bottom;
      const x=Math.max(7,Math.min(mid-w/2,innerWidth-w-7));
      const y=above?box.top-h-9:box.bottom+9;
      tip.classList.toggle('am-above',above);
      tip.style.left=x+'px';
      tip.style.top=Math.max(6,Math.min(y,innerHeight-h-6))+'px';
      tip.style.setProperty('--pin',Math.min(w-25,Math.max(25,mid-x))+'px');
    }
    // The site header lives outside the reader. Extend the dialog backdrop
    // over it only in our own same-origin book shell.
    shadeHost() {
      const frame=window.frameElement;
      if (!frame?.matches('.kitap-okuyucu') || !CSS.supports('selector(:has(*))')) return;
      if (!this.shade) {
        this.shade=frame.ownerDocument.createElement('div');
        this.shade.className='okur-perde';
        this.shade.onclick=()=>this.dialog.close();
      }
      frame.after(this.shade);
    }
    openDialog() {
      this.settings(false);
      this.hideTip();
      this.resume=this.narration.hold();
      this.dialog.showModal();
      this.shadeHost();
      this.dialog.scrollTop=0;
    }
    flag() {
      return `<span class="am-lang"><img alt="" src="${document.querySelector('#chooseLanguage img').getAttribute('src')}">${esc(this.guide.name)}</span>`;
    }
    wizard() {
      if (this.dialog.open) return;
      const g=this.guide;
      this.seen=true;
      stored('intro-'+this.lang,'1');
      this.returnFocus=this.mobile.matches ? this.gear : this.control;
      const example=[...this.items.values()].find(w=>lower(w.text)===g.example);
      const text=example?.text || g.example;
      const translation=example?this.describe(example).meaning:g.meaning;
      const focus=marked(text)[0];
      const parts=example?this.describe(example).parts:splitSyllables(text,this.lang);
      const draw=i=>{
        const [heading,description]=g.steps[i];
        const [prev,next,done,close]=g.nav;
        const last=i===g.steps.length-1;
        const demo=[
          `<div class="am-tiles">${[...g.forms].map(f=>`<span>${upper(f)}<small>${f}</small></span>`).join('')}</div>`,
          `<div class="am-demo">${ink(text)}${icon('hand')}</div>`,
          `<div class="am-parts">${this.syllables(parts,focus)}</div>${translation?`<span class="am-example" lang="tr">Türkçe · ${esc(translation)}</span>`:''}`
        ];
        this.dialog.lang=this.lang;
        this.dialog.innerHTML=`<div class="am-top">${this.flag()}<button class="am-close" type="button" aria-label="${close}">${icon('close')}</button></div>
          <div class="am-banner">${demo[i]}</div>
          <div class="am-about" aria-live="polite">
            <h2 id="am-title">${heading}</h2>
            <p>${description}</p>
          </div>
          <div class="am-pager">
            ${i ? `<button type="button" class="am-back">${prev}</button>` : ''}
            <span class="am-progress" role="img" aria-label="${i+1} / ${g.steps.length}">${g.steps.map((_,j)=>`<i class="${i===j?'is-on':''}"></i>`).join('')}</span>
            <button type="button" autofocus class="am-primary">${last?done:next}</button>
          </div>`;
        this.dialog.querySelector('.am-close').onclick=()=>this.dialog.close();
        if (i) this.dialog.querySelector('.am-back').onclick=()=>draw(i-1);
        const main=this.dialog.querySelector('.am-primary');
        main.onclick=()=>last?this.dialog.close():draw(i+1);
        if (this.dialog.open) {main.focus({preventScroll:true});this.dialog.scrollTop=0;}
      };
      draw(0);
      this.openDialog();
    }
    details(item,focus) {
      const {parts,meaning}=this.describe(item);
      this.returnFocus=this.anchor;
      const d=this.dialog;
      d.lang='tr';
      d.innerHTML=`<div class="am-top">${this.flag()}<button class="am-close" type="button" aria-label="Kapat">${icon('close')}</button></div>
        <div class="am-feature">
          <h2 id="am-title" lang="${this.lang}">${ink(item.text)}</h2>
          <div class="am-parts" lang="${this.lang}"></div>
          <button class="am-replay" type="button">${icon('audio')}Tekrar dinle</button>
          <span role="status" class="am-feedback"></span>
        </div>
        <div class="am-meaning"><span>Türkiye Türkçesi</span><strong>${esc(meaning || 'Bu kelimenin karşılığı henüz eklenmedi.')}</strong></div>
        <div class="am-lesson">
          <div class="am-letters">${this.badges(item.forms,focus)}</div>
          <div class="am-definition"></div>
        </div>
        <div class="am-bottom">
          ${this.link(focus)}
          <button type="button" class="am-primary">Okumaya dön</button>
        </div>`;
      const select=f=>{
        const [route,title,hint]=letters[f];
        d.querySelector('.am-parts').innerHTML=this.syllables(parts,f);
        d.querySelectorAll('[data-letter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.letter===f)));
        d.querySelector('.am-definition').innerHTML=`<strong>${title}</strong><p>${hint}</p>`;
        d.querySelector('a').href=`../../alfabe/harf/${route}.html`;
      };
      select(focus);
      d.querySelectorAll('[data-letter]').forEach(b=>b.onclick=()=>select(b.dataset.letter));
      d.querySelector('.am-close').onclick=d.querySelector('.am-primary').onclick=()=>d.close();
      d.querySelector('.am-replay').onclick=()=>this.playSample(item);
      this.openDialog();
      this.playSample(item);
    }
    stopSample(release=false) {
      clearTimeout(this.stopTimer);
      this.session=null;
      this.sample?.pause();
      this.dialog.querySelector('.am-replay')?.classList.remove('playing');
      if (release && this.sample) {
        this.sample.removeAttribute('src');
        this.sample.load();
        this.sample=null;
      }
    }
    async playSample(item) {
      this.stopSample();
      const session=this.session={};
      const audio=this.sample ||= new Audio();
      const button=this.dialog.querySelector('.am-replay');
      const feedback=this.dialog.querySelector('.am-feedback');
      feedback.textContent='';
      const live=()=>this.session===session && this.dialog.open;
      const finish=()=>{
        if (!live()) return;
        this.stopSample();
      };
      try {
        const source=await this.narration.sampleSource();
        if (!live()) return;
        if (!audio.src) audio.src=source;
        // Limit the clip to this occurrence. Do not seek or replace the story player.
        audio.currentTime=item.start;
        button.classList.add('playing');
        await audio.play();
        if (!live()) return;
        const check=()=>{
          if (!live()) return;
          const ms=(item.end-audio.currentTime)*1000;
          if (ms<=8 || audio.ended) { finish(); return; }
          this.stopTimer=setTimeout(check,Math.min(70,ms));
        };
        check();
      } catch {
        if (!live()) return;
        finish();
        feedback.textContent='Kelimeyi dinlemek için tekrar dene.';
      }
    }
  }
  window.AlphabetMode=AlphabetMode;
})();
