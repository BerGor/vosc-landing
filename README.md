# Тёплая Вощина — лендинг натуральных свечей

Статический лендинг для свечей ручной работы из 100% натуральной медовой вощины (HTML5 + CSS3 + Vanilla JS), подготовленный к бесплатной публикации на **GitHub Pages**.

## Что сделано в проекте

- **Чистая структура в корне:** `index.html`, `styles.css`, `script.js`, `assets/gift-box.jpg` (без служебных файлов `__MACOSX`).
- **Оптимизация и SEO:**
  - добавлен векторный фавикон [`favicon.svg`](favicon.svg);
  - добавлены Open Graph-теги (`og:title`, `og:description`, `og:image`) и `theme-color`, унифицировано название «Тёплая Вощина»;
  - фото [`assets/gift-box.jpg`](assets/gift-box.jpg) сжато с **810 КБ до 212 КБ** без потери разрешения (`1152×864`);
  - в [`script.js`](script.js) добавлена константа `TELEGRAM_USERNAME` — достаточно вписать туда свой ник без `@`, и заявки начнут открываться готовым сообщением в Telegram.
- **Инфраструктура GitHub Pages:** добавлены `.nojekyll`, `.gitignore` и автодеплой [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml).

---

## Как бесплатно запустить сайт на GitHub Pages (4 шага)

GitHub Pages полностью бесплатен для **публичных (Public)** репозиториев и сразу выдаёт HTTPS-сертификат.

1. **Создайте репозиторий на GitHub**
   - Перейдите на [github.com/new](https://github.com/new).
   - Укажите имя (например, `vosc-landing`), выберите **Public**.
   - **Не** ставьте галочки *Add a README*, *.gitignore* и *License* — репозиторий должен быть пустым.
   - Нажмите **Create repository**.

2. **Отправьте проект из этой папки на GitHub**
   Откройте терминал в корне проекта и выполните (подставив ваш логин и имя репозитория):
   ```powershell
   git remote add origin https://github.com/<ВАШ_ЛОГИН>/<ИМЯ_РЕПОЗИТОРИЯ>.git
   git push -u origin main
   ```
   *(Если вы ещё не авторизовывались в Git на этом ПК, откроется стандартное окно входа в GitHub.)*

3. **Включите GitHub Pages**
   - Откройте ваш репозиторий на GitHub → вкладка **Settings** → в левом меню **Pages**.
   - В блоке **Build and deployment → Source** выберите **GitHub Actions** *(или классический вариант: **Deploy from a branch** → ветка `main` → папка `/ (root)` → **Save**)*.

4. **Откройте готовый сайт**
   - Через 1–2 минуты статус деплоя появится во вкладке **Actions** (или вверху **Settings → Pages**).
   - Сайт станет доступен бесплатно по адресу:
     `https://<ВАШ_ЛОГИН>.github.io/<ИМЯ_РЕПОЗИТОРИЯ>/`

---

## Настройка приёма заявок в Telegram

Чтобы получать реальные заявки в Telegram, откройте [`script.js`](script.js) и впишите свой ник без `@` в 4-ю строку:

```js
const TELEGRAM_USERNAME = 'ваш_ник';
```

Затем сохраните и отправьте обновление:

```powershell
git add script.js
git commit -m "Enable Telegram orders"
git push
```

После `git push` сайт на GitHub Pages обновится автоматически.
