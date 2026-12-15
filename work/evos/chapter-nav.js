const chapterNav = document.querySelector('nav[aria-label="Case study contents"]');
const chapters = Array.from(chapterNav.querySelectorAll('a[href^="#"]'), link => ({
  link,
  heading: document.getElementById(link.hash.slice(1))
})).filter(chapter => chapter.heading);

let current;
let pending = false;

function updateChapter() {
  pending = false;
  const readingLine = Math.min(120, window.innerHeight * 0.22);
  let visible = chapters[0];
  for (const chapter of chapters) {
    if (chapter.heading.getBoundingClientRect().top > readingLine) break;
    visible = chapter;
  }
  const page = document.scrollingElement;
  if (page.scrollTop + page.clientHeight >= page.scrollHeight - 2) {
    visible = chapters.at(-1);
  }
  if (!visible || visible === current) return;

  current?.link.removeAttribute('aria-current');
  current = visible;
  current.link.setAttribute('aria-current', 'location');

  // Keep the current item visible in the sticky menu without scrolling the page.
  if (chapterNav.scrollHeight > chapterNav.clientHeight && !chapterNav.matches(':hover, :focus-within')) {
    const navBounds = chapterNav.getBoundingClientRect();
    const linkBounds = current.link.getBoundingClientRect();
    if (linkBounds.top < navBounds.top) {
      chapterNav.scrollTop += linkBounds.top - navBounds.top;
    } else if (linkBounds.bottom > navBounds.bottom) {
      chapterNav.scrollTop += linkBounds.bottom - navBounds.bottom;
    }
  }
}

function scheduleChapterUpdate() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updateChapter);
}

window.addEventListener('scroll', scheduleChapterUpdate, { passive: true });
window.addEventListener('resize', scheduleChapterUpdate);
window.addEventListener('hashchange', scheduleChapterUpdate);
window.addEventListener('pageshow', scheduleChapterUpdate);
document.fonts?.ready.then(scheduleChapterUpdate);
updateChapter();

const siteBar = document.querySelector('.site-bar');
let previousScroll = Math.max(0, window.scrollY);
let scrollDirection = 0;
let scrollDistance = 0;
let siteBarFrame = 0;

function updateSiteBar() {
  siteBarFrame = 0;
  const y = Math.max(0, window.scrollY);
  const delta = y - previousScroll;
  previousScroll = y;
  siteBar.classList.toggle('is-scrolled', y > 12);
  if (y <= 12) {
    scrollDirection = scrollDistance = 0;
    siteBar.classList.remove('is-scroll-hidden');
    return;
  }
  if (!delta) return;

  const direction = Math.sign(delta);
  if (direction !== scrollDirection) scrollDistance = 0;
  scrollDirection = direction;
  scrollDistance += Math.abs(delta);
  if (scrollDistance >= 10) {
    siteBar.classList.toggle('is-scroll-hidden', direction > 0);
  }
}

window.addEventListener('scroll', () => {
  if (!siteBarFrame) siteBarFrame = requestAnimationFrame(updateSiteBar);
}, { passive: true });
window.addEventListener('pageshow', updateSiteBar);
siteBar.addEventListener('focusin', event => {
  if (event.target.matches(':focus-visible')) siteBar.classList.remove('is-scroll-hidden');
});
updateSiteBar();
