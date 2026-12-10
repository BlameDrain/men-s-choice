(() => {
  const section = document.querySelector('#team');
  const track = section.querySelector('.team');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let timer, animation;
  let visible = false;
  function sync() {
    clearInterval(timer);
    if (visible && !motion.matches && !document.hidden && !track.querySelector('details[open], :focus-within'))
      timer = setInterval(() => move(1), 7000);
  }
  function move(direction) {
    animation?.cancel();
    for (const details of track.querySelectorAll('details[open]')) details.open = false;
    const step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    if (direction > 0) track.append(track.firstElementChild);
    else track.prepend(track.lastElementChild);
    // Keep the outgoing portrait visible until the next card slides into place.
    const extra = (direction > 0 ? track.lastElementChild : track.firstElementChild).cloneNode(true);
    extra.inert = true;
    extra.setAttribute('aria-hidden', 'true');
    extra.classList.add('outgoing');
    extra.style.left = direction > 0 ? -step + 'px' : track.children.length * step + 'px';
    if (!motion.matches) {
      track.append(extra);
      animation = track.animate([{transform:'translateX(' + direction * step + 'px)'},{transform:'translateX(0)'}], {duration:420,easing:'ease-out'});
      animation.onfinish = () => extra.remove();
      animation.oncancel = () => extra.remove();
    }
    updateVisibility();
    sync();
  }
  function updateVisibility() {
    const count = Number(getComputedStyle(section).getPropertyValue('--visible'));
    [...track.children].forEach((card, index) => card.inert = card.classList.contains('outgoing') || index >= count);
  }
  function manual(direction) {
    if (animation?.playState === 'running') return;
    track.querySelector('.outgoing')?.remove();
    move(direction);
  }
  section.querySelector('[data-prev]').onclick = () => manual(-1);
  section.querySelector('[data-next]').onclick = () => manual(1);
  track.addEventListener('toggle', sync, true);
  track.addEventListener('focusin', sync);
  track.addEventListener('focusout', () => queueMicrotask(sync));
  motion.addEventListener('change', sync);
  document.addEventListener('visibilitychange', sync);
  new ResizeObserver(updateVisibility).observe(section);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(section);
  sync();
})();