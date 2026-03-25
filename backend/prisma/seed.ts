import { EducationLevel, EmploymentType, Gender, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const vacancies = [
  {
    title: 'Frontend-разработчик',
    department: 'Цифровой банк',
    city: 'Екатеринбург',
    employmentType: EmploymentType.FULL_TIME,
    description: 'Разработка внутренних банковских интерфейсов для HR и операционных команд.',
    requirements: 'React, TypeScript, REST API, командная работа.',
  },
  {
    title: 'Риск-аналитик',
    department: 'Управление рисками',
    city: 'Москва',
    employmentType: EmploymentType.FULL_TIME,
    description: 'Оценка профилей заемщиков и анализ риск-факторов.',
    requirements: 'SQL, аналитика, регуляторная отчетность, внимательность.',
  },
  {
    title: 'HR-специалист',
    department: 'Отдел персонала',
    city: 'Санкт-Петербург',
    employmentType: EmploymentType.PART_TIME,
    description: 'Подбор кандидатов, проведение интервью и сопровождение найма.',
    requirements: 'Коммуникация, рекрутинговые воронки, оценка кандидатов.',
  },
  {
    title: 'Инженер поддержки',
    department: 'ИТ-поддержка',
    city: 'Новосибирск',
    employmentType: EmploymentType.CONTRACT,
    description: 'Поддержка пользователей корпоративных систем и филиальной инфраструктуры.',
    requirements: 'Windows, основы сетей, управление инцидентами.',
  },
];

const femaleFirstNames = [
  'Анна',
  'Мария',
  'Елена',
  'Ольга',
  'Наталья',
  'Татьяна',
  'Ирина',
  'Алина',
  'Светлана',
  'Дарья',
  'Ксения',
  'Юлия',
  'Полина',
  'Виктория',
  'Екатерина',
];

const femaleLastNames = [
  'Петрова',
  'Иванова',
  'Смирнова',
  'Кузнецова',
  'Попова',
  'Васильева',
  'Соколова',
  'Морозова',
  'Волкова',
  'Лебедева',
  'Орлова',
  'Романова',
  'Гусева',
  'Федорова',
  'Алексеева',
];

const maleFirstNames = [
  'Александр',
  'Дмитрий',
  'Илья',
  'Сергей',
  'Андрей',
  'Кирилл',
  'Егор',
  'Максим',
  'Роман',
  'Павел',
  'Никита',
  'Владимир',
  'Артем',
  'Олег',
  'Денис',
];

const maleLastNames = [
  'Смирнов',
  'Иванов',
  'Петров',
  'Кузнецов',
  'Попов',
  'Васильев',
  'Соколов',
  'Морозов',
  'Волков',
  'Лебедев',
  'Орлов',
  'Романов',
  'Гусев',
  'Федоров',
  'Алексеев',
];

type VacancyProfile = {
  vacancyTitle: string;
  city: string;
  currentPositions: string[];
  summaries: string[];
  skillSets: string[][];
  educationLevels: EducationLevel[];
  ageBase: number;
  ageSpread: number;
  experienceBase: number;
  experienceSpread: number;
  salaryBase: number;
  salaryStep: number;
};

type CandidateSeed = {
  fullName: string;
  age: number;
  gender: Gender;
  city: string;
  educationLevel: EducationLevel;
  experienceYears: number;
  currentPosition: string;
  desiredSalary: number;
  summary: string;
  phone: string;
  email: string;
  skills: string[];
  vacancyTitle: string;
};

const vacancyProfiles: VacancyProfile[] = [
  {
    vacancyTitle: 'Frontend-разработчик',
    city: 'Екатеринбург',
    currentPositions: [
      'Frontend-разработчик',
      'Middle frontend-разработчик',
      'React-разработчик',
      'UI-инженер',
    ],
    summaries: [
      'Разрабатывает пользовательские интерфейсы для внутренних банковских сервисов.',
      'Поддерживает SPA, настраивает API-интеграции и улучшает UX.',
      'Развивает веб-платформы банка и оптимизирует клиентские сценарии.',
      'Работает с дизайн-системой и ускоряет выпуск новых интерфейсов.',
    ],
    skillSets: [
      ['react', 'typescript', 'vite', 'css'],
      ['react', 'typescript', 'redux', 'testing'],
      ['react', 'typescript', 'api', 'scss'],
      ['react', 'typescript', 'zustand', 'figma'],
    ],
    educationLevels: [EducationLevel.BACHELOR, EducationLevel.MASTER],
    ageBase: 22,
    ageSpread: 13,
    experienceBase: 1,
    experienceSpread: 9,
    salaryBase: 150000,
    salaryStep: 7000,
  },
  {
    vacancyTitle: 'Риск-аналитик',
    city: 'Москва',
    currentPositions: [
      'Риск-аналитик',
      'Ведущий риск-аналитик',
      'Специалист по кредитным рискам',
      'Аналитик скоринговых моделей',
    ],
    summaries: [
      'Строит риск-модели и анализирует качество кредитного портфеля.',
      'Оценивает риск-факторы и готовит предложения для кредитных комитетов.',
      'Работает с отчетностью, скорингом и мониторингом проблемных сегментов.',
      'Автоматизирует аналитические отчеты и улучшает риск-метрики.',
    ],
    skillSets: [
      ['sql', 'python', 'risk', 'power bi'],
      ['sql', 'excel', 'reporting', 'risk'],
      ['sql', 'sas', 'analytics', 'scorecards'],
      ['sql', 'python', 'statistics', 'forecasting'],
    ],
    educationLevels: [
      EducationLevel.BACHELOR,
      EducationLevel.MASTER,
      EducationLevel.MASTER,
    ],
    ageBase: 24,
    ageSpread: 14,
    experienceBase: 2,
    experienceSpread: 10,
    salaryBase: 180000,
    salaryStep: 9000,
  },
  {
    vacancyTitle: 'HR-специалист',
    city: 'Санкт-Петербург',
    currentPositions: [
      'HR-специалист',
      'Рекрутер',
      'Специалист по подбору персонала',
      'HR generalist',
    ],
    summaries: [
      'Организует полный цикл подбора и сопровождает кандидатов до оффера.',
      'Проводит интервью, ведет вакансии и работает с воронкой найма.',
      'Координирует найм, адаптацию и коммуникации с руководителями подразделений.',
      'Улучшает процессы подбора, оценки и внутренней кадровой аналитики.',
    ],
    skillSets: [
      ['recruiting', 'interviews', 'adaptation', 'hiring'],
      ['communication', 'recruiting', 'analytics', 'assessment'],
      ['hr', 'interviews', 'onboarding', 'sourcing'],
      ['recruiting', 'communication', 'adaptation', 'staffing'],
    ],
    educationLevels: [
      EducationLevel.BACHELOR,
      EducationLevel.VOCATIONAL,
      EducationLevel.BACHELOR,
    ],
    ageBase: 22,
    ageSpread: 15,
    experienceBase: 1,
    experienceSpread: 9,
    salaryBase: 95000,
    salaryStep: 5000,
  },
  {
    vacancyTitle: 'Инженер поддержки',
    city: 'Новосибирск',
    currentPositions: [
      'Инженер поддержки',
      'Инженер технической поддержки',
      'Специалист Service Desk',
      'Системный специалист поддержки',
    ],
    summaries: [
      'Поддерживает пользователей банка и решает типовые инциденты в SLA.',
      'Сопровождает рабочие места сотрудников и корпоративные ИТ-сервисы.',
      'Диагностирует проблемы инфраструктуры и координирует восстановление сервисов.',
      'Администрирует пользовательские станции, телефонию и сетевые подключения.',
    ],
    skillSets: [
      ['windows', 'networking', 'support', 'service desk'],
      ['support', 'telephony', 'networking', 'hardware'],
      ['windows', 'ad', 'support', 'itil'],
      ['networking', 'linux', 'monitoring', 'support'],
    ],
    educationLevels: [
      EducationLevel.VOCATIONAL,
      EducationLevel.BACHELOR,
      EducationLevel.SECONDARY,
    ],
    ageBase: 21,
    ageSpread: 14,
    experienceBase: 1,
    experienceSpread: 8,
    salaryBase: 80000,
    salaryStep: 4500,
  },
];

function buildFullName(gender: Gender, seed: number) {
  if (gender === Gender.FEMALE) {
    const firstName = femaleFirstNames[seed % femaleFirstNames.length];
    const lastName = femaleLastNames[(seed * 3 + 2) % femaleLastNames.length];
    return `${firstName} ${lastName}`;
  }

  const firstName = maleFirstNames[seed % maleFirstNames.length];
  const lastName = maleLastNames[(seed * 3 + 5) % maleLastNames.length];
  return `${firstName} ${lastName}`;
}

function buildPhone(sequence: number) {
  const prefix = String(10 + (sequence % 90)).padStart(2, '0');
  const middle = String(100 + (sequence % 900)).padStart(3, '0');
  const tailOne = String(10 + ((sequence * 3) % 90)).padStart(2, '0');
  const tailTwo = String(10 + ((sequence * 7) % 90)).padStart(2, '0');

  return `+7 (9${prefix}) ${middle}-${tailOne}-${tailTwo}`;
}

const candidates: CandidateSeed[] = vacancyProfiles.flatMap((profile, profileIndex) =>
  Array.from({ length: 25 }, (_, index) => {
    const sequence = profileIndex * 25 + index + 1;
    const gender = index % 2 === 0 ? Gender.FEMALE : Gender.MALE;
    const nameSeed = sequence + profileIndex * 11;

    return {
      fullName: buildFullName(gender, nameSeed),
      age: profile.ageBase + (index % profile.ageSpread),
      gender,
      city: profile.city,
      educationLevel:
        profile.educationLevels[index % profile.educationLevels.length],
      experienceYears: profile.experienceBase + (index % profile.experienceSpread),
      currentPosition:
        profile.currentPositions[index % profile.currentPositions.length],
      desiredSalary: profile.salaryBase + (index % 10) * profile.salaryStep,
      summary: profile.summaries[index % profile.summaries.length],
      phone: buildPhone(sequence),
      email: `candidate${String(sequence).padStart(3, '0')}@example.com`,
      skills: profile.skillSets[index % profile.skillSets.length],
      vacancyTitle: profile.vacancyTitle,
    };
  }),
);

async function main() {
  await prisma.candidate.deleteMany();
  await prisma.vacancy.deleteMany();

  await prisma.vacancy.createMany({ data: vacancies });

  const createdVacancies = await prisma.vacancy.findMany({
    select: { id: true, title: true },
  });

  const vacancyMap = new Map(
    createdVacancies.map((vacancy) => [vacancy.title, vacancy.id]),
  );

  await prisma.candidate.createMany({
    data: candidates.map(({ vacancyTitle, ...candidate }) => ({
      ...candidate,
      vacancyId: vacancyMap.get(vacancyTitle)!,
    })),
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
