const header = document.querySelector('header');
const toggle = document.querySelector('#toggle');
const menu = document.querySelector('#menu');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  toggle.textContent = open ? 'Закрыть' : 'Меню';
  toggle.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
header.querySelector('.brand').addEventListener('click', () => setMenu(false));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const sections = [...document.querySelectorAll('main section[id]')];
function syncNavigation() {
  header.classList.toggle('scrolled', window.scrollY > 0);
  let current = sections[0];
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= header.offsetHeight + 80) current = section;
  }
  if (Math.ceil(window.innerHeight + scrollY) >= document.documentElement.scrollHeight) current = sections.at(-1);
  for (const link of menu.querySelectorAll('a')) {
    if (link.hash === '#' + current.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', syncNavigation, {passive:true});
window.addEventListener('resize', syncNavigation);
syncNavigation();

const shots = [...document.querySelectorAll('.shot')];
const viewer = document.querySelector('.viewer');
const preview = viewer.querySelector('img');
const count = viewer.querySelector('output');
const viewerCaption = viewer.querySelector('.viewer-caption');
const viewerImage = viewer.querySelector('img');
let swipeStart;
viewerImage.addEventListener('touchstart', event => {
  swipeStart = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
viewerImage.addEventListener('touchcancel', () => { swipeStart = null; });
viewerImage.addEventListener('touchend', event => {
  if (!swipeStart) return;
  const dx = event.changedTouches[0].clientX - swipeStart.clientX;
  const dy = event.changedTouches[0].clientY - swipeStart.clientY;
  swipeStart = null;
  if (Math.abs(dx) >= 45 && Math.abs(dx) > Math.abs(dy) * 1.4) showShot(currentShot + (dx < 0 ? 1 : -1));
}, {passive: true});

let currentShot = 0;
function showShot(index) {
  currentShot = (index + shots.length) % shots.length;
  const image = shots[currentShot].querySelector('img');
  preview.src = image.src;
  preview.alt = image.alt;
  viewerCaption.textContent = image.alt;
  count.textContent = (currentShot + 1) + ' / ' + shots.length;
}
shots.forEach((shot, index) => {
  shot.addEventListener('click', () => {
    showShot(index);
    viewer.showModal();
  });
});


viewer.querySelector('.prev').onclick = () => showShot(currentShot - 1);
viewer.querySelector('.next').onclick = () => showShot(currentShot + 1);
viewer.querySelector('.close').onclick = () => viewer.close();
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showShot(currentShot - 1);
  if (event.key === 'ArrowRight') showShot(currentShot + 1);
});



const work = document.querySelector('#work');
const slideFrame = work.querySelector('#work-slides');
const workSlides = [...slideFrame.children];
const workDots = [...work.querySelectorAll('.work-dots button')];
const workPrev = work.querySelector('.work-arrow--prev');
const workNext = work.querySelector('.work-arrow--next');
const workStatus = work.querySelector('.work-status');
const workPlayback = work.querySelector('.work-playback');
const reducedGalleryMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let currentSlide = 0;
let slideAnimation;
let galleryTouch;
let workInView = false;
let playbackPaused = reducedGalleryMotion.matches;
let playbackTimer;

function preloadWorkSlide(index) {
  const slide = workSlides[index];
  for (const image of slide.querySelectorAll('img')) image.loading = 'eager';
}

function scheduleWorkPlayback() {
  clearTimeout(playbackTimer);
  if (playbackPaused || !workInView || document.hidden || viewer.open ||
      slideFrame.contains(document.activeElement)) return;
  playbackTimer = setTimeout(() => showSlide(currentSlide + 1, false), 6000);
}

function updateWorkPlayback() {
  workPlayback.toggleAttribute('data-paused', playbackPaused);
  workPlayback.setAttribute('aria-label',
    playbackPaused ? 'Запустить автопрокрутку' : 'Приостановить автопрокрутку');
  scheduleWorkPlayback();
}

function showSlide(index, announce = true) {
  const nextIndex = (index + workSlides.length) % workSlides.length;
  if (nextIndex === currentSlide) {
    scheduleWorkPlayback();
    return;
  }

  const outgoing = workSlides[currentSlide];
  const incoming = workSlides[nextIndex];
  if (outgoing.contains(document.activeElement)) {
    workDots[nextIndex].focus({preventScroll: true});
  }
  slideAnimation?.cancel();
  preloadWorkSlide(nextIndex);
  for (const slide of workSlides) {
    slide.hidden = slide !== incoming && slide !== outgoing;
    slide.inert = slide !== incoming;
  }
  workDots[currentSlide].removeAttribute('aria-current');
  workDots[nextIndex].setAttribute('aria-current', 'true');
  if (announce) workStatus.textContent = incoming.getAttribute('aria-label');
  currentSlide = nextIndex;
  preloadWorkSlide((currentSlide + 1) % workSlides.length);
  scheduleWorkPlayback();

  if (reducedGalleryMotion.matches) {
    outgoing.hidden = true;
    return;
  }
  const fade = incoming.animate({opacity: [0, 1]}, {duration: 650, easing: 'ease-in-out'});
  slideAnimation = fade;
  fade.onfinish = () => {
    if (slideAnimation !== fade) return;
    outgoing.hidden = true;
    slideAnimation = undefined;
  };
}

workPrev.hidden = false;
workNext.hidden = false;
work.querySelector('.work-dots').hidden = false;
workPlayback.hidden = false;
updateWorkPlayback();
workPlayback.addEventListener('click', () => {
  playbackPaused = !playbackPaused;
  updateWorkPlayback();
});
reducedGalleryMotion.addEventListener('change', event => {
  if (event.matches) playbackPaused = true;
  updateWorkPlayback();
});
new IntersectionObserver(([entry]) => {
  workInView = entry.isIntersecting;
  if (workInView) preloadWorkSlide((currentSlide + 1) % workSlides.length);
  scheduleWorkPlayback();
}, {threshold: .25}).observe(slideFrame);
document.addEventListener('visibilitychange', scheduleWorkPlayback);
slideFrame.addEventListener('focusin', scheduleWorkPlayback);
slideFrame.addEventListener('focusout', () => queueMicrotask(scheduleWorkPlayback));
viewer.addEventListener('close', scheduleWorkPlayback);
new MutationObserver(scheduleWorkPlayback).observe(viewer, {attributes: true, attributeFilter: ['open']});
workPrev.addEventListener('click', () => showSlide(currentSlide - 1));
workNext.addEventListener('click', () => showSlide(currentSlide + 1));
workDots.forEach((dot, index) => dot.addEventListener('click', () => showSlide(index)));
work.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  if (event.key === 'Home') showSlide(0);
  else if (event.key === 'End') showSlide(workSlides.length - 1);
  else showSlide(currentSlide + (event.key === 'ArrowRight' ? 1 : -1));
});

slideFrame.addEventListener('touchstart', event => {
  galleryTouch = event.touches.length === 1 ? event.touches[0] : null;
}, {passive: true});
slideFrame.addEventListener('touchcancel', () => { galleryTouch = null; });
slideFrame.addEventListener('touchend', event => {
  if (!galleryTouch) return;
  const dx = event.changedTouches[0].clientX - galleryTouch.clientX;
  const dy = event.changedTouches[0].clientY - galleryTouch.clientY;
  galleryTouch = null;
  if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy) * 1.4) return;
  if (event.cancelable) event.preventDefault();
  showSlide(currentSlide + (dx < 0 ? 1 : -1));
}, {passive: false});

const ribbonObserver = new IntersectionObserver(entries => {
  for (const entry of entries) entry.target.classList.toggle('in-view', entry.isIntersecting);
});
document.querySelectorAll('.ribbon').forEach(ribbon => ribbonObserver.observe(ribbon));

const giftPreview = document.querySelector('.gift-preview');
const giftValue = giftPreview.querySelector('.gift-value');
const giftOptions = [...giftPreview.querySelectorAll('[data-value]')];
for (const option of giftOptions) {
  option.addEventListener('click', () => {
    if (option.getAttribute('aria-pressed') === 'true') return;
    for (const button of giftOptions) button.setAttribute('aria-pressed', String(button === option));
    giftValue.textContent = option.textContent;
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      giftValue.getAnimations().forEach(animation => animation.cancel());
      giftValue.animate([{opacity: .35, transform: 'translateY(4px)'}, {opacity: 1, transform: 'translateY(0)'}], {duration: 240, easing: 'ease-out'});
    }
  });
}
giftPreview.addEventListener('toggle', () => {
  giftPreview.querySelector('summary').textContent = giftPreview.open ? 'Скрыть сертификат' : 'Посмотреть сертификат';
});

const services = document.querySelector('#service-catalog');
const servicesFrame = services.parentElement;
const servicesToggle = document.querySelector('.service-catalog-toggle');
const serviceColumns = [...services.querySelectorAll('.service-column')];
const serviceRows = [...services.querySelectorAll('.service-details')];
const singleServiceColumn = window.matchMedia('(max-width: 720px)');
let servicesAnimation;

function syncServicePreview() {
  const preview = singleServiceColumn.matches
    ? serviceRows.slice(0, 2)
    : serviceColumns.flatMap(column => [...column.children].slice(0, 2));
  const expanded = servicesToggle.getAttribute('aria-expanded') === 'true';
  const top = services.getBoundingClientRect().top;
  const height = Math.max(...preview.map(row => row.getBoundingClientRect().bottom - top));
  servicesFrame.style.setProperty('--service-preview-height', height + 'px');
  for (const row of serviceRows) {
    const overflow = !preview.includes(row);
    row.dataset.catalogOverflow = String(overflow);
    row.inert = !expanded && overflow;
  }
  return height;
}

syncServicePreview();
servicesFrame.dataset.expanded = 'false';
servicesToggle.hidden = false;
const serviceResize = new ResizeObserver(syncServicePreview);
for (const element of [services, ...serviceRows]) serviceResize.observe(element);
for (const column of serviceColumns) {
  [...column.children].forEach((row, index) => {
    row.style.setProperty('--service-row-delay', Math.min(140, Math.max(0, index - 2) * 32) + 'ms');
  });
}
singleServiceColumn.addEventListener('change', syncServicePreview);

let serviceScrollFrame;
let serviceScrollAnchor;

function stopServiceScrollSync() {
  cancelAnimationFrame(serviceScrollFrame);
  serviceScrollAnchor = undefined;
  document.documentElement.classList.remove('service-scroll-sync');
}

function alignServiceToggle() {
  const offset = servicesToggle.getBoundingClientRect().top - serviceScrollAnchor;
  if (Math.abs(offset) > .5) window.scrollBy({top: offset, behavior: 'instant'});
}

function trackServiceToggle() {
  alignServiceToggle();
  serviceScrollFrame = requestAnimationFrame(trackServiceToggle);
}

window.addEventListener('wheel', stopServiceScrollSync, {passive: true});
window.addEventListener('touchstart', stopServiceScrollSync, {passive: true});

servicesToggle.addEventListener('click', () => {
  const expanded = servicesToggle.getAttribute('aria-expanded') === 'false';
  const currentHeight = servicesFrame.getBoundingClientRect().height;
  const buttonTop = servicesToggle.getBoundingClientRect().top;
  servicesAnimation?.cancel();
  stopServiceScrollSync();
  servicesFrame.classList.toggle('is-animating', !reducedGalleryMotion.matches);
  servicesToggle.setAttribute('aria-expanded', String(expanded));
  servicesToggle.querySelector('span').textContent = expanded ? 'Свернуть каталог' : 'Все услуги';
  servicesFrame.dataset.expanded = String(expanded);
  const previewHeight = syncServicePreview();
  const nextHeight = expanded ? services.getBoundingClientRect().height : previewHeight;
  const headerBottom = header.getBoundingClientRect().bottom;
  if (!expanded && buttonTop >= headerBottom && buttonTop < window.innerHeight &&
      buttonTop - (currentHeight - nextHeight) < headerBottom) {
    serviceScrollAnchor = buttonTop;
    document.documentElement.classList.add('service-scroll-sync');
  }
  if (serviceScrollAnchor !== undefined) alignServiceToggle();

  if (reducedGalleryMotion.matches || Math.abs(nextHeight - currentHeight) < 1) {
    servicesFrame.classList.remove('is-animating');
    stopServiceScrollSync();
    return;
  }
  servicesAnimation = servicesFrame.animate({height: [currentHeight + 'px', nextHeight + 'px']}, {
    duration: Math.min(850, 430 + Math.abs(nextHeight - currentHeight) * .2),
    easing: 'cubic-bezier(.25, .6, .28, 1)'
  });
  if (serviceScrollAnchor !== undefined) trackServiceToggle();
  servicesAnimation.onfinish = () => {
    servicesAnimation = undefined;
    servicesFrame.classList.remove('is-animating');
    if (serviceScrollAnchor !== undefined) alignServiceToggle();
    stopServiceScrollSync();
  };
});


const contactMapFrame = document.querySelector('#contact-map-frame');
const contactZoom = document.querySelector('.contact-map-zoom');
const contactZoomRange = contactZoom.querySelector('input');
const contactZoomIn = contactZoom.querySelector('.contact-zoom-in');
const contactZoomOut = contactZoom.querySelector('.contact-zoom-out');
const contactMapImage = contactMapFrame.querySelector('img');
const minContactZoom = Number(contactZoomRange.min);
const maxContactZoom = Number(contactZoomRange.max);


function updateContactZoomButtons() {
  const level = contactZoomRange.valueAsNumber;
  contactZoomIn.disabled = level >= maxContactZoom;
  contactZoomOut.disabled = level <= minContactZoom;
}

function applyContactZoom() {
  updateContactZoomButtons();
  contactMapImage.src = 'images/contact-map-' + contactZoomRange.value + '.jpg';
}
contactZoomIn.addEventListener('click', () => {
  contactZoomRange.stepUp();
  applyContactZoom();
});
contactZoomOut.addEventListener('click', () => {
  contactZoomRange.stepDown();
  applyContactZoom();
});
contactZoomRange.addEventListener('input', updateContactZoomButtons);
contactZoomRange.addEventListener('change', applyContactZoom);
updateContactZoomButtons();
contactZoom.hidden = false;

if (performance.getEntriesByType('navigation')[0]?.type !== 'back_forward') {
  if (location.hash === '#contacts') {
    const startUrl = new URL(location.href);
    startUrl.hash = '';
    history.replaceState(history.state, '', startUrl);
  }
  if (!location.hash) history.scrollRestoration = 'manual';
  window.addEventListener('pageshow', () => {
    if (!location.hash) {
      window.scrollTo({top: 0, behavior: 'instant'});
      return;
    }
    const target = document.getElementById(location.hash.slice(1));
    target?.scrollIntoView({behavior: 'instant'});
  }, {once: true});
}