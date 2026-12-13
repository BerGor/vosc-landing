// Укажите ваш ник в Telegram без @ (например, 'my_candles_shop'),
// чтобы после нажатия «Оформить заказ» открывался чат с готовым текстом заявки.
// Если оставить пустым, форма работает в демонстрационном режиме на странице.
const TELEGRAM_USERNAME = '';

document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initOrderForm();
});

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
      feedback.textContent = 'Пожалуйста, укажите имя и контакт (телефон или Telegram), чтобы мы могли связаться с вами.';
      feedback.className = 'form-note is-error';
      return;
    }

    if (TELEGRAM_USERNAME) {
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
      const tgUrl = `https://t.me/${TELEGRAM_USERNAME}?text=${encodeURIComponent(lines.join('\n'))}`;
      window.open(tgUrl, '_blank', 'noopener,noreferrer');
      feedback.textContent = `Спасибо, ${name}! Открываем Telegram для отправки заявки.`;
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
