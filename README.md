# Лабораторная работа № 7

## Адаптивность, PWA, GitHub Pages и HTTPS для приложения «Эпоха» — определение хронологического слоя текста по словарям архаизмов

Демо на GitHub Pages (только mock): https://kubiknetrubik.github.io/epocha_frontend/

Услуга в проекте — исторический словарь архаизмов (таблица `archaism_dicts`). У каждого словаря есть
**нижняя дата** и **верхняя дата** — период, в который слова словаря вошли в язык. Гость ищет словари
по нижней дате и смотрит их в ленте, создатель (авторизованный пользователь) также добавляет свои
словари, ставит лайки и удаляет свои словари.

Стек: React 19, TypeScript, Vite, React Router, React-Bootstrap, Redux Toolkit, Axios,
swagger-typescript-api, vite-plugin-pwa, gh-pages. Бэкенд (NestJS): https://github.com/kubiknetrubik/epocha

## Запуск

1. Запустить бэкенд (ветка `auth`): PostgreSQL, Redis и Silo (MinIO) через `docker compose up -d`,
   затем `npm run start` — веб-сервис на `http://localhost:3000`, Swagger на `http://localhost:3000/api`.
2. Фронтенд:

```bash
npm install
npm run generate-api   # кодогенерация клиента из Swagger (бэкенд должен быть запущен)
npm run dev            # http(s)://localhost:5173 и по IP ноутбука в локальной сети
npm run build          # сборка в dist/
```

Без запущенного бэкенда гость видит mock-данные (см. «Mock при недоступном сервисе»).

## ЛР-7: адаптивность, PWA, Pages, HTTPS

### GitHub Pages (только mock)

```bash
npm run deploy   # predeploy: build:pages → vite build --mode pages, dist/index.html → dist/404.html; затем gh-pages -d dist
```

- `vite.config.ts`: в режиме `pages` `base = '/epocha_frontend/'` (имя репозитория), иначе `/`.
- `main.tsx`: `<BrowserRouter basename={import.meta.env.BASE_URL}>` — маршруты внутри подпапки.
- Файлы из `public` подключаются через `withBase('icons/…')` (`Routes.ts`), чтобы путь включал base.
- `IS_PAGES` (`Routes.ts`): на Pages бэкенда нет, поэтому thunk списка и ленты сразу отдают mock.
- `404.html` — копия `index.html`: Pages открывает приложение и при прямом заходе на `/epocha_frontend/feed/3`.
- В настройках репозитория: Settings → Pages → Source: ветка `gh-pages`, папка `/ (root)`.

### PWA (`vite-plugin-pwa`)

- `manifest.webmanifest` создаётся из `VitePWA({ manifest })`: название «Эпоха», иконки `pwa-192x192.png`,
  `pwa-512x512.png`, `maskable-512x512.png`, `display: standalone`, цвета приложения.
- Service worker (`registerSW` в `main.tsx`) кэширует код, иконки, mock-картинки и видео —
  установленное приложение работает офлайн.
- Установка: в браузере телефона «Добавить на главный экран» / «Установить приложение».

### HTTPS и доступ с телефона

Сервер Vite — обратный прокси (`/api` → NestJS `:3000`, `/media` → Silo `:9000`). HTTPS включает
плагин `vite-plugin-mkcert`: при первом `npm run dev` он скачивает утилиту mkcert, создаёт свой центр
сертификации (`~/.vite-plugin-mkcert/rootCA.pem`) и сертификат на `localhost`, `127.0.0.1` и IP ноутбука
в локальной сети. Сертификаты лежат вне проекта и в git не попадают.

```bash
npm run dev        # https://localhost:5173 и https://192.168.1.20:5173
```

`server.host: true` открывает сервер в локальной сети: телефон в той же Wi-Fi сети открывает
`https://<IP ноутбука>:5173`, все запросы к бэкенду идут через прокси на ноутбуке. Чтобы браузер
доверял сертификату и регистрировал Service Worker, `rootCA.pem` устанавливается как доверенный
корневой сертификат (Windows: «Доверенные корневые центры сертификации», Android: «Установить
сертификат → Сертификат ЦС»).

### Адаптивность (`index.css`)

| Ширина экрана | Колонок в плитке | Ширина карточки |
| --- | --- | --- |
| меньше 344px | 1 | вся ширина |
| 344–599px (телефон) | 2 | от 160px (`flex: 1 1 160px`) |
| от 600px (планшет, ноутбук) | 3 | от 220px (`flex-basis: 220px`), плитка не шире 760px |

- Плитка: `display: flex; flex-wrap: wrap; gap: 12px` — карточки переносятся на новую строку.
- Лента: на широком экране карточка описания по центру, не шире 560px, крупнее шрифты.
- Формы входа и добавления — не шире 480px, нижняя панель — не шире 560px, по центру.

## Как устроено

### Прокси (`vite.config.ts`)

Браузер обращается только к `localhost:5173`, дев-сервер Vite проксирует запросы, поэтому нет проблемы CORS
и браузер сам отправляет куку сессии `sessionId`:

| Маршрут | Куда | Что |
| --- | --- | --- |
| `/api` | `http://localhost:3000` | веб-сервис NestJS |
| `/media` | `http://localhost:9000` | Silo (MinIO), бакет `media` с изображениями и видео |

Ссылки из ответов API вида `http://localhost:9000/media/img-….jpg` переводятся в `/media/img-….jpg`
функцией `toProxyUrl` (`src/api/index.ts`).

### Кодогенерация (`scripts/generate-api.mjs`)

`npm run generate-api` скачивает спецификацию `http://localhost:3000/api-json` и создаёт типизированный
axios-клиент `src/api/Api.ts`. Методы сгруппированы по ресурсам и названы по операциям бэкенда:

| Метод клиента | HTTP-запрос |
| --- | --- |
| `api.dicts.list` | `GET /api/dicts?startDate=` |
| `api.dicts.feed` | `GET /api/dicts/feed?id=&next=` |
| `api.dicts.draft` | `GET /api/dicts/draft` |
| `api.dicts.create` | `POST /api/dicts` (multipart: title, image, video) |
| `api.dicts.publish` | `PUT /api/dicts/{id}/publish` |
| `api.dicts.remove` | `DELETE /api/dicts/{id}` |
| `api.dicts.like` | `POST /api/dicts/{id}/like` |
| `api.users.login` | `POST /api/users/login` |
| `api.users.logout` | `POST /api/users/logout` |

Регистрация (`POST /api/users/register`) во фронтенде не используется. Типы `DictListItemDto`,
`DictFeedDto`, `DictDetailDto` тоже берутся из сгенерированного кода (`src/modules/types.ts`).

### Redux Toolkit (`src/store`)

| Слайс | Состояние | Действия |
| --- | --- | --- |
| `archaismDicts` | `startDate` (фильтр), `list`, `feed`, `draft`, `listLoading`, `feedLoading`, `draftLoading`, `saving`, `isMock`, `error` | `setStartDate`, `resetFilter`, `clearError` и 7 thunk |
| `user` | `username`, `isAuthenticated` | `setUser`, `resetUser` |

**Словари — 7 thunk** (`createAsyncThunk`, внутри методы сгенерированного клиента):

| Thunk | Метод клиента |
| --- | --- |
| `fetchArchaismDicts` | `api.dicts.list` с фильтром `startDate` из store |
| `fetchArchaismDictFeed` | `api.dicts.feed` |
| `fetchArchaismDictDraft` | `api.dicts.draft` |
| `createArchaismDictDraft` | `api.dicts.create` |
| `publishArchaismDict` | `api.dicts.publish` |
| `deleteArchaismDict` | `api.dicts.remove` |
| `likeArchaismDict` | `api.dicts.like` |

Каждый thunk порождает действия `pending`, `fulfilled`, `rejected`, которые обрабатываются в `extraReducers`.

**Аутентификация — простой вариант без thunk** (как в лекции 10): страница входа и кнопка «Выход» сами
вызывают `api.users.login` / `api.users.logout`, а в store отправляют обычные действия `setUser` и
`resetUser`. Сессия хранится в Redis на бэкенде, браузер хранит HttpOnly-куку `sessionId`.
`localStorage` не используется, поэтому после обновления страницы (F5) приложение снова в состоянии
гостя, а кука остаётся во вкладке Application.

### Mock при недоступном сервисе

Если веб-сервис не отвечает (нет ответа или прокси вернул 5xx) и пользователь — гость, thunk списка и ленты
завершается `rejected` со значением `USE_MOCK`, и reducer подставляет данные из `src/modules/mock.ts`
с тем же фильтром. Над плиткой появляется предупреждение «Сервер недоступен — показаны демо-данные».

## Страницы приложения

### 1. Лента — `/feed`, `/feed/:id`

Доступна всем. На весь экран показывается видео словаря, поверх — карточка с названием и описанием и
боковая панель.

- `/feed/:id` — `GET /api/dicts/feed?id=…`.
- `/feed` без `id` — сначала загружается список (с учётом фильтра), открывается самый свежий словарь `/feed/:id`.
  Запрос ленты без `id` на бэкенде возвращает 400.
- Видео берётся из Silo (MinIO) через прокси `/media`; если `videoUrl` пустое или файл недоступен —
  `DefaultVideo.mp4`.

| Элемент | Тип | Что делает |
| --- | --- | --- |
| Название словаря | Заголовок | Название открытого словаря. |
| Краткое описание | Текст | В свёрнутом виде до двух строк. |
| Шеврон «Больше» / «Меньше» | Кнопка | Раскрывает и сворачивает описание. |
| ♡ и число под ним | Кнопка «Лайк» | Создатель ставит или снимает лайк (`likeArchaismDict`), сердце закрашивается, счётчик обновляется. Для гостя кнопка неактивна. |
| ↓ «Следующий» | Кнопка | `GET /api/dicts/feed?id=…&next=true`, затем адрес меняется на `/feed/:id` следующего словаря (по кругу). |
| «Даты» | Текст | Нижняя и верхняя даты словаря. |

### 2. Плитка — `/catalog`

Доступна всем. Опубликованные словари в две колонки, свежие сверху.

| Элемент | Тип | Что делает |
| --- | --- | --- |
| Нижняя дата | Поле выбора даты | Значение фильтра. Пустое поле — все словари. |
| «Искать» | Кнопка | Записывает дату в store (`setStartDate`) и загружает список `GET /api/dicts?startDate=…`. |
| Обложка | Изображение | Из Silo (MinIO) через прокси; если пусто или не загрузилось — `DefaultImage.jpg`. |
| Название, ♡ и число, «Нижняя дата» | Текст | Данные словаря. |
| «Удалить» | Кнопка | Только у своих словарей создателя (`isMine = 1`): `DELETE /api/dicts/{id}`, карточка исчезает. |
| Карточка | Ссылка | Открывает ленту с этого словаря `/feed/:id`. |

Фильтр хранится в Redux, поэтому сохраняется при переходе в ленту и обратно. При выходе пользователя
фильтр сбрасывается (`resetFilter`).

### 3. Добавление — `/add`

Доступна создателю (гость перенаправляется на страницу входа). Добавление в два шага —
**две кнопки и два статуса**. При открытии загружается черновик пользователя `GET /api/dicts/draft`.

**Шаг 1. Черновика нет** — словарь создаётся только по кнопке «Далее» (статус `draft`).

| Элемент | Тип | Что делает |
| --- | --- | --- |
| Предпросмотр | Изображение | Выбранная картинка сразу после выбора файла. |
| Изображение | Выбор файла | Обязательно: jpeg, png, webp или gif. |
| Видео | Выбор файла | Обязательно: mp4 или webm. |
| Название | Текстовое поле | Обязательно, до 50 символов. |
| «Далее» | Кнопка | `POST /api/dicts` (multipart) — черновик с файлами в Silo (MinIO), страница переходит к шагу 2. |

**Шаг 2. Черновик есть** — страница открывается с заполненными полями и только кнопкой «Опубликовать»
(статус `published`). Изображение и видео здесь не меняются.

| Элемент | Тип | Что делает |
| --- | --- | --- |
| Изображение и название черновика | Изображение, текст | Из черновика, только просмотр. |
| Краткое описание | Многострочное поле | Текст для ленты, необязательно. |
| Нижняя дата, Верхняя дата | Поля выбора даты | Период вхождения слов в язык, обязательны. |
| «Опубликовать» | Кнопка | `PUT /api/dicts/{id}/publish` с описанием и датами, затем переход на плитку. |

### 4. Вход — `/login`

Доступна гостю.

| Элемент | Тип | Что делает |
| --- | --- | --- |
| Логин | Текстовое поле | Имя пользователя. |
| Пароль | Поле пароля | Пароль, символы скрыты. |
| «Войти» | Кнопка | `POST /api/users/login`, при успехе `setUser` и переход на плитку. При ошибке — «Неверный логин или пароль». |

## Нижняя навигационная панель

| Пункт | Гость | Создатель |
| --- | --- | --- |
| Лента | открывает ленту | открывает ленту |
| Добавление | неактивен | открывает страницу добавления |
| Плитка | открывает плитку | открывает плитку |
| Вход / Выход | «Вход» — страница входа | «Выход» — `POST /api/users/logout`, `resetUser`, `resetFilter`, переход в ленту |

## Структура проекта

```
scripts/generate-api.mjs              кодогенерация клиента из Swagger
public/
  DefaultImage.jpg, DefaultVideo.mp4  изображение и видео по умолчанию
  icons/                              иконки (в т. ч. logoutsmall.svg, heartfilled.svg)
  mock/                               файлы mock-словарей
src/
  api/Api.ts                          сгенерированный axios-клиент (не редактировать вручную)
  api/index.ts                        экземпляр клиента, toProxyUrl
  store/index.ts                      configureStore, типизированные хуки
  store/archaismDictsSlice.ts         фильтр, словари, 7 thunk
  store/userSlice.ts                  состояние пользователя
  modules/mock.ts, mockApi.ts         mock-коллекция и выборка из неё
  modules/types.ts                    типы из сгенерированного кода
  components/                         BottomNav, StartDateFilter, ArchaismDictCard
  pages/                              FeedPage, CatalogPage, AddPage, LoginPage
```
