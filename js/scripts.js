document.addEventListener('DOMContentLoaded', () => {
  /* ========================================================================
     1. ГЕНЕРАЦИЯ ФОТО-ЗАГЛУШЕК (если файлы img/фото1..4.png еще не добавлены)
     ======================================================================== */
  function createPlaceholderSvg(label, path, ratio) {
    const isPortrait = ratio === '4:5';
    const w = isPortrait ? 640 : 800;
    const h = isPortrait ? 800 : 600;

    const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
        <rect width="100%" height="100%" fill="#ecefe7"/>
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d9dfd0" stroke-width="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)"/>
        <rect x="24" y="24" width="${w - 48}" height="${h - 48}" fill="none" stroke="#111111" stroke-width="1.5" stroke-dasharray="6 6"/>
        <g transform="translate(${w / 2}, ${h / 2 - 34})">
          <rect x="-34" y="-26" width="68" height="52" fill="#111111"/>
          <circle cx="-12" cy="-8" r="6" fill="#86ba41"/>
          <path d="M-24 18 L-4 -2 L10 12 L18 4 L26 18 Z" fill="#ffffff"/>
        </g>
        <rect x="${w / 2 - 125}" y="${h / 2 + 16}" width="250" height="32" fill="#86ba41"/>
        <text x="${w / 2}" y="${h / 2 + 37}" text-anchor="middle" font-family="monospace" font-size="15" font-weight="700" fill="#111111">${label}</text>
        <text x="${w / 2}" y="${h / 2 + 74}" text-anchor="middle" font-family="monospace" font-size="14" fill="#555555">Заглушка: ${path}</text>
      </svg>
    `.trim();

    return 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(svg);
  }

  function applyPlaceholder(img) {
    if (img.dataset.placeholderApplied === 'true') return;
    img.dataset.placeholderApplied = 'true';
    const label = img.dataset.placeholderLabel || 'ФОТО-ЗАГЛУШКА';
    const path = img.dataset.placeholderPath || img.getAttribute('src') || '';
    const ratio = img.dataset.placeholderRatio || '4:3';
    img.src = createPlaceholderSvg(label, path, ratio);
  }

  document.querySelectorAll('.managed-img').forEach((img) => {
    img.addEventListener('error', () => applyPlaceholder(img));
    if (img.complete && img.naturalWidth === 0) {
      applyPlaceholder(img);
    }
  });

  /* ========================================================================
     2. МОБИЛЬНОЕ БУРГЕР-МЕНЮ
     ======================================================================== */
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileNav = document.getElementById('mobileNav');

  function closeMobileMenu() {
    if (!burgerBtn || !mobileNav) return;
    burgerBtn.classList.remove('is-open');
    mobileNav.classList.remove('is-open');
    burgerBtn.setAttribute('aria-expanded', 'false');
    mobileNav.setAttribute('aria-hidden', 'true');
  }

  if (burgerBtn && mobileNav) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('is-open');
      burgerBtn.classList.toggle('is-open', isOpen);
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
    });
  }

  /* ========================================================================
     3. ПЛАВНАЯ ПРОКРУТКА С УЧЁТОМ ВЫСОТЫ ШАПКИ И ПОДСВЕТКА АКТИВНОГО РАЗДЕЛА
     ======================================================================== */
  const header = document.querySelector('.site-header');
  const navLinks = document.querySelectorAll('.nav-link');

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;

      const targetEl = document.querySelector(targetId);
      if (!targetEl) return;

      event.preventDefault();
      closeMobileMenu();

      const headerOffset = header ? header.offsetHeight : 0;
      const topPosition = targetEl.getBoundingClientRect().top + window.scrollY - headerOffset;

      window.scrollTo({
        top: Math.max(0, topPosition),
        behavior: 'smooth'
      });
    });
  });

  const sections = document.querySelectorAll('section[id]');

  function updateActiveNav() {
    const scrollPos = window.scrollY + (header ? header.offsetHeight : 0) + 120;
    let currentId = '';

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.id;
      }
    });

    navLinks.forEach((link) => {
      const hrefId = link.getAttribute('href').replace('#', '');
      link.classList.toggle('is-active', hrefId === currentId);
    });
  }

  window.addEventListener('scroll', updateActiveNav, { passive: true });
  updateActiveNav();

  /* ========================================================================
     4. LIGHTBOX (УВЕЛИЧЕНИЕ КАРТОЧЕК ГАЛЕРЕИ)
     ======================================================================== */
  const lightbox = document.getElementById('lightbox');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxDesc = document.getElementById('lightboxDesc');

  function openLightbox(card) {
    const img = card.querySelector('img');
    const title = card.querySelector('h3');
    const desc = card.querySelector('p');
    if (!img || !lightbox) return;

    lightboxImg.src = img.src;
    lightboxImg.alt = img.alt;
    lightboxTitle.textContent = title ? title.textContent : '';
    lightboxDesc.textContent = desc ? desc.textContent : '';

    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.gallery-card').forEach((card) => {
    card.addEventListener('click', () => openLightbox(card));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openLightbox(card);
      }
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && lightbox && lightbox.classList.contains('is-open')) {
      closeLightbox();
    }
  });

  /* ========================================================================
     5. ФИЛЬТРАЦИЯ ОТЗЫВОВ ПО ПРЕДМЕТАМ
     ======================================================================== */
  const filterButtons = document.querySelectorAll('.filter-btn');
  const reviewCards = document.querySelectorAll('.review-card');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.filter;

      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });

      reviewCards.forEach((card) => {
        const match = selected === 'all' || card.dataset.subject === selected;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* ========================================================================
     6. ВАЛИДАЦИЯ ФОРМЫ ОБРАТНОЙ СВЯЗИ
     ======================================================================== */
  const contactForm = document.getElementById('contactForm');
  const userName = document.getElementById('userName');
  const userEmail = document.getElementById('userEmail');
  const userMessage = document.getElementById('userMessage');
  const nameError = document.getElementById('nameError');
  const emailError = document.getElementById('emailError');
  const messageError = document.getElementById('messageError');
  const formStatus = document.getElementById('formStatus');

  function setFieldError(input, errorEl, message) {
    input.classList.toggle('is-invalid', Boolean(message));
    errorEl.textContent = message;
  }

  function validateEmail(email) {
    const trimmed = email.trim();
    if (!trimmed.includes('@')) return false;
    const parts = trimmed.split('@');
    if (parts.length !== 2) return false;
    const [local, domain] = parts;
    return local.length > 0 && domain.includes('.') && domain.split('.').every((part) => part.length > 0);
  }

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      formStatus.textContent = '';
      formStatus.className = 'form-status';

      let isValid = true;

      if (userName.value.trim().length < 2) {
        setFieldError(userName, nameError, 'Введите имя (минимум 2 символа).');
        isValid = false;
      } else {
        setFieldError(userName, nameError, '');
      }

      if (!validateEmail(userEmail.value)) {
        setFieldError(userEmail, emailError, 'Введите корректный Email с символом @ и доменом (например, name@mail.ru).');
        isValid = false;
      } else {
        setFieldError(userEmail, emailError, '');
      }

      if (userMessage.value.trim().length < 10) {
        setFieldError(userMessage, messageError, 'Опишите запрос подробнее (минимум 10 символов).');
        isValid = false;
      } else {
        setFieldError(userMessage, messageError, '');
      }

      if (isValid) {
        formStatus.textContent = `Спасибо, ${userName.value.trim()}! Заявка на диагностику принята — ответ придёт на ${userEmail.value.trim()}.`;
        formStatus.classList.add('is-success');
        contactForm.reset();
      }
    });

    [userName, userEmail, userMessage].forEach((field) => {
      field.addEventListener('input', () => {
        field.classList.remove('is-invalid');
        if (field === userName) nameError.textContent = '';
        if (field === userEmail) emailError.textContent = '';
        if (field === userMessage) messageError.textContent = '';
      });
    });
  }
});