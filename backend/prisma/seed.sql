TRUNCATE TABLE "Candidate", "Vacancy" RESTART IDENTITY CASCADE;

INSERT INTO "Vacancy" ("id", "title", "department", "city", "employmentType", "description", "requirements")
VALUES
  (
    1,
    'Frontend-разработчик',
    'Цифровой банк',
    'Екатеринбург',
    'FULL_TIME',
    'Разработка внутренних банковских интерфейсов для HR и операционных команд.',
    'React, TypeScript, REST API, командная работа.'
  ),
  (
    2,
    'Риск-аналитик',
    'Управление рисками',
    'Москва',
    'FULL_TIME',
    'Оценка профилей заемщиков и анализ риск-факторов.',
    'SQL, аналитика, регуляторная отчетность, внимательность.'
  ),
  (
    3,
    'HR-специалист',
    'Отдел персонала',
    'Санкт-Петербург',
    'PART_TIME',
    'Подбор кандидатов, проведение интервью и сопровождение найма.',
    'Коммуникация, рекрутинговые воронки, оценка кандидатов.'
  ),
  (
    4,
    'Инженер поддержки',
    'ИТ-поддержка',
    'Новосибирск',
    'CONTRACT',
    'Поддержка пользователей корпоративных систем и филиальной инфраструктуры.',
    'Windows, основы сетей, управление инцидентами.'
  );

WITH name_banks AS (
  SELECT
    ARRAY[
      'Анна', 'Мария', 'Елена', 'Ольга', 'Наталья',
      'Татьяна', 'Ирина', 'Алина', 'Светлана', 'Дарья',
      'Ксения', 'Юлия', 'Полина', 'Виктория', 'Екатерина'
    ] AS female_first,
    ARRAY[
      'Петрова', 'Иванова', 'Смирнова', 'Кузнецова', 'Попова',
      'Васильева', 'Соколова', 'Морозова', 'Волкова', 'Лебедева',
      'Орлова', 'Романова', 'Гусева', 'Федорова', 'Алексеева'
    ] AS female_last,
    ARRAY[
      'Александр', 'Дмитрий', 'Илья', 'Сергей', 'Андрей',
      'Кирилл', 'Егор', 'Максим', 'Роман', 'Павел',
      'Никита', 'Владимир', 'Артем', 'Олег', 'Денис'
    ] AS male_first,
    ARRAY[
      'Смирнов', 'Иванов', 'Петров', 'Кузнецов', 'Попов',
      'Васильев', 'Соколов', 'Морозов', 'Волков', 'Лебедев',
      'Орлов', 'Романов', 'Гусев', 'Федоров', 'Алексеев'
    ] AS male_last
),
generated_candidates AS (
  SELECT
    seq,
    ((seq - 1) / 25) + 1 AS vacancy_id,
    ((seq - 1) % 25) + 1 AS seq_in_group,
    CASE
      WHEN seq % 2 = 0 THEN 'MALE'::"Gender"
      ELSE 'FEMALE'::"Gender"
    END AS gender
  FROM generate_series(1, 100) AS seq
)
INSERT INTO "Candidate" (
  "fullName",
  "age",
  "gender",
  "city",
  "educationLevel",
  "experienceYears",
  "currentPosition",
  "desiredSalary",
  "summary",
  "phone",
  "email",
  "skills",
  "vacancyId"
)
SELECT
  CASE
    WHEN gc.gender = 'FEMALE'::"Gender" THEN
      nb.female_first[1 + ((gc.seq + gc.vacancy_id) % array_length(nb.female_first, 1))]
      || ' ' ||
      nb.female_last[1 + (((gc.seq * 3) + 2) % array_length(nb.female_last, 1))]
    ELSE
      nb.male_first[1 + ((gc.seq + gc.vacancy_id) % array_length(nb.male_first, 1))]
      || ' ' ||
      nb.male_last[1 + (((gc.seq * 3) + 5) % array_length(nb.male_last, 1))]
  END AS "fullName",
  CASE gc.vacancy_id
    WHEN 1 THEN 22 + ((gc.seq_in_group - 1) % 13)
    WHEN 2 THEN 24 + ((gc.seq_in_group - 1) % 14)
    WHEN 3 THEN 22 + ((gc.seq_in_group - 1) % 15)
    ELSE 21 + ((gc.seq_in_group - 1) % 14)
  END AS "age",
  gc.gender,
  CASE gc.vacancy_id
    WHEN 1 THEN 'Екатеринбург'
    WHEN 2 THEN 'Москва'
    WHEN 3 THEN 'Санкт-Петербург'
    ELSE 'Новосибирск'
  END AS "city",
  CASE gc.vacancy_id
    WHEN 1 THEN
      CASE gc.seq_in_group % 2
        WHEN 0 THEN 'MASTER'::"EducationLevel"
        ELSE 'BACHELOR'::"EducationLevel"
      END
    WHEN 2 THEN
      CASE gc.seq_in_group % 3
        WHEN 0 THEN 'MASTER'::"EducationLevel"
        WHEN 1 THEN 'BACHELOR'::"EducationLevel"
        ELSE 'MASTER'::"EducationLevel"
      END
    WHEN 3 THEN
      CASE gc.seq_in_group % 3
        WHEN 0 THEN 'BACHELOR'::"EducationLevel"
        WHEN 1 THEN 'VOCATIONAL'::"EducationLevel"
        ELSE 'BACHELOR'::"EducationLevel"
      END
    ELSE
      CASE gc.seq_in_group % 3
        WHEN 0 THEN 'VOCATIONAL'::"EducationLevel"
        WHEN 1 THEN 'BACHELOR'::"EducationLevel"
        ELSE 'SECONDARY'::"EducationLevel"
      END
  END AS "educationLevel",
  CASE gc.vacancy_id
    WHEN 1 THEN 1 + ((gc.seq_in_group - 1) % 9)
    WHEN 2 THEN 2 + ((gc.seq_in_group - 1) % 10)
    WHEN 3 THEN 1 + ((gc.seq_in_group - 1) % 9)
    ELSE 1 + ((gc.seq_in_group - 1) % 8)
  END AS "experienceYears",
  CASE gc.vacancy_id
    WHEN 1 THEN
      (ARRAY[
        'Frontend-разработчик',
        'Middle frontend-разработчик',
        'React-разработчик',
        'UI-инженер'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    WHEN 2 THEN
      (ARRAY[
        'Риск-аналитик',
        'Ведущий риск-аналитик',
        'Специалист по кредитным рискам',
        'Аналитик скоринговых моделей'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    WHEN 3 THEN
      (ARRAY[
        'HR-специалист',
        'Рекрутер',
        'Специалист по подбору персонала',
        'HR generalist'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    ELSE
      (ARRAY[
        'Инженер поддержки',
        'Инженер технической поддержки',
        'Специалист Service Desk',
        'Системный специалист поддержки'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
  END AS "currentPosition",
  CASE gc.vacancy_id
    WHEN 1 THEN 150000 + (((gc.seq_in_group - 1) % 10) * 7000)
    WHEN 2 THEN 180000 + (((gc.seq_in_group - 1) % 10) * 9000)
    WHEN 3 THEN 95000 + (((gc.seq_in_group - 1) % 10) * 5000)
    ELSE 80000 + (((gc.seq_in_group - 1) % 10) * 4500)
  END AS "desiredSalary",
  CASE gc.vacancy_id
    WHEN 1 THEN
      (ARRAY[
        'Разрабатывает пользовательские интерфейсы для внутренних банковских сервисов.',
        'Поддерживает SPA, настраивает API-интеграции и улучшает UX.',
        'Развивает веб-платформы банка и оптимизирует клиентские сценарии.',
        'Работает с дизайн-системой и ускоряет выпуск новых интерфейсов.'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    WHEN 2 THEN
      (ARRAY[
        'Строит риск-модели и анализирует качество кредитного портфеля.',
        'Оценивает риск-факторы и готовит предложения для кредитных комитетов.',
        'Работает с отчетностью, скорингом и мониторингом проблемных сегментов.',
        'Автоматизирует аналитические отчеты и улучшает риск-метрики.'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    WHEN 3 THEN
      (ARRAY[
        'Организует полный цикл подбора и сопровождает кандидатов до оффера.',
        'Проводит интервью, ведет вакансии и работает с воронкой найма.',
        'Координирует найм, адаптацию и коммуникации с руководителями подразделений.',
        'Улучшает процессы подбора, оценки и внутренней кадровой аналитики.'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    ELSE
      (ARRAY[
        'Поддерживает пользователей банка и решает типовые инциденты в SLA.',
        'Сопровождает рабочие места сотрудников и корпоративные ИТ-сервисы.',
        'Диагностирует проблемы инфраструктуры и координирует восстановление сервисов.',
        'Администрирует пользовательские станции, телефонию и сетевые подключения.'
      ])[1 + ((gc.seq_in_group - 1) % 4)]
  END AS "summary",
  '+7 (9' ||
    lpad((10 + (gc.seq % 90))::text, 2, '0') ||
    ') ' ||
    lpad((100 + gc.seq)::text, 3, '0') ||
    '-' ||
    lpad((10 + ((gc.seq * 3) % 90))::text, 2, '0') ||
    '-' ||
    lpad((10 + ((gc.seq * 7) % 90))::text, 2, '0') AS "phone",
  'candidate' || lpad(gc.seq::text, 3, '0') || '@example.com' AS "email",
  CASE gc.vacancy_id
    WHEN 1 THEN
      (ARRAY[
        ARRAY['react', 'typescript', 'vite', 'css'],
        ARRAY['react', 'typescript', 'redux', 'testing'],
        ARRAY['react', 'typescript', 'api', 'scss'],
        ARRAY['react', 'typescript', 'zustand', 'figma']
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    WHEN 2 THEN
      (ARRAY[
        ARRAY['sql', 'python', 'risk', 'power bi'],
        ARRAY['sql', 'excel', 'reporting', 'risk'],
        ARRAY['sql', 'sas', 'analytics', 'scorecards'],
        ARRAY['sql', 'python', 'statistics', 'forecasting']
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    WHEN 3 THEN
      (ARRAY[
        ARRAY['recruiting', 'interviews', 'adaptation', 'hiring'],
        ARRAY['communication', 'recruiting', 'analytics', 'assessment'],
        ARRAY['hr', 'interviews', 'onboarding', 'sourcing'],
        ARRAY['recruiting', 'communication', 'adaptation', 'staffing']
      ])[1 + ((gc.seq_in_group - 1) % 4)]
    ELSE
      (ARRAY[
        ARRAY['windows', 'networking', 'support', 'service desk'],
        ARRAY['support', 'telephony', 'networking', 'hardware'],
        ARRAY['windows', 'ad', 'support', 'itil'],
        ARRAY['networking', 'linux', 'monitoring', 'support']
      ])[1 + ((gc.seq_in_group - 1) % 4)]
  END AS "skills",
  gc.vacancy_id
FROM generated_candidates gc
CROSS JOIN name_banks nb;
