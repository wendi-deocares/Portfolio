const scroller = document.getElementById('scroller');
const projects = document.getElementById('projects');
const track = document.getElementById('track');

const slides = [...track.querySelectorAll('.slide')];
const pages = [...document.querySelectorAll('.page')];
const FADE_MS = 400;
const MORPH_MS = 700;
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function anyPageOpen() {
  return pages.some(p => p.classList.contains('is-open'));
}

function activeIndex() {
  return slides.findIndex(s => s.classList.contains('is-active'));
}

function scrollToPanel(id) {
  const el = document.getElementById(id);
  animateScroll(scroller, el.offsetTop, 900);
}

function scrollAboutTo(id) {
  if (animating) return;
  const box = document.querySelector('.about__scroll');
  const target = document.getElementById(id);
  if (!box || !target) return;
  animateScroll(box, target.offsetTop, 900);
}

const panels = [...document.querySelectorAll('.panel')];

// panel rn
function panelIndex() {
  return Math.round(scroller.scrollTop / scroller.clientHeight);
}

function onFeatured() {
  return panelIndex() === panels.indexOf(projects);
}

function stepPanel(direction) {
  if (animating) return;
  const next = panels[panelIndex() + direction];
  if (next) scrollToPanel(next.id);
}

let animating = false;

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function animateScroll(box, targetTop, duration = 900, done) {
  if (reduceMotion) { box.scrollTop = targetTop; done && done(); return; }

  const start = box.scrollTop;
  const dist = targetTop - start;
  if (Math.abs(dist) < 1) { done && done(); return; }

  animating = true;
  box.style.scrollSnapType = 'none';
  box.style.scrollBehavior = 'auto';

  const t0 = performance.now();
  function frame(now) {
    const t = Math.min(1, (now - t0) / duration);
    box.scrollTop = start + dist * easeInOutCubic(t);
    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      box.style.scrollSnapType = '';
      box.style.scrollBehavior = '';
      animating = false;
      done && done();
    }
  }
  requestAnimationFrame(frame);
}

function scrollToCenter(box, item, behavior) {
  const b = box.getBoundingClientRect();
  const i = item.getBoundingClientRect();
  box.scrollTo({
    left: box.scrollLeft + (i.left + i.width / 2) - (b.left + b.width / 2),
    top: box.scrollTop + (i.top + i.height / 2) - (b.top + b.height / 2),
    behavior: behavior,
  });
}

function centerSlide(slide) {
  scrollToCenter(track, slide, 'smooth');
}

function stepSlide(direction) {
  const next = slides[activeIndex() + direction];
  if (!next) return false;
  centerSlide(next);
  return true;
}

//back
let cameFromApp = false;

function go(id, fromEl) {
  if (location.hash === '#' + id) return;
  if (pages.some(p => p.id === id)) cameFromApp = true;
  history.pushState(null, '', '#' + id);
  show(id, fromEl);
}

function goBack(fallbackId) {
  if (cameFromApp) {
    cameFromApp = false;
    history.back();                  
  } else {
    go(fallbackId);
  }
}

function show(id, fromEl) {
  id = id || 'home';
  const page = pages.find(p => p.id === id);
  if (page) {
    openPage(page, fromEl);
  } else {
    if (!morphClose(id)) closePages();     
    scrollToPanel(id);
  }
}

function closePages(except = null, delay = 0) {
  pages.forEach(p => {
    if (p !== except && p.classList.contains('is-open')) {
      setTimeout(() => p.classList.remove('is-open'), delay);
      setTimeout(() => resetPage(p), delay + MORPH_MS);
    }
  });
}

function setReading(page, on) {
  page.classList.toggle('is-reading', on);
  const hero = page.querySelector('.page__hero');
  const more = page.querySelector('.page__more');
  if (hero) hero.inert = on;
  if (more) more.inert = !on;
}

function setReading(page, on) {
  page.classList.toggle('is-reading', on);
  const hero = page.querySelector('.page__hero');
  const more = page.querySelector('.page__more');
  if (hero) hero.inert = on;
  if (more) {
    more.inert = !on;
    if (on) more.scrollTop = 0;       
  }
}

function setReading(page, on) {
  page.classList.toggle('is-reading', on);
  const hero = page.querySelector('.page__hero');
  const more = page.querySelector('.page__more');
  if (hero) hero.inert = on;
  if (more) {
    more.inert = !on;
    if (on) more.scrollTop = 0;   
  }
}

function resetPage(page) {
  setReading(page, false);

  const box = page.querySelector('.about__scroll');
  if (box) box.scrollTo({ top: 0, behavior: 'instant' });
  const cover = page.querySelector('.about__photo');
  if (cover) cover.classList.remove('is-revealed');

  // photos
  const rail = page.querySelector('.rail');
  if (rail) {
    const photos = rail.querySelectorAll('.photo');
    const start = rail.querySelector('.photo--main') || photos[Math.floor(photos.length / 2)];
    if (start) scrollToCenter(rail, start, 'instant');
  }
}

function morphSource(el) {
  if (!el) return null;
  if (el.classList.contains('sq')) return el;
  if (el.classList.contains('more__item')) return el.querySelector('.more__thumb');
  return null;
}

function openPage(page, fromEl) {
  if (page.classList.contains('is-open')) return;

  const square = morphSource(fromEl);
  if (square && !reduceMotion) {
    morphOpen(page, square);
  } else {
    page.classList.add('is-open');
    closePages(page, FADE_MS);
  }
}


//color
function morphOpen(page, square) {
  const r = square.getBoundingClientRect();
  const pageStyle = getComputedStyle(page);
  let endColor = pageStyle.backgroundColor;
  if (endColor === 'rgba(0, 0, 0, 0)' || endColor === 'transparent') {
    endColor = pageStyle.getPropertyValue('--page-bg-solid').trim() || endColor;
  }

  const ghost = document.createElement('div');
  ghost.className = 'ghost';
  ghost.innerHTML = square.innerHTML;
  Object.assign(ghost.style, {
    top: r.top + 'px',
    left: r.left + 'px',
    width: r.width + 'px',
    height: r.height + 'px',
    backgroundColor: getComputedStyle(square).backgroundColor,
  });
  document.body.appendChild(ghost);

  ghost.getBoundingClientRect();

  Object.assign(ghost.style, {
    top: '0px',
    left: '0px',
    width: window.innerWidth + 'px',
    height: window.innerHeight + 'px',
    backgroundColor: endColor,
    boxShadow: '0 0 0 rgba(0,0,0,0)',
  });
  const photo = ghost.querySelector('img');
  if (photo) photo.style.opacity = '0';

  setTimeout(() => {
    page.classList.add('is-instant', 'is-open');
    closePages(page);
    requestAnimationFrame(() => {
      ghost.remove();
      page.classList.remove('is-instant');
    });
  }, MORPH_MS);
}

function pageColor(page) {
  const cs = getComputedStyle(page);
  let c = cs.backgroundColor;
  if (c === 'rgba(0, 0, 0, 0)' || c === 'transparent') {
    c = cs.getPropertyValue('--page-bg-solid').trim() || c;
  }
  return c;
}

function morphClose(destId) {
  if (reduceMotion) return false;
  const page = pages.find(p => p.classList.contains('is-open'));
  if (!page) return false;

  const origin = document.querySelector(`.slide a[href="#${page.id}"], .more__item[href="#${page.id}"]`);
  const square = morphSource(origin);
  if (!square) return false;
  const panel = square.closest('.panel');
  if (!panel || panel.id !== destId) return false;
  const slide = square.closest('.slide');
  if (slide && !slide.classList.contains('is-active')) return false;

  const r = square.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return false;

  const ghost = document.createElement('div');
  ghost.className = 'ghost';
  ghost.innerHTML = square.innerHTML;
  Object.assign(ghost.style, {
    top: '0px',
    left: '0px',
    width: window.innerWidth + 'px',
    height: window.innerHeight + 'px',
    backgroundColor: pageColor(page),
    boxShadow: '0 0 0 rgba(0,0,0,0)',
  });
  const photo = ghost.querySelector('img');
  if (photo) {
    photo.style.opacity = '0';
    photo.style.transitionDelay = (MORPH_MS * 0.4) + 'ms';    
  }
  document.body.appendChild(ghost);

  page.classList.add('is-instant');
  page.classList.remove('is-open');
  requestAnimationFrame(() => page.classList.remove('is-instant'));
  setTimeout(() => resetPage(page), MORPH_MS);

  ghost.getBoundingClientRect();


  const sq = getComputedStyle(square);
  Object.assign(ghost.style, {
    top: r.top + 'px',
    left: r.left + 'px',
    width: r.width + 'px',
    height: r.height + 'px',
    backgroundColor: sq.backgroundColor,
    boxShadow: sq.boxShadow,
  });
  if (photo) photo.style.opacity = '1';

  setTimeout(() => ghost.remove(), MORPH_MS);
  return true;
}


//back
document.addEventListener('click', (e) => {
  if (e.target.closest('#globalBack')) {
    e.preventDefault();
    const open = pages.find(p => p.classList.contains('is-open'));
    if (!open) return;
    if (open.classList.contains('is-reading')) setReading(open, false);
    else goBack(open.dataset.back || 'projects');
    return;
  }
  const readMore = e.target.closest('.readmore');
    if (readMore) { setReading(readMore.closest('.page'), true); return; }
  const readLess = e.target.closest('.readless');
    if (readLess) { setReading(readLess.closest('.page'), false); return; }

  const hint = e.target.closest('.about__hint');
    if (hint) {
  const box = document.querySelector('.about__scroll');
    animateScroll(box, document.getElementById(hint.dataset.scroll).offsetTop, 900);
    return;
  }

  const backLink = e.target.closest('.page .back');
  if (backLink) {
    e.preventDefault();
    goBack(backLink.getAttribute('href').slice(1));
    return;
  }

  const photo = e.target.closest('.rail .photo');
  if (photo) scrollToCenter(photo.closest('.rail'), photo, 'smooth');

  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  e.preventDefault();

  const slide = link.closest('.slide');
  if (slide && !slide.classList.contains('is-active')) {
    centerSlide(slide);
    return;
  }

  go(link.getAttribute('href').slice(1), link);
});

window.addEventListener('popstate', () => show(location.hash.slice(1)));


//track
function setFeaturedColor(slide) {
  const link = slide.querySelector('a[href^="#"]');
  const page = link && document.getElementById(link.getAttribute('href').slice(1));
  const look = page ? getComputedStyle(page) : null;
  const pick = (name) => (look ? look.getPropertyValue(name).trim() : '');

  // data-bg / data-ink on the slide win, then the page's solid colour, then its normal colour
  const bg  = slide.dataset.bg  || pick('--page-bg-solid') || pick('--page-bg');
  const ink = slide.dataset.ink || pick('--page-ink');

  if (bg && !bg.includes('gradient')) document.documentElement.style.setProperty('--projects-ink', bg);
  else document.documentElement.style.removeProperty('--projects-ink');
  if (ink) document.documentElement.style.setProperty('--projects-bg', ink);
  else document.documentElement.style.removeProperty('--projects-ink');
}

const slideObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    entry.target.classList.toggle('is-active', entry.isIntersecting);
    if (entry.isIntersecting) setFeaturedColor(entry.target);
  });
}, { root: track, rootMargin: '0px -45% 0px -45%', threshold: 0 });
slides.forEach(s => slideObserver.observe(s));

document.querySelectorAll('.rail').forEach(rail => {
const BG_INK = { blue: 'cream', mint: 'ink', green: 'ink', cream: 'ink', ink: 'cream' };

function setPageColor(page, photo) {
  const bg = photo.dataset.bg;
  if (!bg) {                                     
    page.style.removeProperty('--page-bg');
    page.style.removeProperty('--page-ink');
    return;
  }
  const isName = bg in BG_INK;
  page.style.setProperty('--page-bg', isName ? `var(--${bg})` : bg);
  const ink = photo.dataset.ink || (isName ? BG_INK[bg] : null);
  if (ink) page.style.setProperty('--page-ink', ink in BG_INK ? `var(--${ink})` : ink);
  else page.style.removeProperty('--page-ink');
}

document.querySelectorAll('.rail').forEach(rail => {
  const page = rail.closest('.page');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      entry.target.classList.toggle('is-active', entry.isIntersecting);
      if (entry.isIntersecting) setPageColor(page, entry.target);
    });
  }, { root: rail, rootMargin: '-45%', threshold: 0 });
  rail.querySelectorAll('.photo').forEach(p => obs.observe(p));
});
});


// mouse
let wheelActive = false;
let wheelTimer;
scroller.addEventListener('wheel', (e) => {
  if (e.deltaY === 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

  const grid = e.target.closest('.more__grid');
  if (grid) {
    const canScroll = e.deltaY > 0
      ? grid.scrollTop + grid.clientHeight < grid.scrollHeight - 1
      : grid.scrollTop > 0;
    if (canScroll) return;
  }

  e.preventDefault();
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => { wheelActive = false; }, 120);
  if (wheelActive) return;
  wheelActive = true;

    const direction = e.deltaY > 0 ? 1 : -1;
  if (onFeatured()) {
    if (!stepSlide(direction)) stepPanel(direction);
  } else {
    stepPanel(direction);
  }
}, { passive: false });

document.addEventListener('keydown', (e) => {
  const openPageEl = pages.find(p => p.classList.contains('is-open'));
    if (openPageEl) {
    const reading = openPageEl.classList.contains('is-reading');
    const aboutScroll = openPageEl.querySelector('.about__scroll');
    if (e.key === 'Escape') {
      if (reading) setReading(openPageEl, false);
      else goBack(openPageEl.dataset.back || 'projects');
    } else if (e.key === 'ArrowDown' && !e.target.closest('.rail')) {
      if (aboutScroll) { e.preventDefault(); animateScroll(aboutScroll, document.getElementById('aboutMV').offsetTop, 900); }
      else if (!reading && openPageEl.querySelector('.readmore')) { e.preventDefault(); setReading(openPageEl, true); }
      else if (reading) { e.preventDefault(); openPageEl.querySelector('.page__more').scrollBy({ top: 80, behavior: 'smooth' }); }
    } else if (e.key === 'ArrowUp' && !e.target.closest('.rail')) {
      if (aboutScroll) { e.preventDefault(); animateScroll(aboutScroll, document.getElementById('aboutIntro').offsetTop, 900); }
      else if (reading) {
        e.preventDefault();
        const more = openPageEl.querySelector('.page__more');
        if (more.scrollTop <= 0) setReading(openPageEl, false);
        else more.scrollBy({ top: -80, behavior: 'smooth' });
      }
    }
    return;
  }
  if (e.key === 'ArrowDown') { e.preventDefault(); stepPanel(1); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); stepPanel(-1); }
  else if (onFeatured() && e.key === 'ArrowRight') stepSlide(1);
  else if (onFeatured() && e.key === 'ArrowLeft') stepSlide(-1);
});

const panelObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) document.body.dataset.panel = entry.target.id;
    if (entry.isIntersecting && !anyPageOpen()) {
      history.replaceState(null, '', '#' + entry.target.id);
    }
  });
}, { root: scroller, threshold: 0.6 });
document.querySelectorAll('.panel').forEach(p => panelObserver.observe(p));

const SLIDE_KEY = 'wd-portfolio-slide-v2';

let userMoved = false;
['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev =>
  window.addEventListener(ev, () => { userMoved = true; }, { passive: true, capture: true })
);


let startIndex = 2;
try {
  const saved = parseInt(sessionStorage.getItem(SLIDE_KEY), 10);
  if (slides[saved]) startIndex = saved;
} catch (err) {}

function placeAll() {
  if (userMoved) return;
  scrollToCenter(track, slides[startIndex], 'instant');
  document.querySelectorAll('.rail').forEach(rail => {
    const photos = rail.querySelectorAll('.photo');
    const start = rail.querySelector('.photo--main') || photos[Math.floor(photos.length / 2)];
    if (start) scrollToCenter(rail, start, 'instant');
  });
}

placeAll();
let tries = 0;
const placer = setInterval(() => {
  placeAll();
  if (++tries >= 20 || userMoved) clearInterval(placer);
}, 100);
window.addEventListener('load', placeAll);
if (document.fonts) document.fonts.ready.then(placeAll);

let saveTimer;
function saveSlide() {
  const i = activeIndex();
  if (userMoved && i >= 0) {
    try { sessionStorage.setItem(SLIDE_KEY, i); } catch (err) {}
  }
}
track.addEventListener('scroll', () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveSlide, 150);
});
window.addEventListener('pagehide', saveSlide);

const startId = location.hash.slice(1);
if (startId && startId !== 'home') {
  const target = document.getElementById(startId);
  if (pages.some(p => p.id === startId)) {
    projects.scrollIntoView({ behavior: 'instant' });
    show(startId);
  } else if (target && target.classList.contains('panel')) {
    target.scrollIntoView({ behavior: 'instant' });
  }
}

const aboutPhoto = document.querySelector('.about__photo');
if (aboutPhoto) {
  const hasMouse = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  aboutPhoto.addEventListener('click', () => {
    if (!hasMouse()) aboutPhoto.classList.toggle('is-revealed');
  });
  document.addEventListener('click', (e) => {
    if (!hasMouse() && !aboutPhoto.contains(e.target)) aboutPhoto.classList.remove('is-revealed');
  });
}

const contact = document.querySelector('.contact');
if (contact) {
  const contactBtn = contact.querySelector('.contact__btn');
  const touchOnly = () => window.matchMedia('(hover: none)').matches;
  contactBtn.addEventListener('click', () => {
    if (!touchOnly()) return;
    contactBtn.setAttribute('aria-expanded', contact.classList.toggle('is-open'));
  });
  document.addEventListener('click', (e) => {
    if (touchOnly() && !contact.contains(e.target)) {
      contact.classList.remove('is-open');
      contactBtn.setAttribute('aria-expanded', 'false');
    }
  });
  }
  
  if (contact) {
  contact.querySelectorAll('.contact__link').forEach(link => {
    link.addEventListener('click', () => {
      contact.classList.remove('is-open');
      link.blur();
    });
  });

  window.addEventListener('pageshow', () => {
    contact.classList.remove('is-open');
    if (contact.contains(document.activeElement)) document.activeElement.blur();
  });
}

const globalBack = document.getElementById('globalBack');
let backFrame = 0;
let lastBackColor = '';

function syncBack() {
  const open = pages.find(p => p.classList.contains('is-open'));
  globalBack.classList.toggle('is-visible', !!open);
  if (open) {
    const c = getComputedStyle(open).color;
    if (c !== lastBackColor) {
      globalBack.style.color = c;
      lastBackColor = c;
    }
    backFrame = requestAnimationFrame(syncBack);
  } else {
    backFrame = 0;
  }
}
function startBackSync() { if (!backFrame) backFrame = requestAnimationFrame(syncBack); }

pages.forEach(p => new MutationObserver(startBackSync)
  .observe(p, { attributes: true, attributeFilter: ['class'] }));
startBackSync();

const PHONE_LAYOUT = '(max-width: 720px), (max-aspect-ratio: 1/1)';

document.querySelectorAll('.rail').forEach(rail => {
  const holder = rail.closest('.page').querySelector('.detail__text');
  if (!holder) return;

  const bar = document.createElement('div');
  bar.className = 'rail-bar';
  bar.setAttribute('aria-hidden', 'true');
  const thumb = document.createElement('div');
  thumb.className = 'rail-bar__thumb';
  bar.appendChild(thumb);
  holder.appendChild(bar);

  const horizontal = () => window.matchMedia(PHONE_LAYOUT).matches;

  function metrics() {
    const h = horizontal();
    return {
      h,
      max: h ? rail.scrollWidth - rail.clientWidth : rail.scrollHeight - rail.clientHeight,
      view: h ? rail.clientWidth : rail.clientHeight,
      total: h ? rail.scrollWidth : rail.scrollHeight,
      scroll: h ? rail.scrollLeft : rail.scrollTop,
      track: h ? bar.clientWidth : bar.clientHeight,
      thumbLen: h ? thumb.offsetWidth : thumb.offsetHeight,
    };
  }

  function travel() {
    const photos = rail.querySelectorAll('.photo');
    if (photos.length < 2) return 0;
    const a = photos[0];
    const b = photos[photos.length - 1];
    return horizontal()
      ? (b.offsetLeft + b.offsetWidth / 2) - (a.offsetLeft + a.offsetWidth / 2)
      : (b.offsetTop + b.offsetHeight / 2) - (a.offsetTop + a.offsetHeight / 2);
  }

  function update() {
    const m = metrics();
    if (!m.track) return;
    const nothingToScroll = m.max <= 1 || travel() <= 1;
    bar.style.visibility = nothingToScroll ? 'hidden' : '';
    if (nothingToScroll) return;
    const size = Math.max(28, m.track * m.view / m.total);
    const pos = (m.scroll / m.max) * (m.track - size);
    if (m.h) {
      thumb.style.width = size + 'px';
      thumb.style.height = '';
      thumb.style.translate = pos + 'px 0';
    } else {
      thumb.style.height = size + 'px';
      thumb.style.width = '';
      thumb.style.translate = '0 ' + pos + 'px';
    }
  }

  rail.addEventListener('scroll', update, { passive: true });
  const watcher = new ResizeObserver(update);
  watcher.observe(rail);
  watcher.observe(holder);
  window.addEventListener('load', update);
  update();

  let dragging = false;
  let startPoint = 0;
  let startScroll = 0;
  const point = (e) => (horizontal() ? e.clientX : e.clientY);

  function scrollRailTo(value, smooth) {
    const behavior = smooth ? 'smooth' : 'auto';
    rail.scrollTo(horizontal() ? { left: value, behavior } : { top: value, behavior });
  }

  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    startPoint = point(e);
    startScroll = metrics().scroll;
    thumb.setPointerCapture(e.pointerId);
    rail.style.scrollSnapType = 'none';
    rail.style.scrollBehavior = 'auto';
    bar.classList.add('is-dragging');
  });

  thumb.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const m = metrics();
    const room = m.track - m.thumbLen;
    if (room <= 0) return;
    scrollRailTo(startScroll + (point(e) - startPoint) * (m.max / room), false);
  });

  function stopDrag() {
    if (!dragging) return;
    dragging = false;
    rail.style.scrollSnapType = ''; 
    rail.style.scrollBehavior = '';
    bar.classList.remove('is-dragging');
  }
  thumb.addEventListener('pointerup', stopDrag);
  thumb.addEventListener('pointercancel', stopDrag);
  thumb.addEventListener('lostpointercapture', stopDrag);

  bar.addEventListener('pointerdown', (e) => {
    if (e.target === thumb) return;
    const m = metrics();
    const room = m.track - m.thumbLen;
    if (room <= 0) return;
    const rect = bar.getBoundingClientRect();
    const along = point(e) - (m.h ? rect.left : rect.top) - m.thumbLen / 2;
    scrollRailTo(Math.min(1, Math.max(0, along / room)) * m.max, true);
  });
});

const aboutBox = document.querySelector('.about__scroll');
if (aboutBox) {
  let aboutWheelActive = false;
  let aboutWheelTimer;
  aboutBox.addEventListener('wheel', (e) => {
    if (e.deltaY === 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    e.preventDefault();
    clearTimeout(aboutWheelTimer);
    aboutWheelTimer = setTimeout(() => { aboutWheelActive = false; }, 120);
    if (aboutWheelActive || animating) return;
    aboutWheelActive = true;

    const screens = [...aboutBox.querySelectorAll('.about__screen')];
    const i = Math.round(aboutBox.scrollTop / aboutBox.clientHeight);
    const next = screens[i + (e.deltaY > 0 ? 1 : -1)];
    if (next) animateScroll(aboutBox, next.offsetTop, 900);
  }, { passive: false });
}

const loader = document.getElementById('loader');
if (loader) {
  const COLORS = ['#368ed8', '#9debd6', '#8fdd9d', '#fcffcf']; 
  const STEP_MS = 450;

  const skip = reduceMotion || (location.hash && location.hash !== '#home');

  if (skip) {
    loader.remove();
  } else {
    const pageLoaded = new Promise(resolve => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    }).then(() => (document.fonts ? document.fonts.ready : null));
    const loaded = Promise.race([pageLoaded, new Promise(resolve => setTimeout(resolve, 8000))]);

    function finish() {
      loader.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
      setTimeout(() => {
        loader.classList.add('is-done');
        setTimeout(() => loader.remove(), 700);
      }, STEP_MS);
    }

    let i = 0;
    const timer = setInterval(() => {
      i++;
      if (i < COLORS.length) {
        loader.style.backgroundColor = COLORS[i];
      } else {
        clearInterval(timer);
        loaded.then(finish);
      }
    }, STEP_MS);
  }
}