// Укажите вашу почту (или защищённый ID из письма активации FormSubmit),
// чтобы заявки с сайта приходили прямо на e-mail.
// Пример: const ORDER_EMAIL = 'example@mail.ru';
const ORDER_EMAIL = 'gor_@bk.ru';

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
  initEveningGlow();
  initHeroGallery();
  initCatalogFilter();
  initProductModal();
  initScrollAnimations();
  initOrderForm();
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

    const targetEmail = ORDER_EMAIL.trim();
    if (!targetEmail) {
      feedback.textContent = `Спасибо, ${name}! Заявка на «${product}» (${quantity} шт.) принята в демо-режиме (укажите почту в ORDER_EMAIL в script.js для реальной отправки).`;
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
      const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(targetEmail)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `Новая заявка: ${product} — Янтарица`,
          _template: 'table',
          _captcha: 'false',
          Товар: product,
          Количество: `${quantity} шт.`,
          Имя: name,
          Контакт: contact,
          Пожелания: wishes || '—',
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      feedback.textContent = `Спасибо, ${name}! Заявка на «${product}» (${quantity} шт.) отправлена — скоро свяжемся с вами по контакту ${contact}.`;
      feedback.className = 'form-note is-success';
      orderForm.reset();
      if (productSelect) {
        productSelect.value = product;
      }
    } catch {
      const subject = encodeURIComponent(`Заказ свечей «Янтарица»: ${product}`);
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

function initHeroGallery() {
  const mainPhoto = document.getElementById('hero-main-photo');
  const captionEl = document.getElementById('hero-photo-caption');
  const thumbs = document.querySelectorAll('.hero-thumb');
  if (!mainPhoto || !thumbs.length) return;

  thumbs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-src');
      const caption = btn.getAttribute('data-caption');
      if (!src) return;

      mainPhoto.src = src;
      if (caption && captionEl) {
        captionEl.textContent = caption;
      }
      thumbs.forEach((t) => t.classList.remove('is-active'));
      btn.classList.add('is-active');
    });
  });
}

function initCatalogFilter() {
  const filterWrap = document.getElementById('filter-buttons');
  const cards = document.querySelectorAll('#products-grid .product-card');
  if (!filterWrap || !cards.length) return;

  filterWrap.addEventListener('click', (event) => {
    const btn = event.target.closest('.filter-btn');
    if (!btn) return;

    const filter = btn.getAttribute('data-filter') || 'all';
    filterWrap.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
    btn.classList.add('is-active');

    cards.forEach((card) => {
      const cat = card.getAttribute('data-category');
      card.hidden = filter !== 'all' && cat !== filter;
    });
  });
}

const PRODUCT_DETAILS = {
  amber: {
    category: 'Медовый уют',
    title: 'Классическая медовая вощина',
    burn: 'до 22 часов горения',
    size: 'Высота 13 см • 100% воск',
    price: '790 ₽',
    img: 'assets/candle-amber.jpg',
    selectValue: 'Классическая медовая вощина (13 см)',
    composition: '100% натуральная пасечная вощина первого отжима и плетёный фитиль из небелёного хлопка. Источает тёплый аромат мёда и прополиса без синтетических отдушек.',
    tips: 'Подрезайте фитиль до 4–5 мм перед каждым зажиганием и ставьте свечу на керамическое блюдце вдали от сквозняков.',
  },
  pink: {
    category: 'Вечерний релакс',
    title: 'Нежный розовый мёд',
    burn: 'до 22 часов горения',
    size: 'Высота 13 см • Ручная скрутка',
    price: '850 ₽',
    img: 'assets/candle-pink.jpg',
    selectValue: 'Нежный розовый мёд (13 см)',
    composition: 'Натуральная пчелиная вощина нежного пудрово-розового оттенка и хлопковый фитиль. Создаёт мягкое камерное освещение для вечернего отдыха.',
    tips: 'Идеальна за 40 минут до сна или для уютного ужина. Гасите пламя накрытием, чтобы сохранить медовый аромат.',
  },
  tree: {
    category: 'Особая серия',
    title: 'Зимняя хвоя с ёлочкой',
    burn: 'до 24 часов горения',
    size: 'Высота 13 см • Ручной декор',
    price: '950 ₽',
    img: 'assets/candle-tree.jpg',
    selectValue: 'Зимняя хвоя с ёлочкой (13 см)',
    composition: 'Фактурная голубовато-хвойная вощина с объёмной аппликацией золотистой ёлочки из медовых сот. Атмосферный акцент для зимних вечеров и подарков.',
    tips: 'Не оставляйте свечу с объёмным восковым декором без присмотра и используйте устойчивый подсвечник.',
  },
  melissa: {
    category: 'Антистресс-дуэт',
    title: 'Дуэт «Классика и Мелисса»',
    burn: '2 × 22 часа горения',
    size: '2 свечи 13 см в крафт-боксе',
    price: '1 690 ₽',
    img: 'assets/gift-box.jpg',
    selectValue: 'Подарочный набор (Классическая + Мелисса)',
    composition: 'Две свечи ручной скрутки: классическая янтарная и вощина с сушёными листьями мелиссы. Упакованы в крафт-коробку с окошком, наполнителем и открыткой.',
    tips: 'При горении свечи с травами листочки мелиссы мягко согреваются в воске — следите за пламенем и не оставляйте без внимания.',
  },
  giftset: {
    category: 'Подарочные наборы',
    title: 'Подарочный сет «Зимний уют»',
    burn: '2 × 22 часа горения',
    size: 'Крафт-бокс с окошком и джутом',
    price: '1 790 ₽',
    img: 'assets/candle-giftset.jpg',
    selectValue: 'Подарочный сет «Зимний уют» (2 свечи)',
    composition: 'Готовый подарок: две фактурные свечи из натуральной пасечной вощины (пудрово-розовая и хвойно-голубая), перевязанные джутом с авторской открыткой.',
    tips: 'Внутри коробки уже вложена памятка по уходу за вощеными свечами — набор полностью готов к вручению.',
  },
  trio: {
    category: 'Подарочные наборы',
    title: 'Коллекционное трио «Янтарица»',
    burn: 'до 68 часов суммарно',
    size: '3 свечи 13 см • Полный сет',
    price: '2 490 ₽',
    img: 'assets/candles-collection.jpg',
    selectValue: 'Коллекционное трио «Янтарица» (3 свечи)',
    composition: 'Три свечи ручной работы в одном наборе: «Классическая медовая», «Нежный розовый мёд» и «Зимняя хвоя с ёлочкой» в праздничной крафт-упаковке.',
    tips: 'Зажигайте свечи по одной под настроение вечера или создайте тёплую композицию из трёх огней для особого повода.',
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
    closeModal();
    document.getElementById('order')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => document.getElementById('customer-name')?.focus(), 450);
  });
}
