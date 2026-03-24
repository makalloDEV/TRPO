# Система подбора кандидатов для банка

Проект реализует поиск кандидатов по вакансиям банка с необязательными фильтрами. Пользователь может выбрать вакансию, возраст, пол, город, стаж, образование, формат занятости и ключевой навык, после чего получает список подходящих специалистов с описанием и контактными данными.

## Стек

- Backend: NestJS
- ORM: Prisma
- Frontend: React + Vite
- База данных: PostgreSQL в Docker Compose

## Структура

- `backend` — API, Prisma schema, миграции и seed-данные
- `frontend` — интерфейс поиска и отображения кандидатов
- `frontend-alt` — альтернативный фронтенд в отдельном визуальном стиле
- `docker-compose.yml` — контейнер PostgreSQL

## Быстрый старт

1. Поднимите базу данных:

   ```bash
   docker-compose up -d db
   ```

   В проекте используется порт `5433`, потому что на компьютере может быть занят стандартный `5432` локальным PostgreSQL.

2. Создайте файл `backend/.env` на основе примера `backend/.env.example`.

3. Установите зависимости из корня проекта:

   ```bash
   npm install
   ```

4. Сгенерируйте Prisma Client и примените миграции:

   ```bash
   npm --workspace backend run prisma:generate
   npm --workspace backend run prisma:migrate:deploy
   npm --workspace backend run seed
   ```

5. Запустите backend:

   ```bash
   npm --workspace backend run start:dev
   ```

6. В отдельном терминале запустите frontend:

   ```bash
   npm --workspace frontend run dev
   ```

7. Если нужен второй, полностью отдельный интерфейс, запустите альтернативный frontend:

   ```bash
   npm --workspace frontend-alt run dev
   ```

   Он будет доступен по адресу `http://localhost:5174`.

## Troubleshooting

Если Prisma в Windows-пути с кириллицей выдает `Schema engine error`, используйте один из вариантов:

1. Переместите проект в каталог с ASCII-путем, например `C:\projects\bank-candidate-matcher`.
2. Либо используйте подготовленные SQL-файлы:

   ```bash
   docker-compose up -d db
   docker cp backend/prisma/migrations/20260324230000_init/migration.sql bank-candidates-db:/tmp/migration.sql
   docker exec bank-candidates-db psql -U postgres -d bank_candidates -f /tmp/migration.sql
   docker cp backend/prisma/seed.sql bank-candidates-db:/tmp/seed.sql
   docker exec bank-candidates-db psql -U postgres -d bank_candidates -f /tmp/seed.sql
   ```

В самом приложении Prisma ORM все равно используется для API-запросов и работы backend с данными.

Если на компьютере уже установлен локальный PostgreSQL и он занимает `5432`, строка подключения для проекта должна быть такой:

```bash
postgresql://postgres:postgres@127.0.0.1:5433/bank_candidates?schema=public
```

## API

- `GET /api/vacancies` — список вакансий для селектора
- `GET /api/candidates` — поиск кандидатов по query-параметрам

Поддерживаемые параметры поиска:

- `vacancyId`
- `gender`
- `city`
- `minAge`
- `maxAge`
- `minExperienceYears`
- `educationLevel`
- `employmentType`
- `skills`

Все параметры необязательны.

## Подключение к Git

Если проект еще не подключен к Git, выполните шаги ниже из корня проекта.

### 1. Настройка Git

Проверьте, установлен ли Git:

```bash
git --version
```

Если имя и email еще не настроены:

```bash
git config --global user.name "Ваше Имя"
git config --global user.email "you@example.com"
```

### 2. Инициализация репозитория

```bash
git init
git add .
git commit -m "Initial commit"
```

### 3. Создание удаленного репозитория

Создайте пустой репозиторий на GitHub, GitLab или другом сервисе без `README`, `.gitignore` и лицензии, если хотите запушить текущие файлы как есть.

### 4. Подключение через SSH

Этот вариант удобнее для постоянной работы.

Сгенерируйте ключ:

```bash
ssh-keygen -t ed25519 -C "you@example.com"
```

Запустите ssh-agent и добавьте ключ:

```bash
ssh-agent -s
ssh-add %USERPROFILE%\.ssh\id_ed25519
```

Скопируйте публичный ключ:

```bash
type %USERPROFILE%\.ssh\id_ed25519.pub
```

Добавьте его в аккаунт GitHub:

- `Settings`
- `SSH and GPG keys`
- `New SSH key`

Проверьте подключение:

```bash
ssh -T git@github.com
```

Подключите удаленный репозиторий и отправьте код:

```bash
git remote add origin git@github.com:USERNAME/REPOSITORY.git
git branch -M main
git push -u origin main
```

### 5. Подключение через HTTPS

Если SSH не нужен, можно использовать HTTPS:

```bash
git remote add origin https://github.com/USERNAME/REPOSITORY.git
git branch -M main
git push -u origin main
```

При push GitHub попросит логин и токен доступа вместо пароля.

### 6. Проверка подключения

Проверить текущий remote:

```bash
git remote -v
```

Проверить статус файлов:

```bash
git status
```

### 7. Дальнейшая работа

Типовой цикл после изменений:

```bash
git add .
git commit -m "Описание изменений"
git push
```

## Что уже подготовлено

- Описана Prisma-схема для вакансий и кандидатов
- Добавлена SQL-миграция и сиды с тестовыми данными
- Реализован NestJS API для фильтрации специалистов
- Собран React-интерфейс с одной формой подбора и карточками кандидатов
- Настроен `docker-compose.yml` для PostgreSQL
