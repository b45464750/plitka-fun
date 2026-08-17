document.addEventListener('DOMContentLoaded', () => {

  /* ===========================
     LANGUAGE SWITCHER
  =========================== */
  const html = document.documentElement;
  const langToggle = document.getElementById('langToggle');

  function setLang(lang) {
    html.setAttribute('lang', lang);
    localStorage.setItem('siteLang', lang);
    if (langToggle) {
      langToggle.querySelectorAll('[data-lang]').forEach(item => {
        item.classList.toggle('active', item.dataset.lang === lang);
      });
    }
  }

  const savedLang = localStorage.getItem('siteLang') || 'ru';
  setLang(savedLang);

  if (langToggle) {
    langToggle.addEventListener('click', () => {
      const current = html.getAttribute('lang') || 'ru';
      setLang(current === 'ru' ? 'ua' : 'ru');
    });
  }

  /* ===========================
     HEADER SCROLL
  =========================== */
  const header = document.querySelector('.header');
  function headerScroll() {
    if (!header) return;
    header.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', headerScroll, { passive: true });
  headerScroll();

  /* ===========================
     BURGER MENU
  =========================== */
  const burger = document.querySelector('.burger');
  const nav = document.getElementById('nav');

  if (burger && nav) {
    burger.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = nav.classList.toggle('open');
      burger.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
    });

    document.addEventListener('click', (e) => {
      if (!nav.contains(e.target) && !burger.contains(e.target)) {
        nav.classList.remove('open');
        burger.classList.remove('open');
        document.body.style.overflow = '';
      }
    });

    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        burger.classList.remove('open');
        document.body.style.overflow = '';
      });
    });
  }

  /* ===========================
     SCROLL TOP
  =========================== */
  const scrollTopBtn = document.getElementById('scrollTop');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      scrollTopBtn.classList.toggle('visible', window.scrollY > 600);
    }, { passive: true });
    scrollTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ===========================
     QUIZ OPTIONS
  =========================== */
  document.querySelectorAll('.quiz__options').forEach(group => {
    group.addEventListener('click', (e) => {
      const option = e.target.closest('.quiz__option');
      if (!option) return;
      group.querySelectorAll('.quiz__option').forEach(o => o.classList.remove('active'));
      option.classList.add('active');
      const hiddenInput = option.closest('.quiz__question')?.querySelector('input[type="hidden"]');
      if (hiddenInput) hiddenInput.value = option.dataset.value || '';
    });
  });

  /* ===========================
     QUIZ FORM SUBMIT
  =========================== */
  const quizForm = document.getElementById('quizForm');
  if (quizForm) {
    quizForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name  = quizForm.querySelector('[name="name"]')?.value.trim()  || '';
      const phone = quizForm.querySelector('[name="phone"]')?.value.trim() || '';
      const service = quizForm.querySelector('[name="service"]')?.value || '';
      const area    = quizForm.querySelector('[name="area"]')?.value    || '';
      const lang  = html.getAttribute('lang') || 'ru';

      if (!name || !phone) {
        alert(lang === 'ua' ? "Будь ласка, вкажіть ім'я та телефон." : 'Пожалуйста, укажите имя и телефон.');
        return;
      }

      const text = encodeURIComponent(
        (lang === 'ua' ? 'Привіт! Мене звуть ' : 'Привет! Меня зовут ') + name +
        (lang === 'ua' ? '. Телефон: ' : '. Телефон: ') + phone +
        (service ? (lang === 'ua' ? '. Послуга: ' : '. Услуга: ') + service : '') +
        (area    ? (lang === 'ua' ? '. Площа: '  : '. Площадь: ') + area    : '')
      );
      window.open('https://wa.me/380663794857?text=' + text, '_blank');

      const success = quizForm.querySelector('.quiz__success');
      const submitBtn = quizForm.querySelector('[type="submit"]');
      if (success) success.classList.add('visible');
      if (submitBtn) submitBtn.disabled = true;
      quizForm.reset();
      quizForm.querySelectorAll('.quiz__option').forEach(o => o.classList.remove('active'));

      setTimeout(() => {
        if (success) success.classList.remove('visible');
        if (submitBtn) submitBtn.disabled = false;
      }, 5000);
    });
  }

  /* ===========================
     LIGHTBOX
  =========================== */
  const lb = document.getElementById('lightbox');
  if (lb) {
    const lbImg     = lb.querySelector('.lightbox__img');
    const lbCounter = lb.querySelector('.lightbox__counter');
    const items     = Array.from(document.querySelectorAll('.gallery-item[data-src]'));
    let current     = 0;

    function lbOpen(i) {
      current = i;
      lbImg.src = items[current].dataset.src;
      if (lbCounter) lbCounter.textContent = (current + 1) + ' / ' + items.length;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function lbClose() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
      lbImg.src = '';
    }

    items.forEach((item, i) => item.addEventListener('click', () => lbOpen(i)));
    lb.querySelector('.lightbox__close')?.addEventListener('click', lbClose);
    lb.querySelector('.lightbox__prev')?.addEventListener('click', () => lbOpen((current - 1 + items.length) % items.length));
    lb.querySelector('.lightbox__next')?.addEventListener('click', () => lbOpen((current + 1) % items.length));
    lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') lbClose();
      if (e.key === 'ArrowLeft') lbOpen((current - 1 + items.length) % items.length);
      if (e.key === 'ArrowRight') lbOpen((current + 1) % items.length);
    });
  }

  /* ===========================
     АНИМАЦИИ ПОЯВЛЕНИЯ
  =========================== */
  const animEls = document.querySelectorAll('.anim');
  if (animEls.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    animEls.forEach(el => observer.observe(el));
  }

  /* ===========================
     ПЛАВНЫЙ СКРОЛЛ
  =========================== */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const id = a.getAttribute('href');
      if (id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      window.scrollTo({ top: target.getBoundingClientRect().top + window.scrollY - 90, behavior: 'smooth' });
    });
  });

});
