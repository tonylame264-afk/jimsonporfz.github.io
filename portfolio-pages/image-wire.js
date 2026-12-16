(() => {
  const selector = '.project-stills img, .proof img, img.project-list-cover, img.project-screen-image, .evos-laptop-screen img, .case-image img, main figure img';

  function sync(image) {
    if (!image.matches(selector)) return;
    image.setAttribute('data-image-wire', '');
    image.toggleAttribute('data-image-ready', image.complete && image.naturalWidth > 0);
  }

  document.addEventListener('load', event => {
    if (event.target instanceof HTMLImageElement) sync(event.target);
  }, true);

  document.querySelectorAll(selector).forEach(sync);
  const observer = new MutationObserver(records => {
    for (const record of records) {
      if (record.type === 'attributes') {
        sync(record.target);
        continue;
      }
      for (const node of record.addedNodes) {
        if (!(node instanceof Element)) continue;
        if (node instanceof HTMLImageElement) sync(node);
        node.querySelectorAll(selector).forEach(sync);
      }
    }
  });
  observer.observe(document.body, {
    childList: true, subtree: true, attributes: true, attributeFilter: ['src', 'srcset']
  });
})();
