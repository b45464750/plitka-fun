/* ============================================================
   app.js — общий JS для всех страниц plitka.fun
   ============================================================ */

'use strict';

// ============================================================
// 1. ЯЗЫК — переключение RU / UA через атрибут lang на <html>
// ============================================================
const LANG_KEY = 'pf_lang';

function setLang(lang) {
  document.documentElement.setAttribute('lang', lang);
  localStorage.setItem(LANG_KEY, lang);

  // Подсветка активной кнопки
  document.querySelectorAll('.lang-btn__opt').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.lang === lang);
  });
}

function initLang() {
  const saved = localStorage.getItem(LANG_KEY) || 'ru';
  setLang(saved);

  document.querySelectorAll('.lang-btn__opt').forEach(btn => {
    btn.addEventListener('click', () => setLang(btn.dataset.lang));
  });
}

// ============================================================
// 2. ШАПКА — scrolled + активный пункт меню
// ============================================================
function initHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('scrolled', window.scrollY > 40);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Активный пункт навигации по текущей странице
  const path = location.pathname.replace(/\/$/, '') || '/index.html';
  document.querySelectorAll('.nav__link, .nav__dropdown a, .mobile-nav__link, .mobile-nav__sub a').forEach(link => {
    const href = link.getAttribute('href') || '';
    if (href && path.endsWith(href.replace(/^\.\.\//, '').replace(/^\.\//, ''))) {
      link.classList.add('active');
    }
  });
}

// ============================================================
// 3. БУРГЕР — мобильное меню
// ============================================================
function initBurger() {
  const burger    = document.getElementById('burger');
  const mobileNav = document.getElementById('mobileNav');
  if (!burger || !mobileNav) return;

  burger.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    burger.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  mobileNav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      mobileNav.classList.remove('open');
      burger.classList.remove('open');
      document.body.style.overflow = '';
    });
  });
}

// ============================================================
// 4. SCROLL TO TOP + FLOAT CALL BTN
// ============================================================
function initFloatBtns() {
  const scrollBtn = document.getElementById('scrollTop');
  if (scrollBtn) {
    window.addEventListener('scroll', () => {
      scrollBtn.classList.toggle('visible', window.scrollY > 500);
    }, { passive: true });
    scrollBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }
}

// ============================================================
// 5. АНИМАЦИИ ПОЯВЛЕНИЯ (IntersectionObserver)
// ============================================================
function initAnims() {
  const els = document.querySelectorAll('.anim');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Задержка для каскадного появления
        const delay = entry.target.dataset.delay || 0;
        setTimeout(() => entry.target.classList.add('visible'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

  // Каскад для дочерних элементов групп
  document.querySelectorAll('.anim-group').forEach(group => {
    group.querySelectorAll('.anim').forEach((el, i) => {
      el.dataset.delay = i * 80;
    });
  });

  els.forEach(el => observer.observe(el));
}

// ============================================================
// 6. ЛАЙТБОКС
// ============================================================
function initLightbox() {
  const lb = document.getElementById('lightbox');
  if (!lb) return;

  const lbImg     = lb.querySelector('.lightbox__img');
  const lbCounter = lb.querySelector('.lightbox__counter');
  const items     = Array.from(document.querySelectorAll('.gallery-item[data-src]'));
  let current     = 0;

  function open(index) {
    current = index;
    lbImg.src = items[current].dataset.src;
    if (lbCounter) lbCounter.textContent = `${current + 1} / ${items.length}`;
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
    lbImg.src = '';
  }

  function prev() { open((current - 1 + items.length) % items.length); }
  function next() { open((current + 1) % items.length); }

  items.forEach((item, i) => item.addEventListener('click', () => open(i)));

  lb.querySelector('.lightbox__close')?.addEventListener('click', close);
  lb.querySelector('.lightbox__prev')?.addEventListener('click', prev);
  lb.querySelector('.lightbox__next')?.addEventListener('click', next);

  lb.addEventListener('click', e => { if (e.target === lb) close(); });

  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') prev();
    if (e.key === 'ArrowRight') next();
  });
}

// ============================================================
// 7. ФИЛЬТР ГАЛЕРЕИ
// ============================================================
function initGalleryFilter() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const items = document.querySelectorAll('.gallery-item[data-cat]');
  if (!filterBtns.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const cat = btn.dataset.filter;
      items.forEach(item => {
        const show = cat === 'all' || item.dataset.cat === cat;
        item.style.display = show ? '' : 'none';
      });
    });
  });
}

// ============================================================
// 8. КАЛЬКУЛЯТОР СТОИМОСТИ
// ============================================================
function initCalc() {
  const calc = document.getElementById('calc');
  if (!calc) return;

  const areaInput    = calc.querySelector('#calcArea');
  const serviceSelect = calc.querySelector('#calcService');
  const resultEl     = calc.querySelector('#calcResult');

  const prices = {
    plitka:  950,
    potolki: 680,
    remont:  2200,
    full:    3500,
  };

  function update() {
    const area    = parseFloat(areaInput?.value) || 0;
    const service = serviceSelect?.value || 'plitka';
    const price   = prices[service] || 950;
    const total   = Math.round(area * price);
    if (resultEl) {
      resultEl.textContent = total > 0
        ? total.toLocaleString('ru-UA') + ' грн'
        : '—';
    }
  }

  areaInput?.addEventListener('input', update);
  serviceSelect?.addEventListener('change', update);
}

// ============================================================
// 9. КВИЗ
// ============================================================
function initQuiz() {
  const quiz = document.getElementById('quiz');
  if (!quiz) return;

  const steps   = quiz.querySelectorAll('.quiz__step');
  const dots    = quiz.querySelectorAll('.quiz__dot');
  const answers = {};
  let current   = 0;

  function showStep(n) {
    steps.forEach((s, i) => s.classList.toggle('active', i === n));
    dots.forEach((d, i) => d.classList.toggle('done', i <= n));
    current = n;
  }

  quiz.querySelectorAll('.quiz__option').forEach(opt => {
    opt.addEventListener('click', () => {
      const step = opt.closest('.quiz__step');
      const key  = step?.dataset.key || current;
      answers[key] = opt.dataset.value;

      step?.querySelectorAll('.quiz__option').forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');

      setTimeout(() => {
        if (current < steps.length - 1) {
          showStep(current + 1);
        }
      }, 380);
    });
  });

  showStep(0);
}

// ============================================================
// 10. ФОРМА — отправка через mailto / WhatsApp
// ============================================================
function initForms() {
  document.querySelectorAll('.contact-form-js').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const name  = form.querySelector('[name="name"]')?.value.trim()  || '';
      const phone = form.querySelector('[name="phone"]')?.value.trim() || '';
      const msg   = form.querySelector('[name="msg"]')?.value.trim()   || '';
      const lang  = document.documentElement.lang || 'ru';

      if (!name || !phone) {
        alert(lang === 'ua'
          ? "Будь ласка, вкажіть ім'я та телефон."
          : 'Пожалуйста, укажите имя и телефон.');
        return;
      }

      const text = encodeURIComponent(
        (lang === 'ua' ? 'Привіт! Мене звуть ' : 'Привет! Меня зовут ') + name +
        (lang === 'ua' ? '. Телефон: ' : '. Телефон: ') + phone +
        (msg ? (lang === 'ua' ? '. Повідомлення: ' : '. Сообщение: ') + msg : '')
      );

      window.open('https://wa.me/380663794857?text=' + text, '_blank');

      // Показать сообщение об успехе
      const success = form.querySelector('.form-success');
      if (success) {
        form.reset();
        success.style.display = 'block';
        setTimeout(() => success.style.display = 'none', 5000);
      }
    });
  });
}

// ============================================================
// 11. ПЛАВНЫЙ СКРОЛЛ К ЯКОРЯМ
// ============================================================
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 90;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

// ============================================================
// INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initLang();
  initHeader();
  initBurger();
  initFloatBtns();
  initAnims();
  initLightbox();
  initGalleryFilter();
  initCalc();
  initQuiz();
  initForms();
  initSmoothScroll();
});
