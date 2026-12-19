// Ключ доступа Web3Forms (получите бесплатно за 10 секунд на https://web3forms.com
// на почту mvk93@bk.ru или gor_@bk.ru). Пока стоит заглушка, работает резервный FormSubmit.
const WEB3FORMS_ACCESS_KEY = 'cf3e2712-a969-4292-a564-b3dffaec8865';

// Резервная почта (для mailto и FormSubmit, пока не указан WEB3FORMS_ACCESS_KEY).
const ORDER_EMAIL = 'gor_@bk.ru';

// Номер счётчика Яндекс Метрики (подключён в <head> страниц).
const YANDEX_METRIKA_ID = 115188419;

// Ссылки на мессенджеры для быстрого заказа (замените заглушки на реальные):
// MAX: https://max.ru/u/<ваш_код_из_профиля>
// VK:  https://vk.me/<ваш_ник_или_club_id>
const MAX_CHAT_URL = 'https://max.ru/u/YOUR_MAX_LINK';
const VK_CHAT_URL = 'https://vk.me/m.obukhova93';

document.addEventListener('DOMContentLoaded', () => {
  initYandexMetrika();
  initMobileMenu();
  initEveningGlow();
  initHeroGallery();
  initShadeSwitcher();
  initCatalogFilter();
  initProductModal();
  initPreorderDemand();
  initScrollAnimations();
  initOrderForm();
  initMessengerButtons();
  initCookieBanner();
});

function initMobileMenu() {
  const toggleBtn = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');
  const header = document.querySelector('.site-header');
  if (!toggleBtn || !mobileNav) return;

  const setOpen = (isOpen) => {
    toggleBtn.classList.toggle('is-open', isOpen);
    toggleBtn.setAttribute('aria-expanded', String(isOpen));
    toggleBtn.setAttribute('aria-label', isOpen ? 'Закрыть меню' : 'Открыть меню');
    mobileNav.hidden = !isOpen;
  };

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  // Close menu after clicking any navigation link
  mobileNav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => setOpen(false));
  });

  // Close on Escape key
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggleBtn.focus();
    }
  });

  // Close when clicking outside the header
  document.addEventListener('click', (event) => {
    if (
      toggleBtn.getAttribute('aria-expanded') === 'true' &&
      header &&
      !header.contains(event.target)
    ) {
      setOpen(false);
    }
  });

  // Close if viewport is resized to desktop width
  window.addEventListener('resize', () => {
    if (window.innerWidth > 980 && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
    }
  });
}

function initScrollAnimations() {
  const header = document.querySelector('.site-header');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Top scroll progress bar
  const progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  let ticking = false;
  const updateScrollUI = () => {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0;

    progressBar.style.transform = `scaleX(${progress})`;
    header?.classList.toggle('is-scrolled', scrollTop > 12);
    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollUI);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollUI();

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    return;
  }

  // Configure elements to reveal on scroll with subtle stagger
  const groups = [
    { selector: '.hero-content', variant: '', stagger: 0 },
    { selector: '.hero-visual', variant: 'reveal-scale', baseDelay: 120, stagger: 0 },
    { selector: '.section-head, .section-head-split', variant: '', stagger: 0 },
    { selector: '.product-card', variant: 'reveal-scale', stagger: 90 },
    { selector: '.info-card', variant: '', stagger: 90 },
    { selector: '.fact-item', variant: '', stagger: 100 },
    { selector: '.gift-box-card', variant: 'reveal-left', stagger: 0 },
    { selector: '.gift-photo-wrap', variant: 'reveal-right', baseDelay: 80, stagger: 0 },
    { selector: '.care-card', variant: 'reveal-right', baseDelay: 180, stagger: 0 },
    { selector: '.order-info', variant: 'reveal-left', stagger: 0 },
    { selector: '.order-form', variant: 'reveal-scale', baseDelay: 100, stagger: 0 },
  ];

  const targets = [];

  groups.forEach(({ selector, variant, baseDelay = 0, stagger = 0 }) => {
    document.querySelectorAll(selector).forEach((el, index) => {
      el.classList.add('reveal', 'reveal-pending');
      if (variant) {
        el.classList.add(variant);
      }
      const delay = baseDelay + index * stagger;
      if (delay > 0) {
        el.style.setProperty('--reveal-delay', `${delay}ms`);
      }
      targets.push(el);
    });
  });

  const revealElement = (el) => {
    el.classList.remove('reveal-pending');
    const cleanup = () => {
      el.classList.remove('reveal', 'reveal-left', 'reveal-right', 'reveal-scale');
      el.style.removeProperty('--reveal-delay');
    };
    el.addEventListener('transitionend', cleanup, { once: true });
    // Fallback cleanup in case transitionend doesn't fire
    setTimeout(cleanup, 1200);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          revealElement(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  // Trigger observer on next frame so initial hidden state paints cleanly
  window.requestAnimationFrame(() => {
    targets.forEach((el) => observer.observe(el));
  });
}

function initOrderForm() {
  const productSelect = document.getElementById('product-select');
  const orderSection = document.getElementById('order');
  const customerNameInput = document.getElementById('customer-name');
  const orderForm = document.getElementById('order-form');
  const feedback = document.getElementById('form-feedback');
  const consentCheckbox = document.getElementById('privacy-consent');
  const consentLabel = document.getElementById('consent-label');

  consentCheckbox?.addEventListener('change', () => {
    if (consentCheckbox.checked) {
      consentLabel?.classList.remove('is-invalid');
    }
  });

  // Pre-select product when clicking any product/set CTA button
  document.querySelectorAll('.select-product-btn').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      const selectedProduct = btn.getAttribute('data-product');
      if (selectedProduct && productSelect) {
        productSelect.value = selectedProduct;
      }

      trackMetrikaGoal('order_click', { product: selectedProduct || 'Кнопка заказа' });

      if (btn.tagName === 'BUTTON') {
        event.preventDefault();
        orderSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setTimeout(() => customerNameInput?.focus(), 450);
      }
    });
  });

  // Handle order form submission with friendly validation and e-mail delivery via FormSubmit
  orderForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!feedback) return;

    const honey = document.getElementById('order-honey')?.value || '';
    if (honey) return; // Honeypot anti-spam check

    const name = customerNameInput?.value.trim() || '';
    const contact = document.getElementById('contact')?.value.trim() || '';
    const product = productSelect?.value || '';
    const quantity = document.getElementById('quantity')?.value || '1';
    const wishes = document.getElementById('wishes')?.value.trim() || '';

    if (!name || !contact) {
      feedback.textContent = 'Пожалуйста, укажите имя и контакт (телефон, e-mail или Telegram), чтобы мы могли связаться с вами.';
      feedback.className = 'form-note is-error';
      return;
    }

    if (consentCheckbox && !consentCheckbox.checked) {
      feedback.textContent = 'Пожалуйста, подтвердите согласие на обработку персональных данных.';
      feedback.className = 'form-note is-error';
      consentLabel?.classList.add('is-invalid');
      consentCheckbox.focus();
      return;
    }

    consentLabel?.classList.remove('is-invalid');

    const web3Key = WEB3FORMS_ACCESS_KEY.trim();
    const useWeb3Forms = Boolean(web3Key && web3Key !== 'YOUR_WEB3FORMS_ACCESS_KEY');
    const targetEmail = ORDER_EMAIL.trim();
    if (!useWeb3Forms && !targetEmail) {
      feedback.textContent = `Спасибо, ${name}! Заявка на «${product}» (${quantity} шт.) принята в демо-режиме (укажите WEB3FORMS_ACCESS_KEY в script.js).`;
      feedback.className = 'form-note is-success';
      orderForm.reset();
      if (productSelect) productSelect.value = product;
      return;
    }

    const submitBtn = orderForm.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn?.textContent || 'Оформить заказ';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Отправляем...';
    }
    feedback.textContent = 'Отправляем заявку...';
    feedback.className = 'form-note';

    try {
      const isPreorder = product.startsWith('[Предзаказ]');
      const statsSnapshot = getPreorderStatsSummary();
      const subjectLine = isPreorder
        ? `ПРЕДЗАКАЗ (спрос): ${product} — Пчелакс`
        : `Новая заявка: ${product} — Пчелакс`;

      let response;
      if (useWeb3Forms) {
        response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: web3Key,
            subject: subjectLine,
            from_name: 'Пчелакс — Сайт',
            'Тип заявки': isPreorder ? 'Предзаказ новинки (учёт спроса)' : 'Заказ из наличия',
            'Товар': product,
            'Количество': `${quantity} шт.`,
            'Имя': name,
            'Контакт': contact,
            'Пожелания': wishes || '—',
            'Статистика интереса': statsSnapshot,
          }),
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok || result.success === false) {
          throw new Error(result.message || `HTTP ${response.status}`);
        }
      } else {
        response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: subjectLine,
            _template: 'table',
            _captcha: 'false',
            Тип_заявки: isPreorder ? 'Предзаказ новинки (учёт спроса)' : 'Заказ из наличия',
            Товар: product,
            Количество: `${quantity} шт.`,
            Имя: name,
            Контакт: contact,
            Пожелания: wishes || '—',
            Статистика_интереса_на_устройстве: statsSnapshot,
          }),
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }
      }

      feedback.textContent = `Спасибо, ${name}! Заявка на «${product}» (${quantity} шт.) отправлена — скоро свяжемся с вами по контакту ${contact}.`;
      feedback.className = 'form-note is-success';
      trackMetrikaGoal('order_submit', { product, quantity: Number(quantity) || 1 });
      orderForm.reset();
      if (productSelect) {
        productSelect.value = product;
      }
    } catch {
      const subject = encodeURIComponent(`Заказ свечей «Пчелакс»: ${product}`);
      const body = encodeURIComponent(
        `Товар: ${product}\nКоличество: ${quantity}\nИмя: ${name}\nКонтакт: ${contact}\nПожелания: ${wishes || '—'}`
      );
      feedback.textContent = 'Не удалось отправить автоматически. ';
      if (targetEmail.includes('@')) {
        const mailtoLink = document.createElement('a');
        mailtoLink.href = `mailto:${targetEmail}?subject=${subject}&body=${body}`;
        mailtoLink.textContent = 'Отправить заявку через почтовую программу';
        mailtoLink.style.textDecoration = 'underline';
        feedback.appendChild(mailtoLink);
      } else {
        feedback.textContent += 'Пожалуйста, попробуйте ещё раз чуть позже.';
      }
      feedback.className = 'form-note is-error';
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}

function initCookieBanner() {
  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept-btn');
  if (!banner || !acceptBtn) return;

  const STORAGE_KEY = 'vosc_cookie_consent';
  let accepted = false;
  try {
    accepted = window.localStorage.getItem(STORAGE_KEY) === 'accepted';
  } catch {
    accepted = false;
  }

  if (accepted) return;

  setTimeout(() => {
    banner.hidden = false;
    window.requestAnimationFrame(() => {
      banner.classList.add('is-visible');
    });
  }, 500);

  acceptBtn.addEventListener('click', () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'accepted');
    } catch {
      // Ignore storage errors in restricted browsing modes
    }
    banner.classList.remove('is-visible');
    setTimeout(() => {
      banner.hidden = true;
    }, 350);
  });
}


let toastTimer;
function showToast(message) {
  const toast = document.getElementById('toast-notification');
  const msgEl = document.getElementById('toast-message');
  if (!toast || !msgEl) return;

  msgEl.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

function initEveningGlow() {
  const toggleBtn = document.getElementById('evening-toggle');
  if (!toggleBtn) return;

  toggleBtn.addEventListener('click', () => {
    const isBoosted = document.body.classList.toggle('evening-boost');
    toggleBtn.setAttribute('aria-pressed', String(isBoosted));
    showToast(isBoosted ? 'Вечерний режим свечения усилен' : 'Стандартное освещение страницы');
  });
}

const HERO_SLIDES = [
  {
    src: 'assets/candles-collection.jpg',
    alt: 'Коллекция горящих вощеных свечей Пчелакс рядом с подарочными крафт-коробками',
    caption: 'Коллекция «Пчелакс» • Свечи ручной скрутки и подарочные крафт-наборы',
  },
  {
    src: 'assets/hero-album-1.png',
    alt: 'Свечи Ёлочка из натуральной вощины и подарочная крафт-коробка с открыткой',
    caption: 'Свечи «Ёлочка» из натуральной вощины и подарочная коробка с открыткой',
  },
  {
    src: 'assets/hero-album-2.jpg',
    alt: 'Подарочные наборы Пчелакс Премиум и свечи Ёлочка',
    caption: 'Подарочные наборы «Пчелакс. Премиум» — готовый подарок для тёплых вечеров',
  },
];

function initHeroGallery() {
  const slider = document.getElementById('hero-slider');
  const mainPhoto = document.getElementById('hero-main-photo');
  const captionEl = document.getElementById('hero-photo-caption');
  const counterEl = document.getElementById('hero-slide-counter');
  const prevBtn = document.getElementById('hero-prev');
  const nextBtn = document.getElementById('hero-next');
  const dots = document.querySelectorAll('#hero-dots .hero-dot');
  if (!slider || !mainPhoto) return;

  let currentIndex = 0;

  const showSlide = (index) => {
    currentIndex = (index + HERO_SLIDES.length) % HERO_SLIDES.length;
    const slide = HERO_SLIDES[currentIndex];
    mainPhoto.classList.add('is-switching');
    setTimeout(() => {
      mainPhoto.src = slide.src;
      mainPhoto.alt = slide.alt;
      mainPhoto.classList.remove('is-switching');
    }, 120);
    if (captionEl) captionEl.textContent = slide.caption;
    if (counterEl) counterEl.textContent = `${currentIndex + 1} / ${HERO_SLIDES.length}`;
    dots.forEach((dot, i) => {
      const active = i === currentIndex;
      dot.classList.toggle('is-active', active);
      dot.setAttribute('aria-selected', String(active));
    });
  };

  prevBtn?.addEventListener('click', () => showSlide(currentIndex - 1));
  nextBtn?.addEventListener('click', () => showSlide(currentIndex + 1));
  dots.forEach((dot) => {
    dot.addEventListener('click', () => showSlide(Number(dot.getAttribute('data-slide')) || 0));
  });

  // Поддержка свайпа пальцем на телефонах
  let touchStartX = 0;
  slider.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
  slider.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) showSlide(currentIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });
}

function initCatalogFilter() {
  const filterWrap = document.getElementById('filter-buttons');
  const groups = document.querySelectorAll('#catalog .catalog-group');
  if (!filterWrap || !groups.length) return;

  filterWrap.addEventListener('click', (event) => {
    const btn = event.target.closest('.filter-btn');
    if (!btn) return;

    const filter = btn.getAttribute('data-filter') || 'all';
    filterWrap.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    groups.forEach((group) => {
      group.hidden = filter !== 'all' && group.getAttribute('data-group') !== filter;
    });
  });
}

function initShadeSwitcher() {
  document.querySelectorAll('.shade-dot').forEach((dot) => {
    dot.addEventListener('click', () => {
      const img = document.getElementById(dot.getAttribute('data-target'));
      const src = dot.getAttribute('data-src');
      if (!img || !src) return;
      img.src = src;
      dot.parentElement?.querySelectorAll('.shade-dot').forEach((d) => d.classList.remove('is-active'));
      dot.classList.add('is-active');
    });
  });
}

/* ---------- Предзаказ новинок и статистика спроса ---------- */
const PREORDER_STORAGE_KEY = 'pchelaks_preorders_v1';
const PREORDER_ITEMS = {
  melissa: 'Свеча «Антистресс» с мелиссой',
  holder: 'Подсвечники',
};

function loadPreorderStats() {
  const stats = { melissa: 0, holder: 0 };
  try {
    const saved = JSON.parse(window.localStorage.getItem(PREORDER_STORAGE_KEY) || '{}');
    Object.keys(stats).forEach((key) => {
      stats[key] = Number(saved[key]) || 0;
    });
  } catch {
    // ignore storage errors
  }
  return stats;
}

function savePreorderStats(stats) {
  try {
    window.localStorage.setItem(PREORDER_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage errors
  }
}

function getPreorderStatsSummary() {
  const stats = loadPreorderStats();
  return Object.keys(PREORDER_ITEMS)
    .map((key) => `${PREORDER_ITEMS[key]}: ${stats[key]}`)
    .join('; ');
}

function pluralPreorders(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'предзаказ';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'предзаказа';
  return 'предзаказов';
}

function renderPreorderStats() {
  const stats = loadPreorderStats();
  const total = Object.values(stats).reduce((sum, v) => sum + v, 0);

  Object.keys(PREORDER_ITEMS).forEach((key) => {
    const count = stats[key];
    const percent = total > 0 ? Math.round((count / total) * 100) : 0;
    const label = document.getElementById(`stat-label-${key}`);
    const bar = document.getElementById(`stat-bar-${key}`);
    const pill = document.getElementById(`stat-pill-${key}`);
    if (label) label.textContent = `${count} ${pluralPreorders(count)} (${percent}%)`;
    if (bar) bar.style.width = `${total > 0 ? Math.max(percent, 4) : 0}%`;
    if (pill) pill.textContent = String(count);
  });

  const totalEl = document.getElementById('stat-total-count');
  if (totalEl) totalEl.textContent = String(total);
}

function initPreorderDemand() {
  const buttons = document.querySelectorAll('.preorder-btn');
  if (!buttons.length) return;

  renderPreorderStats();

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preorder-key');
      const product = btn.getAttribute('data-product');
      if (!key || !(key in PREORDER_ITEMS)) return;

      const stats = loadPreorderStats();
      stats[key] += 1;
      savePreorderStats(stats);
      renderPreorderStats();

      const select = document.getElementById('product-select');
      if (select && product) select.value = product;

      trackMetrikaGoal('preorder_click', { product: PREORDER_ITEMS[key] });
      trackMetrikaGoal(`preorder_${key}`, { product: PREORDER_ITEMS[key] });
      showToast('Интерес учтён! Оставьте контакты — сообщим о старте продаж');
      document.getElementById('order')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setTimeout(() => document.getElementById('customer-name')?.focus(), 450);
    });
  });
}

const PRODUCT_DETAILS = {
  classic: {
    category: 'Виды свечей',
    title: 'Классическая свеча из вощины',
    burn: 'до 2 часов горения',
    size: 'Разные оттенки • без упаковки',
    price: '150 ₽',
    img: 'assets/candle-amber.jpg',
    selectValue: 'Классическая свеча из вощины (без упаковки) — 150 ₽',
    composition: 'Лаконичная свеча ручной работы из натуральной пчелиной вощины в разных оттенках — для спокойных вечеров, мягкого света и чистого воздуха в доме.',
    tips: 'Ставьте свечу на устойчивый несгораемый подсвечник вдали от сквозняков и перед зажиганием подрезайте фитиль до 4–5 мм.',
  },
  applique: {
    category: 'Виды свечей',
    title: 'Свеча с объёмной аппликацией ёлочки',
    burn: 'до 2 часов горения',
    size: 'Праздничный декор • без упаковки',
    price: '180 ₽',
    img: 'assets/candle-tree.jpg',
    selectValue: 'Свеча с объёмной аппликацией ёлочки (без упаковки) — 180 ₽',
    composition: 'Свеча с праздничным акцентом дарит ровный свет без копоти и медовый уют ровно на один тихий вечер.',
    tips: 'Не оставляйте свечу с объёмным восковым декором без присмотра и используйте устойчивый подсвечник.',
  },
  fir: {
    category: 'Виды свечей',
    title: 'Свеча «Ёлочка» из натуральной вощины',
    burn: 'до 2 часов горения',
    size: 'Объёмная форма • без упаковки',
    price: '200 ₽',
    img: 'assets/candle-fir-shaped.png',
    selectValue: 'Свеча «Ёлочка» из натуральной вощины (без упаковки) — 200 ₽',
    composition: 'Объёмная форма и живой рельеф пчелиных сот превращают свечу в самостоятельный акцент, который моментально собирает атмосферу праздника.',
    tips: 'Ставьте «Ёлочку» на керамическое блюдце или подставку — так воск прогорит аккуратно и без подтёков на поверхности.',
  },
  set_fir: {
    category: 'Готовый подарок',
    title: 'Набор «Зимняя сказка» (свеча «Ёлочка»)',
    burn: 'до 2 часов горения',
    size: '1 крафт-коробка (оттенок на выбор)',
    price: '250 ₽',
    img: 'assets/set-fir-box.jpg',
    selectValue: 'Набор «Зимняя сказка» (свеча «Ёлочка» в коробке) — 250 ₽',
    composition: 'В один набор входит 1 крафтовая коробка со свечой «Ёлочка» из натуральной вощины (зелёная или жёлтая на выбор), перевязанной джутом, и памяткой внутри — готовый подарок для зимних вечеров.',
    tips: 'Набор — это одна подарочная коробка, полностью готовая к вручению. Укажите желаемый цвет свечи в комментарии к заказу.',
  },
  set_duo: {
    category: 'Готовый подарок',
    title: 'Подарочный набор «Тёплый дуэт»',
    burn: '2 свечи • до 2 часов каждая',
    size: '1 крафт-коробка + открытка',
    price: '350 ₽',
    img: 'assets/set-duo-box.jpg',
    selectValue: 'Подарочный набор «Тёплый дуэт» (2 свечи в коробке) — 350 ₽',
    composition: 'В один набор входит 1 крафтовая коробка: две фактурные свечи из натуральной вощины, перевязанные жгутом, дополненные авторской открыткой — готовый повод для уютного вечера или тёплый подарок.',
    tips: 'Цена указана за одну подарочную коробку. Сочетание оттенков свечей можно указать в пожеланиях к заказу.',
  },
  set_premium: {
    category: 'Пчелакс. Премиум',
    title: '«Пчелакс. Премиум» — сет «Золотой вечер»',
    burn: 'Несколько свечей в наборе',
    size: '1 подарочная коробка + открытка',
    price: '750 ₽',
    img: 'assets/set-premium.jpg',
    selectValue: '«Пчелакс. Премиум» — сет «Золотой вечер» — 750 ₽',
    composition: 'В один набор входит 1 премиальная подарочная коробка с несколькими свечами из натуральной вощины (в классической форме или с ёлочками) и праздничной открыткой для тёплых вечеров без суеты.',
    tips: 'Цена указана за одну подарочную коробку. Укажите в пожеланиях, какие свечи положить — классические или «Ёлочки», и текст для открытки.',
  },
};

function initProductModal() {
  const modal = document.getElementById('product-modal');
  const closeBtn = document.getElementById('close-modal-btn');
  const orderBtn = document.getElementById('modal-order-btn');
  if (!modal) return;

  let currentSelectValue = '';

  const closeModal = () => {
    modal.hidden = true;
  };

  document.querySelectorAll('.details-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-id');
      const item = id ? PRODUCT_DETAILS[id] : null;
      if (!item) return;

      currentSelectValue = item.selectValue;
      document.getElementById('modal-img').src = item.img;
      document.getElementById('modal-img').alt = item.title;
      document.getElementById('modal-category').textContent = item.category;
      document.getElementById('modal-title').textContent = item.title;
      document.getElementById('modal-burn').textContent = item.burn;
      document.getElementById('modal-size').textContent = item.size;
      document.getElementById('modal-composition').textContent = item.composition;
      document.getElementById('modal-tips').textContent = item.tips;
      document.getElementById('modal-price').textContent = item.price;
      modal.hidden = false;
    });
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.hidden) closeModal();
  });

  orderBtn?.addEventListener('click', () => {
    const select = document.getElementById('product-select');
    if (select && currentSelectValue) {
      select.value = currentSelectValue;
    }
    trackMetrikaGoal('order_click', { product: currentSelectValue || 'Из окна подробнее' });
    closeModal();
    document.getElementById('order')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => document.getElementById('customer-name')?.focus(), 450);
  });
}

/* ---------- Яндекс Метрика ---------- */
function initYandexMetrika() {
  if (!YANDEX_METRIKA_ID) return;

  // Отслеживание нажатий на кнопку «Заказать» в шапке и мобильном меню
  document.querySelectorAll('.header-cta, .mobile-menu-cta').forEach((link) => {
    link.addEventListener('click', () => {
      trackMetrikaGoal('order_click', { product: 'Кнопка в шапке' });
    });
  });
}

function trackMetrikaGoal(goalName, params = {}) {
  if (!YANDEX_METRIKA_ID || typeof window.ym !== 'function') return;
  try {
    window.ym(YANDEX_METRIKA_ID, 'reachGoal', goalName, params);
  } catch {
    // ignore analytics errors
  }
}

/* ---------- Кнопки быстрого заказа в MAX и VK ---------- */
function buildOrderMessageFromForm() {
  const product = document.getElementById('product-select')?.value || '';
  const quantity = document.getElementById('quantity')?.value || '1';
  const name = document.getElementById('customer-name')?.value.trim() || '';
  const contact = document.getElementById('contact')?.value.trim() || '';
  const wishes = document.getElementById('wishes')?.value.trim() || '';

  const lines = ['Здравствуйте! Хочу оставить заявку на сайте «Пчелакс»:'];
  if (product) lines.push(`• Товар: ${product}`);
  lines.push(`• Количество: ${quantity} шт.`);
  if (name) lines.push(`• Имя: ${name}`);
  if (contact) lines.push(`• Контакт: ${contact}`);
  if (wishes) lines.push(`• Пожелания / открытка: ${wishes}`);
  return lines.join('\n');
}

function copyTextToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text).then(() => true).catch(() => false);
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return Promise.resolve(ok);
  } catch {
    return Promise.resolve(false);
  }
}

function initMessengerButtons() {
  const buttons = [
    { id: 'btn-order-max', url: MAX_CHAT_URL, key: 'max', label: 'MAX', supportsTextParam: true },
    { id: 'btn-order-vk', url: VK_CHAT_URL, key: 'vk', label: 'VK', supportsTextParam: false },
  ];

  buttons.forEach(({ id, url, key, label, supportsTextParam }) => {
    const link = document.getElementById(id);
    if (!link) return;

    const cleanUrl = (url || '').trim();
    if (cleanUrl) link.href = cleanUrl;

    link.addEventListener('click', (event) => {
      const product = document.getElementById('product-select')?.value || '';
      const orderText = buildOrderMessageFromForm();

      trackMetrikaGoal('messenger_click', { messenger: label, product });
      trackMetrikaGoal(`messenger_${key}`, { product });

      const isPlaceholder = !cleanUrl || cleanUrl.includes('YOUR_MAX_LINK') || cleanUrl.includes('YOUR_VK_ID');
      if (isPlaceholder) {
        event.preventDefault();
        copyTextToClipboard(orderText);
        showToast(`Ссылка на ${label} пока заглушка — текст заявки уже скопирован для проверки`);
        return;
      }

      if (supportsTextParam) {
        const sep = cleanUrl.includes('?') ? '&' : '?';
        link.href = `${cleanUrl}${sep}text=${encodeURIComponent(orderText)}`;
      } else {
        link.href = cleanUrl;
      }

      copyTextToClipboard(orderText).then((copied) => {
        if (copied) {
          showToast(`Заявка скопирована — нажмите «Вставить» в чате ${label}`);
        }
      });
    });
  });
}
