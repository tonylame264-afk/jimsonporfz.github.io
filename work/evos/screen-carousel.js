for (const carousel of document.querySelectorAll('.evos-carousel')) {
  const track = carousel.querySelector('.evos-carousel-track');
  const slides = Array.from(track.children);
  const captions = slides.map(slide => slide.querySelector('figcaption'));
  const controls = carousel.querySelector('.evos-carousel-controls');
  const previous = controls.querySelector('[data-direction="previous"]');
  const next = controls.querySelector('[data-direction="next"]');
  const count = controls.querySelector('.evos-carousel-count');
  const title = document.createElement('p');
  title.className = 'evos-carousel-title';
  const navigation = document.createElement('div');
  navigation.className = 'evos-carousel-navigation';
  navigation.append(previous, count, next);
  controls.append(title, navigation);
  let active = 0;
  let requested = null;
  let frame = 0;

  const position = index => slides[index].offsetLeft - slides[0].offsetLeft;

  function updateControls(index) {
    const caption = captions[index].textContent.trim();
    if (title.textContent !== caption) title.textContent = caption;
    previous.setAttribute('aria-disabled', String(index === 0));
    next.setAttribute('aria-disabled', String(index === slides.length - 1));
    const label = (index + 1) + ' / ' + slides.length;
    if (count.textContent !== label) count.textContent = label;
  }

  function sync() {
    frame = 0;
    const left = track.scrollLeft;
    active = slides.reduce((closest, slide, index) =>
      Math.abs(position(index) - left) < Math.abs(position(closest) - left) ? index : closest, 0);
    if (requested !== null && Math.abs(position(requested) - left) < 2) requested = null;
    updateControls(requested ?? active);
  }

  function move(direction) {
    const index = requested ?? active;
    const target = Math.max(0, Math.min(slides.length - 1, index + direction));
    if (target === index) return;
    requested = target;
    updateControls(target);
    track.scrollTo({
      left: position(target),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    });
  }

  track.addEventListener('scroll', () => {
    if (!frame) frame = requestAnimationFrame(sync);
  }, { passive: true });
  const releaseTarget = () => { requested = null; sync(); };
  track.addEventListener('scrollend', releaseTarget);
  track.addEventListener('pointerdown', releaseTarget, { passive: true });
  track.addEventListener('wheel', releaseTarget, { passive: true });
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  });
  previous.addEventListener('click', () => move(-1));
  next.addEventListener('click', () => move(1));
  window.addEventListener('resize', releaseTarget);
  sync();
  for (const caption of captions) caption.hidden = true;
  controls.hidden = false;
}
