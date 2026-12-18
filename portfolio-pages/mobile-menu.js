(() => {
  const nav = document.querySelector('nav[aria-label="Primary"]');
  const tools = nav?.querySelector(':scope > .nav-tools');
  if (!tools) return;

  const links = [...nav.querySelectorAll(':scope > a')];
  if (!links.length) return;
  const mobile = matchMedia('(max-width: 760px)');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'portfolio-mobile-menu-toggle';
  button.setAttribute('aria-label', 'Menu');
  button.setAttribute('aria-controls', 'portfolio-mobile-menu');
  button.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';

  const popup = document.createElement('div');
  popup.id = 'portfolio-mobile-menu';
  popup.className = 'portfolio-mobile-menu';
  nav.append(button, popup);
  nav.classList.add('has-portfolio-mobile-menu');

  function setOpen(open) {
    popup.hidden = !open;
    button.setAttribute('aria-expanded', String(open));
  }

  function updateLayout() {
    setOpen(false);
    if (mobile.matches) popup.append(...links);
    else tools.before(...links);
  }

  button.addEventListener('click', () => setOpen(popup.hidden));
  popup.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  document.addEventListener('click', event => {
    if (!button.contains(event.target) && !popup.contains(event.target)) setOpen(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || popup.hidden) return;
    setOpen(false);
    button.focus();
  });
  mobile.addEventListener('change', updateLayout);
  updateLayout();
})();
