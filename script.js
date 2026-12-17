const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');

function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  navLinks.classList.toggle('is-open', open);
}

menuButton.addEventListener('click', () => setMenu(!navLinks.classList.contains('is-open')));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
    setMenu(false);
    menuButton.focus();
  }
});
window.matchMedia('(max-width: 760px)').addEventListener('change', () => setMenu(false));

const email = document.querySelector('.email');
const copyButton = document.querySelector('.copy-email');
let feedbackTimer;
copyButton.hidden = false;
copyButton.addEventListener('click', async () => {
  clearTimeout(feedbackTimer);
  try {
    await navigator.clipboard.writeText(email.textContent);
    copyButton.textContent = 'Copied!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(email);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copyButton.textContent = 'Email selected. Copy manually.';
  }
  copyButton.classList.add('feedback');
  feedbackTimer = setTimeout(() => {
    copyButton.textContent = 'Copy email';
    copyButton.classList.remove('feedback');
  }, 2500);
});

const sections = Array.from(navLinks.querySelectorAll('a'), link => ({
  link, section: document.querySelector(link.hash)
}));
let currentLink;
function highlightSection() {
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const marker = Math.max(100, window.innerHeight * .3);
  const active = sections.findLast(({ section }) => section.getBoundingClientRect().top <= marker);
  // Short sections can share the same final scroll position.
  const target = sections.find(({ link, section }) =>
    link.hash === location.hash && section.getBoundingClientRect().top >= 89 &&
    section.getBoundingClientRect().top < window.innerHeight);
  const next = atEnd ? (target?.link || sections.at(-1).link) : active?.link;
  if (next === currentLink) return;
  currentLink?.removeAttribute('aria-current');
  next?.setAttribute('aria-current', 'location');
  currentLink = next;
}
window.addEventListener('scroll', highlightSection, { passive: true });
window.addEventListener('hashchange', highlightSection);
new ResizeObserver(highlightSection).observe(document.body);
highlightSection();
