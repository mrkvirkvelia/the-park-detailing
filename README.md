# The Park Detailing: сайт и запись на мойку

Запуск: `python3 server.py`, сайт на http://localhost:8770, админка на http://localhost:8770/admin.
Тесты: `python3 test_server.py`. Зависимостей нет, нужен Python 3.9+.

- Правила записи (часы, 3 бокса, шаг 30 минут, последняя запись в 18:00) стоят в начале `server.py`.
- Услуги, цены и минуты по умолчанию: `services.json` (три языка). Правки из админки хранятся в базе и важнее файла.
- Пароль админки: переменная `ADMIN_PASSWORD`, иначе файл `data/admin-password.txt` (создаётся при первом запуске).
- База: `data/park.db`. Её нужно копировать в бэкап. Папка `data/` не попадает в git.
- Логотип: `public/logo.svg` и `public/icon.svg`, обведены со скриншота. Фирменный синий `#047fc3`.
- На сервере: поставить за nginx или Caddy с https, задать `SECURE_COOKIE=1`.
- Настоящие записи через GitHub Pages не работают: их хранит `server.py`, ему нужен хостинг с Python и постоянным диском.
- Пробная версия без сервера: `python3 build_demo.py` собирает папку `docs/` для GitHub Pages.
