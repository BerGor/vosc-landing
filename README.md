# Тёплая Вощина — лендинг натуральных свечей

Статический лендинг для свечей ручной работы из 100% натуральной медовой вощины (HTML5 + CSS3 + Vanilla JS), готовый к бесплатной публикации на **GitHub Pages**.

## Настройка приёма заявок в Telegram

В файле `script.js` в первой строке укажите ваш ник в Telegram (без `@`):

```js
const TELEGRAM_USERNAME = 'your_telegram_username';
```

После этого нажатие кнопки «Оформить заказ» будет открывать чат в Telegram с уже заполненным текстом заявки.

## Бесплатный запуск на GitHub Pages

1. Создайте новый **публичный** (Public) репозиторий на [github.com/new](https://github.com/new) (без добавления README и `.gitignore`).
2. Привяжите локальный репозиторий и отправьте код:
   ```bash
   git remote add origin https://github.com/<ВАШ_ЛОГИН>/<ИМЯ_РЕПОЗИТОРИЯ>.git
   git push -u origin main
   ```
3. В репозитории откройте **Settings → Pages**:
   - В блоке **Build and deployment → Source** выберите **GitHub Actions** (или **Deploy from a branch** → ветка `main`, папка `/ (root)`).
4. Через 1–2 минуты сайт откроется по адресу:
   `https://<ВАШ_ЛОГИН>.github.io/<ИМЯ_РЕПОЗИТОРИЯ>/`
