// Укажите ваш ник в Telegram без @ (например, 'my_candles_shop'),
// чтобы после нажатия «Оформить заказ» открывался чат с готовым текстом заявки.
// Если оставить пустым, форма работает в демонстрационном режиме на странице.
const TELEGRAM_USERNAME = 'gorKr87';

document.addEventListener('DOMContentLoaded', () => {
  initMobileMenu();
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
    if (window.innerWidth > 768 && toggleBtn.getAttribute('aria-expanded') === 'true') {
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
    { selector: '.section-head', variant: '', stagger: 0 },
    { selector: '.product-card', variant: 'reveal-scale', stagger: 120 },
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

  // Handle order form submission with friendly validation
  orderForm?.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!feedback) return;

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

    const cleanUsername = TELEGRAM_USERNAME.trim().replace(/^@/, '');

    if (cleanUsername) {
      const lines = [
        'Здравствуйте! Хочу заказать свечи «Тёплая Вощина»:',
        `• Товар: ${product}`,
        `• Количество: ${quantity}`,
        `• Имя: ${name}`,
        `• Контакт: ${contact}`,
      ];
      if (wishes) {
        lines.push(`• Пожелания: ${wishes}`);
      }
      const tgUrl = `https://t.me/${encodeURIComponent(cleanUsername)}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(tgUrl, '_blank', 'noopener,noreferrer');

      feedback.textContent = `Спасибо, ${name}! Открываем чат с @${cleanUsername}… `;
      const fallbackLink = document.createElement('a');
      fallbackLink.href = tgUrl;
      fallbackLink.target = '_blank';
      fallbackLink.rel = 'noopener noreferrer';
      fallbackLink.textContent = 'Нажмите сюда, если Telegram не открылся';
      fallbackLink.style.textDecoration = 'underline';
      feedback.appendChild(fallbackLink);
    } else {
      feedback.textContent = `Спасибо, ${name}! Заявка на «${product}» (${quantity} шт.) принята — скоро напишем вам по контакту ${contact}.`;
    }

    feedback.className = 'form-note is-success';
    orderForm.reset();
    if (productSelect) {
      productSelect.value = product;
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

