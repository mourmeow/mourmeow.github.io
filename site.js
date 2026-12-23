'use strict';
const $ = selector => document.querySelector(selector);
const home = $('#home'), article = $('#article'), contents = $('#contents');
const sectionById = new Map(sections.map(s=>[s.id,s]));
const author = 'Ольга В. Андреева';
const bureau = 'lebureau.andreevaolga.com';
const localPreview = location.protocol==='file:' || ['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const notesFeed = typeof publishedNotes==='undefined' ? [] : publishedNotes;
const episodes = typeof publishedEpisodes==='undefined' ? [] : publishedEpisodes;
const entries = !notesFeed.length && location.protocol==='file:' ? localExamples : notesFeed;
const pictures = {profile:'olga',career:'career',education:'notes',practice:'projects',library:'library',arts:'palette',charity:'letter'};
const arrow = (dir='') => `<span class="arrow ${dir}" aria-hidden="true"></span>`;
const escapeHTML = v => String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const paragraphs=lines=>lines.map(p=>p.slogan
  ? `<p data-wink="${p.eye === 'roll' ? 'roll' : 'wink'}"><em>${escapeHTML(p.slogan)}</em></p>`
  : `<p>${escapeHTML(p)}</p>`).join('');
const label = id => sectionById.get(id)?.title || ({home:'Главная',contacts:'Контакты'})[id];

function routeLink(id) {
  if (location.hostname===bureau && !['practice','cases','services','request','contacts','top','main'].includes(id)) return 'https://andreevaolga.com/#'+id;
  return '#'+id;
}
function link(title,url,direction) {
  const outside=url.startsWith('https://');
  const attrs=outside?' target="_blank" rel="noopener"':url.endsWith('.pdf')?' download':'';
  return `<a class="plain" href="${url}"${attrs}>${title} ${arrow(direction ?? (outside?'diagonal':''))}</a>`;
}
function references(rows=[]) {
  return rows.length ? '<div class="references">'+rows.map(row=>link(...row)).join('')+'</div>' : '';
}
// Нативный lazy может захватить сразу всю короткую страницу.
// Для крупных изображений с зарезервированным местом оставляем запас в 400 px.
function loadPhoto(img,priority){
  if(!img.dataset.load) return;
  if(priority) img.setAttribute('fetchpriority',priority);
  img.loading='eager';
  img.src=img.dataset.load;
  delete img.dataset.load;
}
const nearPage=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting || !target.isConnected) continue;
    nearPage.unobserve(target);
    loadPhoto(target);
  }
},{rootMargin:'400px 0px'});
function preparePhotos(page,focus){
  nearPage?.disconnect();
  const photos=page.querySelectorAll('img[data-load]');
  // При переходе по якорю первым нужен сам раздел, даже если он в конце страницы.
  if(page===article){
    const first=(focus || page).querySelector('.cover img, .jacket, .game-mark img, .job-label img, .essay img');
    if(first?.dataset.load) loadPhoto(first,'high');
    else if(first?.loading==='lazy'){
      first.setAttribute('fetchpriority','high');
      first.loading='eager';
    }
  }
  for(const img of photos){
    if(!img.dataset.load) continue;
    if(nearPage) nearPage.observe(img);
    else {
      img.src=img.dataset.load; // В старых браузерах остаётся loading="lazy".
      delete img.dataset.load;
    }
  }
}
function picture(id,alt='',extra='') {
  return `<figure class="cover ${extra}" data-drift="0.028"><img loading="lazy" data-load="assets/images/${id}.jpg" alt="${alt}"></figure>`;
}

// Затмение и сдвинутые орбиты для «4:12». Центр оставлен под обложку.
function orbitArt() {
  return `<svg class="geometry" viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill="#f3d9b7"/>
    <circle cx="7" cy="79" r="46" fill="#ce6236"/>
    <circle cx="88" cy="12" r="28" fill="#81371e"/>
    <circle cx="85" cy="16" r="20" fill="#ed9650"/>
    <circle cx="80" cy="18" r="17" fill="#81371e"/>
    <g fill="none" stroke="#602916" stroke-width=".32">
      <path d="M4 25V4H62M96 42V96H38M2 18V2H18"/>
      <ellipse cx="49" cy="50" rx="64" ry="26" transform="rotate(-36 49 50)"/>
      <ellipse cx="49" cy="50" rx="58" ry="39" transform="rotate(-36 49 50)"/>
      <ellipse cx="49" cy="50" rx="56" ry="37" transform="rotate(-36 49 50)" stroke-dasharray=".3 1.1"/>
    </g>
    <g fill="none" stroke="#fff0d0" stroke-width=".38">
      <path d="M62 4H96V42M38 96H4V25M98 83V98H82"/>
      <ellipse cx="49" cy="50" rx="61" ry="23" transform="rotate(-36 49 50)"/>
      <ellipse cx="49" cy="50" rx="54" ry="35" transform="rotate(-36 49 50)"/>
    </g>
    <circle cx="13" cy="82" r="5.5" fill="#56251c"/>
    <circle cx="13" cy="82" r="7.2" fill="none" stroke="#ffe4b7" stroke-width=".35"/>
    <circle cx="88" cy="25" r="2.5" fill="#ffe6b6"/>
    <circle cx="21" cy="33" r="1.45" fill="#672a17"/>
  </svg>`;
}

// Две системы кривых образуют клетку. Выворотка рамки на каждом пересечении.
function linen() {
  const strips=[];
  for (let n=-32; n<121; n+=29) {
    strips.push(`M${n} -8 c-16 38 21 68 1 118 h14 c20 -50 -17 -80 -1 -118Z`);
    strips.push(`M-8 ${n+7} c34 20 74 -19 118 0 v14 c-44 -19 -84 20 -118 0Z`);
  }
  return strips.join(' ');
}

// «Белиал» пока без обложки. Самостоятельная виньетка с арками и окном-розой.
function belialArt() {
  const ribs=Array.from({length:7},(_,i)=>{
    const x=5+i*3.3, y=3+i*3.6;
    return `<path d="M${x} 108V67 Q${x} ${y+25} 50 ${y} Q${100-x} ${y+25} ${100-x} 67V108"/>`;
  }).join('');
  const tracery=Array.from({length:16},(_,i)=>
    `<path transform="rotate(${i*22.5} 50 55)" d="M50 54 Q40 46 50 33 Q60 46 50 54Z"/>`).join('');
  return `<div class="art art-belial" data-art aria-hidden="true">
    <svg class="geometry" viewBox="0 0 100 100">
      <rect width="100" height="100" fill="#721f2a"/>
      <path fill="#481420" d="M0 0L100 86V100H0Z"/>
      <path fill="#9a3440" d="M100 0L41 100H100Z"/>
      <g fill="none" stroke="#e7b383" stroke-width=".32">
        ${ribs}
        <path d="M3 28V3H36M64 3H97V28M3 77V97H32M68 97H97V77"/>
        <path d="M0 75Q30 70 50 39Q70 70 100 75M0 80Q30 77 50 44Q70 77 100 80" />
      </g>
      <g class="rose" stroke="#f1c698" stroke-width=".36" fill="#4a1422">
        <circle cx="50" cy="55" r="24"/><circle cx="50" cy="55" r="22.6" fill="#862134"/>
        <g fill="none">${tracery}</g>
        <circle cx="50" cy="55" r="6" fill="#d9a45d"/>
        <circle cx="52.2" cy="53" r="5.2" fill="#421520" stroke="none"/>
      </g>
    </svg></div>`;
}


// На обложку и геометрию действуют разные движения. Рамка инвертируется на границе двух цветов.
function artwork(book) {
  if(book.id==='belial') return belialArt();
  if(!book.art) return '';
  const id=book.art, uid='shelf-'+id;
  const station=id==='station', incident=id==='incident';
  const grid=station||incident;
  let pattern='',frame='';
  if(grid) {
    pattern=station ?
      'M-8 31Q41 3 109 21L108 44Q54 20 -8 55Z M-8 82Q36 49 106 62V87Q45 72 -8 105Z M18 -6Q50 24 -3 73L-7 95Q72 29 49 -6Z M70 -9Q95 42 56 109L87 109Q128 18 88 -9Z' :
      'M-5 26Q43 3 106 28V47Q54 32 -5 55Z M-9 86Q53 41 108 60L107 77Q61 69 -9 116Z M12 -9Q43 19 -4 73V102Q60 27 44 -9Z M64 -7Q87 14 56 106H80Q120 24 90 -7Z';
    frame=station?'M3 3H97V97H3Z M4.3 24V1.6H24 M76 98.4H95.7V79':'M3 3H82M86 3H97V97H3V3 M4 21V1.5H24 M78 98.5H98.5V77';
  } else if(id==='recipes') {
    pattern=linen();
    frame='M12 4 H88 Q88 12 96 12 V88 Q88 88 88 96 H12 Q12 88 4 88 V12 Q12 12 12 4Z M14 6 H86 Q86 14 94 14 V86 Q86 86 86 94 H14 Q14 86 6 86 V14 Q14 14 14 6Z M50 2L54 5L50 8L46 5Z M50 92L54 95L50 98L46 95Z M2 50L5 46L8 50L5 54Z M92 50L95 46L98 50L95 54Z';
  } else if(id==='stories') {
    pattern='M-1 57L100 6L66 110H15Z M0 87L33 -1H70L108 87Z M-4 15L94 103L107 37Z';
    frame='M3 32V3H68M97 68V97H32M4 97L3 40M97 3V60M23 94H6V78M76 6H94V23';
  }
  const scene=id==='412'?orbitArt():`<svg class="geometry" viewBox="0 0 100 100" aria-hidden="true">
    <defs><path id="shape-${uid}" d="${pattern}" fill-rule="evenodd"/>
      <clipPath id="clip-${uid}"><use href="#shape-${uid}" clip-rule="evenodd"/></clipPath>
      <g id="edge-${uid}" fill="none"><path d="${frame}" stroke-width=".36"/>
        ${grid?'<path d="M10 9H44M56 91H90" stroke-width="1.25"/>':''}</g></defs>
    <use href="#shape-${uid}" fill="var(--deep)"/>
    <use href="#edge-${uid}" stroke="var(--deep)"/>
    <g clip-path="url(#clip-${uid})"><use href="#edge-${uid}" stroke="var(--pale)"/></g>
    </svg>`;
  const width={recipes:902, stories:853}[id] || 800;
  return `<div class="art art-${id}" data-art>${scene}<img class="jacket" width="${width}" height="1280" loading="lazy" decoding="async" data-load="assets/books/${id}.jpg" alt="Обложка книги «${book.title}»"></div>`;
}

function buildHome() {
  const docs=$('.documents');
  const available=sections.filter(s=>s.document && (localPreview || s.document.length));
  docs.innerHTML=available.map(s=>`<a href="#${s.id}">${escapeHTML(s.title)}</a>`).join('');
  docs.hidden=!available.length;
  $('#copyright-year').textContent=new Intl.DateTimeFormat('ru-RU', {year:'numeric',timeZone:'Europe/Moscow'}).format(new Date());
  $('#stories').innerHTML=entries.slice(0,3).map(n=>`<a class="row" href="#notes/${n.id}"><span>${escapeHTML(n.title)}</span>${arrow()}</a>`).join('')
    || '<p>'+sectionById.get('notes').lead+'</p>';
  $('.monogram').href=$('.signature').href=$('.extra').href=routeLink('home');
  $('#top [data-page="notes"]').href=routeLink('notes');
  // Модальное окно закрывает исходную шапку. Повторяем только её действующие ссылки.
  $('.menu-head').append($('#top .monogram').cloneNode(true), $('#top nav').cloneNode(true));
  $('.menu-links').innerHTML=navigation.map(id=>`<a href="${routeLink(id)}" data-page="${id}">
    <span class="section-title">${label(id)}</span></a>`).join('');
  $('.plate').innerHTML=navigation.map(id=>`<img data-photo="${id}" alt="" decoding="async">`).join('');
}
function currentPage(){
  const page=(article.dataset.section||'home').split('/')[0];
  if(page==='cases'||page==='services') return 'practice';
  return page==='archaeology'?'career':page;
}
const narrowMenu=matchMedia('(max-width:760px)');
narrowMenu.addEventListener('change',()=>{ if(contents.open) plate(currentPage()); });
function plate(page){
  if(narrowMenu.matches) return;
  const id=navigation.includes(page)?page:'profile';
  const frame=$('.plate');
  frame.dataset.requested=id;
  if(frame.dataset.showing===id) return;
  // Сохраняем прошлый снимок, пока выбранный не готов к переходу.
  const next=frame.querySelector(`[data-photo="${id}"]`);
  if(!next.src) next.src='assets/images/'+pictures[id]+'.jpg';
  if(!next.complete){
    next.onload=()=>{ if(frame.dataset.requested===id) plate(id); };
    return;
  }
  if(!next.naturalWidth) return;
  // При смене направления начинаем новый переход с текущей видимости
  // всех снимков, чтобы один из них не исчез раньше остальных.
  const fading=frame.getAnimations?.({subtree:true}).filter(t=>t.transitionProperty==='opacity') || [];
  if(fading.length){
    const layers=fading.map(t=>t.effect.target);
    const opacity=layers.map(img=>getComputedStyle(img).opacity);
    layers.forEach((img,i)=>{
      img.style.transition='none';
      img.style.opacity=opacity[i];
    });
    frame.getBoundingClientRect();
    layers.forEach(img=>{
      img.style.removeProperty('transition');
      img.style.removeProperty('opacity');
    });
  }
  frame.querySelectorAll('img').forEach(img=>{
    img.classList.toggle('shown',img.dataset.photo===id);
  });
  frame.dataset.showing=id;
}
const menuButton=$('.contents-button'), menuBody=$('.menu-body'), menuLinks=$('.menu-links');
let photoTimer;
function cancelPhotoChange(){
  if(photoTimer) clearTimeout(photoTimer);
  photoTimer=0;
}
function openMenu(){
  plate(currentPage());
  menuButton.setAttribute('aria-expanded','true');
  contents.showModal();
  contents.scrollTop=0;
  // Зафиксировать исходное положение полосок до начала перехода.
  menuBody.getBoundingClientRect();
  contents.classList.add('menu-visible');
}
function closeMenu(){
  if(!contents.open || !contents.classList.contains('menu-visible')) return;
  cancelPhotoChange();
  contents.classList.remove('menu-visible');
  // Сохраняем модальность и фокус до конца анимации. Без неё закрываем сразу.
  const transitions=menuBody.getAnimations?.() || [];
  if(!transitions.length) {
    contents.close();
    return;
  }
  Promise.allSettled(transitions.map(t=>t.finished)).then(()=>{
    if(contents.open && !contents.classList.contains('menu-visible')) contents.close();
  });
}

function headline(s) {
  return `<header class="heading opener pair">
    <div><h1>${s.title}</h1>
      <p class="lead">${s.lead}</p>
      ${references(s.links)}
    </div>
    ${picture(s.photo,s.alt)}
  </header>`;
}
function makeDocument(s) {
  const email=escapeHTML(sectionById.get('contacts').company.email);
  const text=value=>escapeHTML(value).replaceAll(email,`<a href="mailto:${email}">${email}</a>`);
  const block=value=>Array.isArray(value)
    ? `<ul>${value.map(item=>`<li>${text(item)}</li>`).join('')}</ul>`
    : `<p>${text(value)}</p>`;
  const copy=s.document.map(({heading,blocks})=>
    `<section><h2>${escapeHTML(heading)}</h2>${blocks.map(block).join('')}</section>`
  ).join('');
  return `<article class="document"><h1>${escapeHTML(s.title)}</h1>${copy||'<p>Текст документа пока не опубликован.</p>'}</article>`;
}
function jobListItem(item){
  if(typeof item==='string') return `<li>${escapeHTML(item)}</li>`;
  return `<li><strong>${escapeHTML(item.label)}</strong> — ${escapeHTML(item.text)}</li>`;
}
function jobBlock(block){
  if(typeof block==='string') return `<p>${escapeHTML(block)}</p>`;
  if(Array.isArray(block)) return `<ul>${block.map(jobListItem).join('')}</ul>`;
  if(block.heading) return `<h3>${escapeHTML(block.heading)}</h3>`;
  return `<h4>${escapeHTML(block.subheading)}</h4>`;
}
function careerEntry(job){
  const {period,company,role,photo,blocks}=job;
  return `<section class="pair job"${photo?` id="job-${photo}"`:''}>
    <header class="job-label">
      ${photo?`<img loading="lazy" src="assets/images/${photo}.jpg" alt="">`:''}
      ${company?`<p class="meta">${escapeHTML(period)}</p><h2>${escapeHTML(company)}</h2>`:`<h2 class="meta">${escapeHTML(period)}</h2>`}
      ${role?`<p class="job-role">${escapeHTML(role)}</p>`:''}
    </header>
    <div class="job-copy">${blocks.map(jobBlock).join('')}${job.link?link(...job.link):''}</div>
  </section>`;
}
function archiveFigure(item,defer=false) {
  const {id,width,height,links=[]}=item;
  const url='assets/archive/'+id+'.jpg';
  const meme=id==='solana'?`<div class="solana-meme" role="img" aria-label="Женщина кричит «SOLANA DESIGN». Белый кот за столом читает логотип «SO DE LA SI NA GN».">
    <img ${defer?'data-src':'src'}="assets/archive/solana-cat.jpg" loading="lazy" fetchpriority="low" alt="">
    <span>SOLANA DESIGN</span><span>SO DE LA SI NA GN</span>
  </div>`:'';
  const care=id==='auto-style'?`<button class="plain leather-care" data-experiment="condition" aria-pressed="false">Обработать кондиционером</button>`:'';
  const hotspots=links.map(([x,y,w,href,label])=>`<a class="archive-secret" href="${href}"
    aria-label="${escapeHTML(label)}" title="${escapeHTML(label)}"
    style="left:${100*x/width}%;top:${100*y/height}%;width:${100*w/width}%"></a>`).join('');
  return `<div class="archive-image" style="--ratio:${width/height};--original:${width}px">
      <img fetchpriority="high" ${defer?'data-src':'src'}="${url}" width="${width}" height="${height}" alt="${escapeHTML(item.alt)}">
      ${hotspots}
    </div>
    <figcaption>
      ${item.year?`<span class="meta">${escapeHTML(item.year)}</span>`:''}
      <h3>${escapeHTML(item.title)}</h3>
      ${meme}
      ${item.text?paragraphs(item.text.split('\n\n')):''}
      ${care}
    </figcaption>`;
}
function archiveThumbnails(era) {
  const {items}=era;
  const pager=items.length>5?`<div class="archive-pager">
    <a href="#archaeology/${items.at(-1).id}" aria-label="Предыдущая находка">${arrow('backwards')}</a>
    <span class="meta">1 / ${items.length}</span>
    <a href="#archaeology/${items[1].id}" aria-label="Следующая находка">${arrow()}</a>
  </div>`:'';
  return `<nav class="archive-gallery" aria-label="${escapeHTML(era.title)}">
    <div class="archive-thumbs">${items.map((item,i)=>
      `<a href="#archaeology/${item.id}" data-exhibit="${item.id}" title="${escapeHTML(item.title)}"
        ${i===0?'aria-current="true"':''}><img loading="lazy" fetchpriority="low" decoding="async" data-src="assets/archive/${item.id}-thumb.jpg"
        alt="${escapeHTML(item.title)}"></a>`).join('')}</div>
    ${pager}
  </nav>`;
}
function reconstruction({id,steps}) {
  if(steps) {
    const bar=id==='iron'?'<div class="barbell" aria-hidden="true"><span></span><span></span></div>':'';
    return `<div class="experiment" data-step="0" data-era="${id}">
      ${bar}
      <p role="status">${escapeHTML(steps[0][0])}</p>
      <button class="plain" data-experiment="advance">${escapeHTML(steps[0][1])}</button>
    </div>`;
  }
  if(id==='medieval') return `<div class="petition" aria-live="polite">
    <span class="meta">Заявка № <span data-number>1</span></span>
    <p>Согласуйте заявку на доступ к системе согласования заявок.</p>
    <button class="plain" data-experiment="request">Согласовать</button>
  </div>`;
  if(id==='sketch') return `<div class="symbols">
    <p>«Покрась, пожалуйста, только среднюю кнопку».</p>
    <div class="instances"><span>Купить</span>
      <button data-experiment="symbol" aria-pressed="false" aria-label="Покрасить среднюю кнопку «Купить»">Купить</button>
      <span>Купить</span></div>
  </div>`;
  if(id==='figma') {
    const people=['Оля','Продакт','Анонимный бобёр','Арт-директор','Я на минутку','Ещё один бобёр','Маркетинг','Оль, ты там держишь?'];
    return `<div class="canvas">
      <div class="cursors" aria-hidden="true">${people.map(name=>`<span>${name}</span>`).join('')}</div>
      <button class="plain" data-experiment="cursors" aria-pressed="false">Показать остальных</button>
    </div>`;
  }
  if(id!=='postfigma') return '';
  return `<div class="revision">
    <div aria-live="polite"><h3>Цифровая археология</h3><p></p></div>
    <button class="plain" data-experiment="revise">Сделать смешнее</button>
  </div>`;
}
function makeArchive(s) {
  const rows=s.eras.map(era=>{
    const scene=reconstruction(era);
    const demo=scene?`<div class="reconstruction"><span class="meta">Реконструкция</span>${scene}</div>`:'';
    const layer=era.id==='photoshop'?`<button class="plain layer-switch" data-experiment="layer" aria-pressed="false">НЕ ТРОГАТЬ</button>`:'';
    return `<section class="era" id="era-${era.id}">
      <h2><button class="pair era-toggle" aria-expanded="false" aria-controls="finds-${era.id}">
        <span>${escapeHTML(era.title)}</span>
        <span class="era-description">${escapeHTML(era.description)}</span>
      </button></h2>
      <div class="era-body" id="finds-${era.id}" inert>
        <div><div class="pair era-content">
          <div class="era-note">
            <p>${escapeHTML(era.note)}</p>
            ${era.items?demo:''}
            ${era.items?.length>1?archiveThumbnails(era):''}
            ${layer}
          </div>
          ${era.items?`<figure class="archive-view" aria-live="polite">${archiveFigure(era.items[0],true)}</figure>`:demo}
        </div></div>
      </div>
    </section>`;
  }).join('');
  article.innerHTML=`<div class="archive">
    ${link('Карьера','#career/archaeology','backwards')}
    ${headline({...s,lead:s.intro})}
    ${rows}
  </div>`;
}
function setEraOpen(button,open) {
  const body=document.getElementById(button.getAttribute('aria-controls'));
  button.setAttribute('aria-expanded',String(open));
  body.inert=!open;
  // Свёрнутые эпохи тоже попадают в область предварительной загрузки браузера.
  if(open) body.querySelectorAll('img[data-src]').forEach(img=>{
    img.src=img.dataset.src;
    delete img.dataset.src;
  });
}
function showExhibit(era,item) {
  const row=document.getElementById('era-'+era.id);
  const button=row.querySelector('.era-toggle');
  const closed=button.getAttribute('aria-expanded')!=='true';
  if(item){
    const index=era.items.indexOf(item);
    const thumbs=row.querySelectorAll('[data-exhibit]');
    thumbs.forEach((a,i)=>{
      if(i===index) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    });
    const pager=row.querySelector('.archive-pager');
    if(pager){
      const count=era.items.length;
      pager.firstElementChild.href='#archaeology/'+era.items.at(index-1).id;
      pager.lastElementChild.href='#archaeology/'+era.items[(index+1)%count].id;
      pager.querySelector('.meta').textContent=`${index+1} / ${count}`;
      const strip=thumbs[index].parentElement;
      strip.scrollLeft=thumbs[index].offsetLeft-(strip.clientWidth-thumbs[index].offsetWidth)/2;
    }
    row.querySelector('.archive-view').innerHTML=archiveFigure(item);
    if(era.id==='photoshop') row.querySelector('.layer-switch').setAttribute('aria-pressed','false');
  }
  if(closed) setEraOpen(button,true);
  return closed;
}
article.addEventListener('click',e=>{
  const button=e.target.closest('.era-toggle,[data-experiment]');
  if(!button) return;
  const sample=button.parentElement;
  const active=button.getAttribute('aria-pressed')==='true';
  switch(button.dataset.experiment){
    case 'advance': {
      const {steps}=sectionById.get('archaeology').eras.find(era=>era.id===sample.dataset.era);
      const next=(Number(sample.dataset.step)+1)%steps.length;
      sample.dataset.step=String(next);
      sample.querySelector('p').textContent=steps[next][0];
      button.textContent=steps[next][1];
      break;
    }
    case 'request': {
      const number=sample.querySelector('[data-number]');
      const denied=sample.classList.toggle('denied');
      if(!denied) number.textContent=String(Number(number.textContent)+1);
      sample.querySelector('p').textContent=denied?'У вас нет доступа к системе согласования заявок.':'Согласуйте заявку на доступ к системе согласования заявок.';
      button.textContent=denied?'Запросить доступ':'Согласовать';
      break;
    }
    case 'condition':
      button.setAttribute('aria-pressed',String(!active));
      button.textContent=active?'Обработать кондиционером':'Снять излишки мягкой тканью';
      break;
    case 'symbol':
    case 'layer':
    case 'cursors':
      button.setAttribute('aria-pressed',String(!active));
      if(button.dataset.experiment==='cursors') button.textContent=active?'Показать остальных':'Остаться одной';
      break;
    case 'revise': {
      const step=(Number(button.dataset.step||0)+1)%3;
      button.dataset.step=String(step);
      sample.querySelector('h3').textContent='Цифровая археология'+')'.repeat(step);
      sample.querySelector('p').textContent=['','Добавил скобку. Остальной сайт не трогал.','Проверил программно. Обе скобки на месте. Смешно ли, проверить не удалось.'][step];
      button.textContent=['Сделать смешнее','Ещё смешнее','Верни как было'][step];
      break;
    }
    default:
      setEraOpen(button,button.getAttribute('aria-expanded')!=='true');
  }
});
function makeSpread(s,lecture=false) {
  if(['cases','services'].includes(s.id)){
    article.innerHTML=`<header class="heading"><h1>${escapeHTML(s.title)}</h1></header>`;
    return;
  }
  if(s.id==='contacts'){
    article.innerHTML=makeContacts(s,lecture);
    return;
  }
  if(s.document){
    article.innerHTML=makeDocument(s);
    return;
  }
  if(s.id==='profile') {
    const copy=s.parts.map(([heading,...paragraphs])=>
      `<h2>${escapeHTML(heading)}</h2>` +
      paragraphs.map(p=>`<p>${escapeHTML(p)}</p>`).join('')
    ).join('');
    article.innerHTML=`<div class="pair bio">
      <div><header class="heading"><h1>${s.title}</h1></header>${picture(s.photo,s.alt)}</div>
      <div class="project-text">${copy}</div>
    </div>`;
    return;
  }
  let html=headline(s);
  if(s.id==='education') {
    html+=s.courses.map(c=>`<section class="chapter pair course"><div><p class="meta">${c.school}</p>
      <h2>${c.title}</h2>${c.subtitle?'<p class="subtitle">'+c.subtitle+'</p>':''}</div>
      <div>
        <div class="project-text">
          ${c.paragraphs.map(p=>`<p>${escapeHTML(p)}</p>`).join('')}
          ${c.quote?`<p><em>${escapeHTML(c.quote)}</em></p>`:''}
          ${c.note?`<p>${escapeHTML(c.note)}</p>`:''}
        </div>
        ${c.link?link(...c.link,'diagonal'):''}
      </div></section>`).join('');
  } else if(s.id==='career') {
    const archive=sectionById.get('archaeology');
    html+=s.parts.map(careerEntry).join('');
    html+=`<section class="pair job" id="job-archaeology">
      <a class="job-label" href="#archaeology">
        <img loading="lazy" src="assets/images/${archive.photo}-small.jpg" alt="">
        <h2>${escapeHTML(archive.title)}&nbsp;${arrow('diagonal')}</h2>
      </a>
      <div class="job-copy"><p>${escapeHTML(archive.lead)}</p></div>
    </section>`;
  } else if(s.id==='charity'||s.id==='practice') {
    html+=s.parts.map(part=>`<section class="chapter pair">
      <div>${part.label?`<p class="meta">${escapeHTML(part.label)}</p>`:''}<h2>${escapeHTML(part.title)}</h2></div>
      <div>
        <div class="project-text">${part.paragraphs.map(p=>`<p>${escapeHTML(p)}</p>`).join('')}</div>
        ${part.link?link(...part.link):''}
      </div></section>`).join('');
  }
  article.innerHTML=html;
}
function makeArts(s){
  article.innerHTML=`<h1>Музыка и живопись</h1>`+s.parts.map(([title,...parts],i)=>`<section class="pair art-entry" id="arts-${i?"painting":"music"}">
    ${picture(i?'palette':'arts',i?'Кисти в стеклянной банке':'Завиток и гриф скрипки')}
    <div><h2>${title}</h2>${parts.map(p=>'<p>'+p+'</p>').join('')}</div></section>`).join('');
}
function post(item,collection) {
  const stamp=item.date?new Date(item.date*1000):null;
  const when=stamp?`<time datetime="${stamp.toISOString()}">${stamp.toLocaleDateString('ru-RU',{year:'numeric',month:'long',day:'numeric',timeZone:'Europe/Moscow'})}</time>`:'Пример записи';
  const copy=location.protocol!=='file:' && globalThis.navigator?.clipboard?.writeText;
  return `<article class="post pair" id="entry-${item.id}">
    <div class="meta post-links">
      <a href="#${collection}/${item.id}" title="Ссылка на запись">${when}${copy?'':'<span class="post-link">Ссылка на запись</span>'}</a>
      ${copy?'<button class="post-link" type="button" aria-live="polite">Скопировать ссылку</button>':''}
    </div>
    <div class="essay"><h2>${escapeHTML(item.title)}</h2>
      ${item.image?'<img loading="lazy" src="assets/journal/'+item.image+'" alt="">':''}
      ${item.html||'<p>'+escapeHTML(item.body)+'</p>'}</div></article>`;
}
async function copyPostLink(button) {
  const link=button.previousElementSibling;
  try {
    await navigator.clipboard.writeText(link.href);
    button.textContent='Ссылка скопирована';
    setTimeout(()=>{ button.textContent='Скопировать ссылку'; },2200);
  } catch {
    // Если браузер не разрешил копирование, оставляем обычную ссылку.
    button.remove();
    link.insertAdjacentHTML('beforeend','<span class="post-link">Ссылка на запись</span>');
    link.focus();
  }
}
const pageSize=8;
function makeJournal(page) {
  const pages=Math.ceil(entries.length/pageSize);
  const start=(page-1)*pageSize;
  const pageLink=(n,title)=>`<a href="#notes/page-${n}">${title}</a>`;
  article.innerHTML=`${headline(sectionById.get('notes'))}
    ${entries.slice(start,start+pageSize).map(n=>post(n,'notes')).join('')}
    ${pages>1?`<nav class="pagination" aria-label="Страницы журнала">
      ${page>1?pageLink(page-1,'← Новее'):''}<span>${page} / ${pages}</span>
      ${page<pages?pageLink(page+1,'Раньше →'):''}</nav>`:''}`;
}
function makeLibrary(s) {
  const associated=key=>episodes.filter(p=>(books.some(b=>b.id===p.book)?p.book:'feed')===key);
  const posts=key=>associated(key).map(n=>post(n,'library')).join('');
  const volume=(id,style='')=>{
    const b=books.find(b=>b.id===id);
    if(id==='game') return `<section id="volume-game" class="volume game">
      <div class="pair book-spread">
        <div class="game-title">
          <div class="game-mark"><img data-load="assets/books/station-game.png" loading="lazy" decoding="async" width="1254" height="1254" alt="Дверь на платформу под жёлтым фонарём"></div>
          <div><p class="meta">${b.kind}</p><h3 lang="en">${b.title}</h3></div>
        </div>
        <div class="book-copy">${paragraphs(b.paragraphs)}</div>
      </div>${posts(id)}</section>`;
    const heading=['incident','sacrifice','experiment'].includes(id)?'h3':'h2';
    const subtitle=b.subtitle?` <span class="subtitle">${escapeHTML(b.subtitle)}</span>`:'';
    return `<section id="volume-${id}" class="volume ${style}"><div class="pair book-spread">${artwork(b)}
      <div class="book-copy"><p class="meta">${b.kind}</p><${heading}>${b.title}${subtitle}</${heading}>
      ${paragraphs(b.paragraphs)}${references(b.links)}</div></div>${posts(id)}</section>`;
  };
  article.innerHTML=`<div class="heading pair"><h1>Книги</h1><div class="lead"><p>${s.lead}</p></div></div>
    <div class="cycle">
      ${volume('station','featured')}${volume('incident','reverse')}
      ${volume('sacrifice','planned')}${volume('experiment','planned')}${volume('game')}
    </div>
    ${volume('412','loop')}${volume('recipes','cookbook reverse')}
    ${volume('stories','stories')}${volume('belial','belial reverse')}
    <section id="volume-feed" class="episodica">
      <div class="pair">
        <div><p class="meta">Литературный проект</p><h2>Эпизодика</h2>
          ${link('Подписаться в Telegram',s.channel)}</div>
        <div class="project-text">${paragraphs(s.project)}</div>
      </div>
      ${posts('feed')}
    </section>`;
}

async function showPreview(section,key,hash) {
  home.hidden=true;
  article.hidden=false;
  article.dataset.section='preview';
  document.title='Предпросмотр — '+author;
  article.innerHTML='<p class="preview-info">Открываю черновик…</p>';
  window.scrollTo(0,0);
  try {
    const response = await fetch('/api/preview',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({section,key})});
    if (!response.ok) throw Error();
    const item = await response.json();
    if (article.dataset.section!=='preview' || (location.hash.slice(1)!==hash && location.hash!=='#top')) return;
    const label = section==='episodica'?'Эпизодика':'Журнал';
    const photo = item.previewImage ? '<img src="'+item.previewImage+'" alt="">' : '';
    article.innerHTML = `<p class="preview-info">${label} · Предпросмотр черновика</p>
      <div class="essay"><h1>${escapeHTML(item.title||'Без заголовка')}</h1>${photo}${item.html||''}</div>`;
  } catch {
    if (location.hash.slice(1)===hash) article.innerHTML='<p class="preview-info">Ссылка устарела. Откройте черновик в боте ещё раз.</p>';
  }
  document.dispatchEvent(new Event('pagechange'));
}

function updateClock() {
  const now = new Date();
  const moscow = new Intl.DateTimeFormat('ru-RU', {
    timeZone:'Europe/Moscow', hour:'2-digit', minute:'2-digit', hourCycle:'h23'
  }).format(now);
  const [h,m] = moscow.split(':').map(Number);
  const time = $('#moscow-time');
  time.textContent = moscow;
  time.dateTime = moscow;
  $('.clock .hour').style.transform = 'rotate(' + ((h % 12) * 30 + m * .5) + 'deg)';
  $('.clock .minute').style.transform = 'rotate(' + m * 6 + 'deg)';
  setTimeout(updateClock, (60 - now.getSeconds()) * 1000);
}

function makeContacts(s,lecture) {
  const {company,individual}=s;
  const subject=lecture?'?subject='+encodeURIComponent('Корпоративная лекция'):'';
  const copy=lines=>`<div class="contact-copy">${paragraphs(lines)}</div>`;
  return `<article class="contact-page">
    <header class="pair">
      <div><h1>${escapeHTML(s.title)}</h1>${copy(s.intro)}</div>
      ${picture(s.photo,s.alt,'contact-map')}
    </header>
    <div class="pair contact-options">
      <section id="contact-company">
        <h2>${escapeHTML(company.title)}</h2>
        ${copy(company.paragraphs)}
        <a class="contact-action" href="mailto:${escapeHTML(company.email)}${subject}">
          <span>${escapeHTML(company.email)} ${arrow('diagonal')}</span>
        </a>
      </section>
      <section>
        <h2>${escapeHTML(individual.title)}</h2>
        ${copy(individual.paragraphs)}
        <a class="contact-action" href="https://t.me/${escapeHTML(individual.username)}" target="_blank" rel="noopener">
          <span>${escapeHTML(individual.assistant)} ${arrow('diagonal')}</span>
          <span class="meta">@${escapeHTML(individual.username)}</span>
        </a>
      </section>
    </div>
  </article>`;
}

function highlight(page) {
  contents.querySelectorAll('[data-page]').forEach(a=>{
    if(a.dataset.page===page) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
}
function jumpTo(el) {
  el.setAttribute('tabindex','-1');
  el.focus({preventScroll:true});
  if(el.id==='top') window.scrollTo(0,0);
  else el.scrollIntoView({block:'start'});
}
// Храним положение ссылки в окне, чтобы вернуться к ней даже после смены ширины экрана.
function restoreCareer(position) {
  const source=document.getElementById(position.job)?.querySelector('a');
  if(!source) {
    window.scrollTo(0,position.y);
    return;
  }
  source.focus({preventScroll:true});
  window.scrollTo(0,window.scrollY+source.getBoundingClientRect().top-position.top);
}
function render(initial=false) {
  if(contents.open) closeMenu();
  const hash=location.hash.slice(1);
  let [route,slug]=hash.split('/');
  if(route==='preview') {
    nearPage?.disconnect();
    $('.site-footer').dataset.layout='inner';
    highlight('');
    showPreview(slug,hash.split('/')[2],hash);
    return;
  }
  let target='';
  if(['top','main'].includes(route)){
    target=route;
    route='';
  }
  if(!route) route=location.hostname===bureau?'practice':'home';
  if(route==='request') route='contacts';
  const lecture=route==='contacts' && slug==='lecture';
  if(lecture) target='contact-company';
  if(route==='projects') route='library';
  if(route==='work') { route='career'; slug=''; }
  if(route==='architecture') { route='archaeology'; slug='district'; }
  if(['music','painting'].includes(route)) { slug=route; route='arts'; }
  if(route==='arts' && slug==='painting') target='arts-painting';
  const s=sectionById.get(route);
  if(route==='career' && slug && (slug==='archaeology'||s.parts.some(job=>job.photo===slug))) target='job-'+slug;
  const era=route==='archaeology' && slug && s.eras.find(e=>e.id===slug || e.items?.some(i=>i.id===slug));
  const exhibit=era && era.items?.find(i=>i.id===slug);
  const book=route==='library' && books.find(b=>b.id===slug);
  const entry=(route==='notes'?entries:route==='library'?episodes:[]).find(n=>n.id===slug);
  const requested=/^page-\d+$/.test(slug||'')?Number(slug.slice(5)):1;
  const page=entry&&route==='notes'?Math.floor(entries.indexOf(entry)/pageSize)+1:
    Math.max(1,Math.min(requested,Math.ceil(entries.length/pageSize)));
  if(entry) target='entry-'+entry.id;
  else if(book||route==='library'&&slug==='feed') target='volume-'+slug;
  const key=lecture?'contacts/lecture':route==='notes'?'notes/page-'+page:s?s.id:'home';
  const changed=article.dataset.section!==key;
  $('.site-footer').dataset.layout=lecture?'contacts':['home','contacts'].includes(key)?key:'inner';
  article.dataset.section=key;
  home.hidden=key!=='home';
  article.hidden=!home.hidden;
  if(changed){
    if(route==='archaeology') makeArchive(s);
    else if(route==='notes') makeJournal(page);
    else if(route==='library') makeLibrary(s);
    else if(route==='arts') makeArts(s);
    else if(s) makeSpread(s,lecture);
    else article.innerHTML='';
  }
  const title=era?(exhibit||era).title+' — '+s.title:(entry||book||s)?.title;
  document.title=title?title+' — '+author:author;
  highlight(currentPage());
  if(era){
    const opened=showExhibit(era,exhibit);
    const row=document.getElementById('era-'+era.id);
    if(!opened && row.contains(document.activeElement)) return;
    target=row.id;
  }
  const el=target && document.getElementById(target);
  const position=route==='career' && window.history?.state?.careerPosition;
  preparePhotos(home.hidden?article:home,position?document.getElementById(position.job):el);
  if(!position && !el && (!initial || hash)) window.scrollTo(0,0);
  const focusPage=()=>{
    if(position) restoreCareer(position);
    else if(el) jumpTo(el);
    else if(!initial) $('#main').focus({preventScroll:true});
  };
  if(contents.open) contents.addEventListener('close',focusPage,{once:true});
  else focusPage();
  document.dispatchEvent(new Event('pagechange'));
}
menuButton.addEventListener('click',openMenu);
$('.close').addEventListener('click',closeMenu);
contents.addEventListener('cancel',e=>{
  e.preventDefault();
  closeMenu();
});
contents.addEventListener('close',()=>{
  if(contents.open) return;
  contents.classList.remove('menu-visible');
  menuButton.setAttribute('aria-expanded','false');
});
menuLinks.addEventListener('pointerover',e=>{
  const item=e.target.closest('[data-page]');
  if(!item || item===e.relatedTarget?.closest?.('[data-page]')) return;
  cancelPhotoChange();
  if(!contents.classList.contains('menu-visible')) return;
  // Пропускаем пункты, через которые мышь проходит по пути к нужной ссылке.
  if(e.pointerType==='mouse' && document.documentElement.classList.contains('motion')){
    photoTimer=setTimeout(()=>plate(item.dataset.page),80);
  } else plate(item.dataset.page);
});
menuLinks.addEventListener('pointerleave',cancelPhotoChange);
menuLinks.addEventListener('focusin',e=>{
  cancelPhotoChange();
  const item=e.target.closest('[data-page]');
  if(item) plate(item.dataset.page);
});
document.addEventListener('click',e=>{
  const copy=e.target.closest('button.post-link');
  if(copy) { copyPostLink(copy); return; }
  const a=e.target.closest('a');
  if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  if(contents.open) closeMenu();
  if(!a.getAttribute('href')?.startsWith('#')) return;
  const archiveLink=a.hash==='#architecture'||a.hash==='#archaeology'||a.hash.startsWith('#archaeology/');
  if(archiveLink && article.dataset.section==='career'){
    const job=a.closest('.job');
    if(job){
      e.preventDefault();
      const careerPosition={job:job.id,top:a.getBoundingClientRect().top,y:window.scrollY};
      history.replaceState({...history.state,careerPosition},'');
      history.pushState({fromCareer:true},'',a.hash);
      render();
      return;
    }
  }
  if(article.dataset.section==='archaeology'){
    if(a.hash==='#career/archaeology' && history.state?.fromCareer){
      e.preventDefault();
      history.back();
      return;
    }
    // Перелистывание внутри архива не добавляет шагов к обратному пути.
    if(archiveLink){
      e.preventDefault();
      if(a.closest('.archive-gallery')) a.focus({preventScroll:true});
      history.replaceState(history.state,'',a.hash);
      render();
      return;
    }
  }
  // Эти переходы не должны затирать адрес книги или записи.
  if(['#main','#top'].includes(a.hash)){
    e.preventDefault();
    jumpTo($(a.hash));
  } else if(a.hash===location.hash) {
    e.preventDefault();
    render();
  }
});
window.addEventListener('hashchange',()=>render());
buildHome();
updateClock();
render(true);
