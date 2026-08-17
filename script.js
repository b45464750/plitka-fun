// ===========================
// LANGUAGE SWITCH
// ===========================
const LANG_KEY = 'plitka_lang';
let currentLang = localStorage.getItem(LANG_KEY) || 'ru';

function applyLang(lang) {
  currentLang = lang;
  localStorage.setItem(LANG_KEY, lang);
  document.documentElement.lang = lang;

  document.querySelectorAll('[data-ru]').forEach(el => {
    const text = el.getAttribute('data-' + lang);
    if (text) el.textContent = text;
  });

  const toggle = document.getElementById('langToggle');
  if (toggle) {
    toggle.querySelector('.lang-toggle__ru').classList.toggle('active', lang === 'ru');
    toggle.querySelector('.lang-toggle__ua').classList.toggle('active', lang === 'ua');
  }

  // Update page title
  document.title = lang === 'ua'
    ? 'Ремонт та оздоблення — Київ | +38 066 379 48 57'
    : 'Ремонт и отделка — Киев | +38 066 379 48 57';
}

document.getElementById('langToggle').addEventListener('click', () => {
  applyLang(currentLang === 'ru' ? 'ua' : 'ru');
});

// Apply on load
applyLang(currentLang);

// ===========================
// HEADER SCROLL
// ===========================
const header = document.getElementById('header');
window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 40);
}, { passive: true });

// ===========================
// BURGER MENU
// ===========================
const burger = document.getElementById('burger');
const nav = document.getElementById('nav');
let menuOpen = false;

burger.addEventListener('click', () => {
  menuOpen = !menuOpen;
  nav.classList.toggle('open', menuOpen);
  burger.setAttribute('aria-expanded', menuOpen);
  document.body.style.overflow = menuOpen ? 'hidden' : '';
});

nav.querySelectorAll('.nav__link').forEach(link => {
  link.addEventListener('click', () => {
    menuOpen = false;
    nav.classList.remove('open');
    document.body.style.overflow = '';
  });
});

// Close on outside click
document.addEventListener('click', (e) => {
  if (menuOpen && !nav.contains(e.target) && !burger.contains(e.target)) {
    menuOpen = false;
    nav.classList.remove('open');
    document.body.style.overflow = '';
  }
});

// ===========================
// SCROLL TO TOP
// ===========================
const scrollTopBtn = document.getElementById('scrollTop');
window.addEventListener('scroll', () => {
  scrollTopBtn.classList.toggle('visible', window.scrollY > 500);
}, { passive: true });

scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ===========================
// CONTACT FORM
// ===========================
document.getElementById('contactForm').addEventListener('submit', function(e) {
  e.preventDefault();
  const name = document.getElementById('formName').value.trim();
  const phone = document.getElementById('formPhone').value.trim();

  if (!name || !phone) {
    alert(currentLang === 'ua' ? 'Будь ласка, заповніть ім\'я та телефон.' : 'Пожалуйста, заполните имя и телефон.');
    return;
  }

  // Формируем ссылку на WhatsApp/Viber с текстом заявки
  const msg = document.getElementById('formMsg').value.trim();
  const text = encodeURIComponent(
    (currentLang === 'ua' ? 'Привіт! Мене звуть ' : 'Привет! Меня зовут ') + name +
    (currentLang === 'ua' ? '. Мій телефон: ' : '. Мой телефон: ') + phone +
    (msg ? (currentLang === 'ua' ? '. Завдання: ' : '. Задача: ') + msg : '')
  );

  window.open('https://wa.me/380663794857?text=' + text, '_blank');
});

// ===========================
// SMOOTH SCROLL FOR ANCHORS
// ===========================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function(e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ===========================
// ANIMATE ON SCROLL
// ===========================
const observerOptions = {
  threshold: 0.1,
  rootMargin: '0px 0px -40px 0px'
};

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll(
  '.service-card, .why__card, .why__feature, .portfolio__item, .contacts__item, .video-link'
).forEach((el, i) => {
  el.style.opacity = '0';
  el.style.transform = 'translateY(24px)';
  el.style.transition = `opacity 0.5s ease ${i * 0.06}s, transform 0.5s ease ${i * 0.06}s`;
  observer.observe(el);
});

// Add .visible handler
const style = document.createElement('style');
style.textContent = `
  .service-card.visible, .why__card.visible, .why__feature.visible,
  .portfolio__item.visible, .contacts__item.visible, .video-link.visible {
    opacity: 1 !important;
    transform: translateY(0) !important;
  }
`;
document.head.appendChild(style);
