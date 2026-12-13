// Укажите ваш ник в Telegram без @ (например, 'my_candles_shop'),
// чтобы после нажатия «Оформить заказ» открывался чат с готовым текстом заявки.
// Если оставить пустым, форма работает в демонстрационном режиме на странице.
const TELEGRAM_USERNAME = '';

document.addEventListener('DOMContentLoaded', () => {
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
});
