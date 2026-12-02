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
  document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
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
  const next = panels[panelIndex() + direction];
  if (next) scrollToPanel(next.id);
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
    if (on) more.scrollTop = 0;            // always start at the top of the text
  }
}

function resetPage(page) {
  setReading(page, false);

  const box = page.querySelector('.about__scroll');
  if (box) box.scrollTo({ top: 0, behavior: 'instant' });
  const cover = page.querySelector('.about__photo');
  if (cover) cover.classList.remove('is-revealed');

  // Projects: the photo column goes back to its starting photo
  const rail = page.querySelector('.rail');
  if (rail) {
    const photos = rail.querySelectorAll('.photo');
    const start = rail.querySelector('.photo--main') || photos[Math.floor(photos.length / 2)];
    if (start) scrollToCenter(rail, start, 'instant');
  }
}

// Finds the square that should grow into the page: a carousel square (.sq),
// or the thumbnail inside a More Work item (.more__thumb).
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


// ---------- 4. THE COLOUR MORPH ----------
function morphOpen(page, square) {
  const r = square.getBoundingClientRect();
    // A gradient page has no background-color, so use its --page-bg-solid colour for the growing square.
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

// ---------- 4b. THE REVERSE MORPH: the page shrinks back into its square ----------
// A page's own colour. Gradient pages have no plain colour, so they use --page-bg-solid.
function pageColor(page) {
  const cs = getComputedStyle(page);
  let c = cs.backgroundColor;
  if (c === 'rgba(0, 0, 0, 0)' || c === 'transparent') {
    c = cs.getPropertyValue('--page-bg-solid').trim() || c;
  }
  return c;
}

// Returns true if it ran the animation. `destId` is where we are going (e.g. "projects").
function morphClose(destId) {
  if (reduceMotion) return false;
  const page = pages.find(p => p.classList.contains('is-open'));
  if (!page) return false;

  // Find the square this page grew out of, and check it is on screen at full size.
  const origin = document.querySelector(`.slide a[href="#${page.id}"], .more__item[href="#${page.id}"]`);
  const square = morphSource(origin);
  if (!square) return false;
  const panel = square.closest('.panel');
  if (!panel || panel.id !== destId) return false;
  const slide = square.closest('.slide');
  if (slide && !slide.classList.contains('is-active')) return false;

  const r = square.getBoundingClientRect();
  if (r.bottom < 0 || r.top > window.innerHeight || r.right < 0 || r.left > window.innerWidth) return false;

  // A full-screen copy in the page's colour...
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
    photo.style.transitionDelay = (MORPH_MS * 0.4) + 'ms';     // the picture fades in near the end
  }
  document.body.appendChild(ghost);

  // ...covers the page, so the page can disappear instantly underneath it.
  page.classList.add('is-instant');
  page.classList.remove('is-open');
  requestAnimationFrame(() => page.classList.remove('is-instant'));
  setTimeout(() => resetPage(page), MORPH_MS);

  ghost.getBoundingClientRect();                                // lets the browser register the start point

  // ...then shrinks back onto the square.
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


// ---------- 5. CLICKS ----------
document.addEventListener('click', (e) => {
    // The one Back button: on READ MORE it goes up first, otherwise it closes the page.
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
    document.getElementById(hint.dataset.scroll).scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  // "Back" on a project page or About returns to wherever it was opened from.
  const backLink = e.target.closest('.page .back');
  if (backLink) {
    e.preventDefault();
    goBack(backLink.getAttribute('href').slice(1));
    return;
  }

  // A photo in a project's photo column that is not in the middle glides to the middle.
  const photo = e.target.closest('.rail .photo');
  if (photo) scrollToCenter(photo.closest('.rail'), photo, 'smooth');

  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  e.preventDefault();

  // A square that is NOT in the middle just slides to the middle. It does not open.
  const slide = link.closest('.slide');
  if (slide && !slide.classList.contains('is-active')) {
    centerSlide(slide);
    return;
  }

  go(link.getAttribute('href').slice(1), link);
});

window.addEventListener('popstate', () => show(location.hash.slice(1)));


// ---------- 6. WHICH SLIDE / PHOTO IS IN THE MIDDLE? ----------
// The carousel: a thin strip in the middle of the track.
// Colour the Featured panel like the project page of the square in the middle.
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

// The photo columns on the project pages: same idea. -45% on all sides leaves a small
// box in the middle, so it works for the up/down column AND the sideways phone layout.
document.querySelectorAll('.rail').forEach(rail => {// Palette names you can use in data-bg, and the text colour that reads well on each one.
const BG_INK = { blue: 'cream', mint: 'ink', green: 'ink', cream: 'ink', ink: 'cream' };

// Change the page colour to match the photo in the middle.
function setPageColor(page, photo) {
  const bg = photo.dataset.bg;
  if (!bg) {                                       // no colour given: go back to the page's normal theme colour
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

// The photo columns on the project pages: the photo in the middle gets "is-active"
// and the page takes on that photo's colour.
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


// ---------- 7. MOUSE WHEEL AND KEYBOARD ----------
let wheelActive = false;
let wheelTimer;
scroller.addEventListener('wheel', (e) => {
  if (e.deltaY === 0 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

  // Inside the More Work grid: let the grid scroll itself while it still can.
  const grid = e.target.closest('.more__grid');
  if (grid) {
    const canScroll = e.deltaY > 0
      ? grid.scrollTop + grid.clientHeight < grid.scrollHeight - 1   // room left below
      : grid.scrollTop > 0;                                          // room left above
    if (canScroll) return;     // let the browser scroll the grid
  }

  e.preventDefault();
  clearTimeout(wheelTimer);
  wheelTimer = setTimeout(() => { wheelActive = false; }, 120);
  if (wheelActive) return;
  wheelActive = true;

    const direction = e.deltaY > 0 ? 1 : -1;
  if (onFeatured()) {
    if (!stepSlide(direction)) stepPanel(direction);   // after the last slide, scroll on to the next panel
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
      if (aboutScroll) { e.preventDefault(); document.getElementById('aboutMV').scrollIntoView({ behavior: 'smooth' }); }
      else if (!reading && openPageEl.querySelector('.readmore')) { e.preventDefault(); setReading(openPageEl, true); }
      else if (reading) { e.preventDefault(); openPageEl.querySelector('.page__more').scrollBy({ top: 80, behavior: 'smooth' }); }
    } else if (e.key === 'ArrowUp' && !e.target.closest('.rail')) {
      if (aboutScroll) { e.preventDefault(); document.getElementById('aboutIntro').scrollIntoView({ behavior: 'smooth' }); }
      else if (reading) {
        e.preventDefault();
        const more = openPageEl.querySelector('.page__more');
        if (more.scrollTop <= 0) setReading(openPageEl, false);              // at the top: go back to the photos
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


// ---------- 8. KEEP THE ADDRESS BAR IN SYNC WHILE SCROLLING ----------
const panelObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) document.body.dataset.panel = entry.target.id;
    if (entry.isIntersecting && !anyPageOpen()) {
      history.replaceState(null, '', '#' + entry.target.id);
    }
  });
}, { root: scroller, threshold: 0.6 });
document.querySelectorAll('.panel').forEach(p => panelObserver.observe(p));


// ---------- 9. START-UP: MIDDLE SLIDE + REMEMBER POSITION ----------
const SLIDE_KEY = 'wd-portfolio-slide-v2';

// Becomes true the moment the visitor touches anything. After that we never reposition.
let userMoved = false;
['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev =>
  window.addEventListener(ev, () => { userMoved = true; }, { passive: true, capture: true })
);

// Which slide to start on: the one saved last time, otherwise the middle one.
let startIndex = Math.floor(slides.length / 2);
try {
  const saved = parseInt(localStorage.getItem(SLIDE_KEY), 10);
  if (slides[saved]) startIndex = saved;
} catch (err) { /* storage blocked: just use the middle */ }

function placeAll() {
  if (userMoved) return;
  scrollToCenter(track, slides[startIndex], 'instant');
  document.querySelectorAll('.rail').forEach(rail => {
    const photos = rail.querySelectorAll('.photo');
    const start = rail.querySelector('.photo--main') || photos[Math.floor(photos.length / 2)];
    if (start) scrollToCenter(rail, start, 'instant');
  });
}

// Fonts, images and the browser's snapping can all move things after the first jump,
// so keep re-centering every 100ms for the first 2 seconds (stops as soon as you touch anything).
placeAll();
let tries = 0;
const placer = setInterval(() => {
  placeAll();
  if (++tries >= 20 || userMoved) clearInterval(placer);
}, 100);
window.addEventListener('load', placeAll);
if (document.fonts) document.fonts.ready.then(placeAll);

// Remember the slide in the middle (saved shortly after scrolling stops).
let saveTimer;
function saveSlide() {
  const i = activeIndex();
  if (userMoved && i >= 0) {
    try { localStorage.setItem(SLIDE_KEY, i); } catch (err) {}
  }
}
track.addEventListener('scroll', () => {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveSlide, 150);
});
window.addEventListener('pagehide', saveSlide);

// A link like Portfolio.html#projects or #tekno opens the right place straight away.
const startId = location.hash.slice(1);
if (startId && startId !== 'home') {
  const target = document.getElementById(startId);
  if (pages.some(p => p.id === startId)) {
    projects.scrollIntoView({ behavior: 'instant' });   // Featured sits behind a project page
    show(startId);
  } else if (target && target.classList.contains('panel')) {
    target.scrollIntoView({ behavior: 'instant' });     // Featured or More
  }
}

// ---------- 10. ABOUT PHOTO: TAP TO REVEAL ON TOUCH SCREENS ----------
// A mouse uses :hover in the CSS. A phone has no hover, so a tap toggles the reveal instead.
const aboutPhoto = document.querySelector('.about__photo');
if (aboutPhoto) {
  const hasMouse = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  aboutPhoto.addEventListener('click', () => {
    if (!hasMouse()) aboutPhoto.classList.toggle('is-revealed');      // tap to open, tap again to close
  });
  document.addEventListener('click', (e) => {
    if (!hasMouse() && !aboutPhoto.contains(e.target)) aboutPhoto.classList.remove('is-revealed');   // tap anywhere else to close
  });
}

// ---------- 11. CONTACT FOOTER: TAP TO OPEN ON TOUCH SCREENS ----------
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
  // After pressing a social link, close the panel and drop focus, so it is shut when you come back.
  }
  
  if (contact) {
  contact.querySelectorAll('.contact__link').forEach(link => {
    link.addEventListener('click', () => {
      contact.classList.remove('is-open');
      link.blur();
    });
  });

  // Coming back to the tab (or the browser's back button) always finds the panel closed.
  window.addEventListener('pageshow', () => {
    contact.classList.remove('is-open');
    if (contact.contains(document.activeElement)) document.activeElement.blur();
  });
}

// ---------- 12. ONE BACK BUTTON FOR EVERY HIDDEN PAGE ----------
// Shows while a page is open and copies that page's text colour (even while it fades or turns dark).
const globalBack = document.getElementById('globalBack');
let backFrame = 0;

function syncBack() {
  const open = pages.find(p => p.classList.contains('is-open'));
  globalBack.classList.toggle('is-visible', !!open);
  if (open) {
    globalBack.style.color = getComputedStyle(open).color;
    backFrame = requestAnimationFrame(syncBack);
  } else {
    backFrame = 0;
  }
}
function startBackSync() { if (!backFrame) backFrame = requestAnimationFrame(syncBack); }

pages.forEach(p => new MutationObserver(startBackSync).observe(p, { attributes: true, attributeFilter: ['class'] }));
startBackSync();

// ---------- 13. THE PHOTO COLUMN'S OWN SCROLLBAR ----------
// Desktop: a thin vertical bar next to the title. Phones: a thin horizontal bar above the text.
// The moving part follows how far the photo column has scrolled, and can be dragged.
const PHONE_LAYOUT = '(max-width: 720px), (max-aspect-ratio: 1/1)';   // same as the CSS breakpoint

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

  // Everything below works out the numbers for whichever direction is in use.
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
    // How far the column really travels: from the first photo centred to the last photo centred.
  // (The empty spacers at the ends are ignored, so one photo = nothing to scroll.)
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
    bar.style.visibility = nothingToScroll ? 'hidden' : '';  // nothing to scroll: hide the bar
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

  // ----- Make the bar interactive -----
  let dragging = false;
  let startPoint = 0;
  let startScroll = 0;
  const point = (e) => (horizontal() ? e.clientX : e.clientY);

  function scrollRailTo(value, smooth) {
    const behavior = smooth ? 'smooth' : 'auto';
    rail.scrollTo(horizontal() ? { left: value, behavior } : { top: value, behavior });
  }

  // Drag the moving part
  thumb.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dragging = true;
    startPoint = point(e);
    startScroll = metrics().scroll;
    thumb.setPointerCapture(e.pointerId);     // keep following the finger or mouse even if it leaves the bar
    rail.style.scrollSnapType = 'none';       // no snapping while dragging...
    rail.style.scrollBehavior = 'auto';       // ...and no gliding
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
    rail.style.scrollSnapType = '';           // snapping comes back, so the column settles on a photo
    rail.style.scrollBehavior = '';
    bar.classList.remove('is-dragging');
  }
  thumb.addEventListener('pointerup', stopDrag);
  thumb.addEventListener('pointercancel', stopDrag);
  thumb.addEventListener('lostpointercapture', stopDrag);

  // Tap or click anywhere on the track: glide there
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

// ---------- 14. LOADING ANIMATION ----------
// Steps through the colours, ends on the page's own colour, then fades out.
const loader = document.getElementById('loader');
if (loader) {
  const COLORS = ['#368ed8', '#9debd6', '#8fdd9d', '#fcffcf'];   // add, remove or reorder colours here
  const STEP_MS = 450;                                            // how long each colour stays

  // Skip it for visitors who prefer less motion, or who open a link straight to a project or About.
  const skip = reduceMotion || (location.hash && location.hash !== '#home');

  if (skip) {
    loader.remove();
  } else {
    // "Loaded" = the page, its images and its fonts have arrived (but never wait more than 8 seconds).
    const pageLoaded = new Promise(resolve => {
      if (document.readyState === 'complete') resolve();
      else window.addEventListener('load', resolve, { once: true });
    }).then(() => (document.fonts ? document.fonts.ready : null));
    const loaded = Promise.race([pageLoaded, new Promise(resolve => setTimeout(resolve, 8000))]);

    function finish() {
      // Last colour: the real page colour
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
        loaded.then(finish);               // waits here if the page is still loading
      }
    }, STEP_MS);
  }
}