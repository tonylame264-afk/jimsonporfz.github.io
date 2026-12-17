(() => {
  if (!('IntersectionObserver' in window) || !Element.prototype.animate) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches) return;

  const isCaseStudy = Boolean(document.querySelector('.layout article .chapter'));
  const selector = [
    '.case-study-details > div',
    '.layout article .chapter > h2:first-of-type',
    '.layout article .case-module > h3:first-of-type',
    '.layout article .chapter > p',
    '.layout article .case-module > p',
    '.layout article .case-reading-opening',
    '.layout article .case-reading-group > p:first-of-type',
    '.layout article .chapter > .ingage-section-note',
    '.next-projects > h2',
    '.next-project-grid .next-project',
    'main.wrap > section:not(.hero) > h2',
    'main.wrap > section:not(.hero) > header',
    '.project-heading > :is(h1,h2)',
    '.practice > :is(h2,header)',
    '.approach > :is(h2,header)',
    '.skills-section > :is(h2,header)',
    '.about-section > :is(h2,header)',
    '.portfolio-outro :is(h2,h3)',
    '.working-principles :is(h2,h3)'
  ].join(',');

  const activeAnimations = new Set();
  const observer = new IntersectionObserver(entries => {
    const groupDelays = new Map();
    const visible = entries.filter(entry => entry.isIntersecting)
      .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    for (const entry of visible) {
      const target = entry.target;
      observer.unobserve(target);
      if (reducedMotion.matches || target.closest('[hidden], [inert]')) continue;
      if (target.matches(':focus-within, :target')) continue;

      const heading = target.matches('h1, h2, h3');
      const group = target.closest('.case-module, .chapter, .next-projects') || target.parentElement;
      const order = groupDelays.get(group) ?? 0;
      groupDelays.set(group, order + 1);
      const rise = isCaseStudy ? (heading ? 32 : 18) : 10;
      const opacity = isCaseStudy ? (heading ? .3 : .5) : .65;
      const animation = target.animate(
        [
          {opacity, translate: `0 ${rise}px`},
          {opacity: 1, translate: '0 0'}
        ],
        {
          duration: isCaseStudy ? (heading ? 950 : 820) : 440,
          delay: isCaseStudy ? Math.min(order * 90, 240) : 0,
          fill: 'backwards',
          easing: 'cubic-bezier(.16,1,.3,1)'
        }
      );
      activeAnimations.add(animation);
      const cleanup = () => activeAnimations.delete(animation);
      animation.addEventListener('finish', cleanup, {once: true});
      animation.addEventListener('cancel', cleanup, {once: true});
    }
  }, {threshold: .12});

  for (const target of document.querySelectorAll(selector)) {
    if (target.closest('[hidden], [role="tabpanel"], .collab-screen')) continue;
    if (target.getBoundingClientRect().top >= window.innerHeight) observer.observe(target);
  }

  reducedMotion.addEventListener('change', event => {
    if (!event.matches) return;
    observer.disconnect();
    for (const animation of activeAnimations) animation.cancel();
  });
})();
