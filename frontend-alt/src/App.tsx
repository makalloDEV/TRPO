import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Candidate, FilterForm, SearchResponse, Vacancy } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const PAGE_SIZE = 12;

const initialFilters: FilterForm = {
  vacancyId: '',
  gender: '',
  city: '',
  minAge: '',
  maxAge: '',
  minExperienceYears: '',
  educationLevel: '',
  employmentType: '',
  skills: [],
};

const educationLabels = {
  SECONDARY: 'Среднее',
  VOCATIONAL: 'Среднее специальное',
  BACHELOR: 'Бакалавр',
  MASTER: 'Магистр',
};

const genderLabels = {
  MALE: 'Мужской',
  FEMALE: 'Женский',
};

const employmentLabels = {
  FULL_TIME: 'Полная занятость',
  PART_TIME: 'Частичная занятость',
  CONTRACT: 'Контракт',
};

function App() {
  const [filters, setFilters] = useState<FilterForm>(initialFilters);
  const [vacancies, setVacancies] = useState<Vacancy[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<number | null>(
    null,
  );
  const [skillDraft, setSkillDraft] = useState('');
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function bootstrap() {
      setLoading(true);
      setError('');

      try {
        const [vacanciesResponse, candidatesResponse] = await Promise.all([
          fetchJson<Vacancy[]>('/vacancies'),
          fetchJson<SearchResponse>(`/candidates?page=1&pageSize=${PAGE_SIZE}`),
        ]);

        setVacancies(vacanciesResponse);
        applySearchResponse(candidatesResponse);
      } catch (requestError) {
        setError(getErrorMessage(requestError));
      } finally {
        setLoading(false);
      }
    }

    void bootstrap();
  }, []);

  useEffect(() => {
    if (candidates.length === 0) {
      setSelectedCandidateId(null);
      return;
    }

    setSelectedCandidateId((current) =>
      candidates.some((candidate) => candidate.id === current)
        ? current
        : candidates[0].id,
    );
  }, [candidates]);

  const selectedCandidate = useMemo(
    () =>
      candidates.find((candidate) => candidate.id === selectedCandidateId) ?? null,
    [candidates, selectedCandidateId],
  );

  async function fetchJson<T>(path: string): Promise<T> {
    const response = await fetch(`${API_URL}${path}`);

    if (!response.ok) {
      const contentType = response.headers.get('content-type') ?? '';

      if (contentType.includes('application/json')) {
        const payload = (await response.json()) as {
          message?: string | string[];
        };
        const message = Array.isArray(payload.message)
          ? payload.message.join(', ')
          : payload.message;
        throw new Error(message || 'Не удалось выполнить запрос к серверу.');
      }

      const text = await response.text();
      throw new Error(text || 'Не удалось выполнить запрос к серверу.');
    }

    return (await response.json()) as T;
  }

  function applySearchResponse(response: SearchResponse) {
    setCandidates(response.items);
    setPagination({
      page: response.page,
      pageSize: response.pageSize,
      total: response.total,
      totalPages: response.totalPages,
    });
  }

  async function searchCandidates(form: FilterForm, page = 1) {
    setLoading(true);
    setError('');

    try {
      const query = buildQuery(form, page, PAGE_SIZE);
      const result = await fetchJson<SearchResponse>(`/candidates?${query}`);
      applySearchResponse(result);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function handleFieldChange(
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) {
    const { name, value } = event.target;
    setFilters((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function addSkill() {
    const normalizedSkill = skillDraft.trim().toLowerCase();
    if (!normalizedSkill) {
      return;
    }

    setFilters((current) => ({
      ...current,
      skills: current.skills.includes(normalizedSkill)
        ? current.skills
        : [...current.skills, normalizedSkill],
    }));
    setSkillDraft('');
  }

  function removeSkill(skillToRemove: string) {
    setFilters((current) => ({
      ...current,
      skills: current.skills.filter((skill) => skill !== skillToRemove),
    }));
  }

  function handleSkillKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') {
      return;
    }

    event.preventDefault();
    addSkill();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await searchCandidates(filters, 1);
  }

  async function handleReset() {
    setFilters(initialFilters);
    setSkillDraft('');
    await searchCandidates(initialFilters, 1);
  }

  async function handlePageChange(page: number) {
    if (page < 1 || page > pagination.totalPages || page === pagination.page) {
      return;
    }

    await searchCandidates(filters, page);
  }

  return (
    <div className="control-room">
      <div className="grid-noise" />
      <header className="topbar">
        <div>
          <p className="micro-copy">ALT FRONTEND / CANDIDATE CONTROL ROOM</p>
          <h1>Пульт отбора специалистов</h1>
          <p className="hero-summary">
            Вторая версия интерфейса: операторская панель с отдельным режимом
            фильтрации, потоком карточек и правым блоком досье.
          </p>
        </div>

        <div className="signal-strip">
          <div className="signal-card">
            <span>Вакансии</span>
            <strong>{vacancies.length}</strong>
          </div>
          <div className="signal-card">
            <span>Совпадения</span>
            <strong>{pagination.total}</strong>
          </div>
          <div className="signal-card">
            <span>Страница</span>
            <strong>
              {pagination.page}/{pagination.totalPages}
            </strong>
          </div>
        </div>
      </header>

      <main className="room-layout">
        <aside className="dock-panel">
          <div className="panel-heading">
            <p className="micro-copy">Search Brief</p>
            <h2>Уточните профиль поиска</h2>
          </div>

          <form className="brief-form" onSubmit={handleSubmit}>
            <label className="brief-question">
              <span>Какая вакансия вас интересует?</span>
              <select
                name="vacancyId"
                value={filters.vacancyId}
                onChange={handleFieldChange}
              >
                <option value="">Любая вакансия</option>
                {vacancies.map((vacancy) => (
                  <option key={vacancy.id} value={vacancy.id}>
                    {vacancy.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="brief-question">
              <span>В каком городе нужен специалист?</span>
              <input
                name="city"
                value={filters.city}
                onChange={handleFieldChange}
                placeholder="Москва, Екатеринбург, Новосибирск..."
              />
            </label>

            <div className="double-row">
              <label className="brief-question">
                <span>Пол</span>
                <select
                  name="gender"
                  value={filters.gender}
                  onChange={handleFieldChange}
                >
                  <option value="">Любой</option>
                  <option value="MALE">Мужской</option>
                  <option value="FEMALE">Женский</option>
                </select>
              </label>

              <label className="brief-question">
                <span>Формат занятости</span>
                <select
                  name="employmentType"
                  value={filters.employmentType}
                  onChange={handleFieldChange}
                >
                  <option value="">Любой</option>
                  <option value="FULL_TIME">Полная</option>
                  <option value="PART_TIME">Частичная</option>
                  <option value="CONTRACT">Контракт</option>
                </select>
              </label>
            </div>

            <div className="double-row">
              <label className="brief-question">
                <span>Возраст от</span>
                <input
                  type="number"
                  name="minAge"
                  value={filters.minAge}
                  onChange={handleFieldChange}
                  placeholder="22"
                />
              </label>

              <label className="brief-question">
                <span>Возраст до</span>
                <input
                  type="number"
                  name="maxAge"
                  value={filters.maxAge}
                  onChange={handleFieldChange}
                  placeholder="40"
                />
              </label>
            </div>

            <div className="double-row">
              <label className="brief-question">
                <span>Минимальный стаж</span>
                <input
                  type="number"
                  name="minExperienceYears"
                  value={filters.minExperienceYears}
                  onChange={handleFieldChange}
                  placeholder="3"
                />
              </label>

              <label className="brief-question">
                <span>Образование</span>
                <select
                  name="educationLevel"
                  value={filters.educationLevel}
                  onChange={handleFieldChange}
                >
                  <option value="">Любое</option>
                  <option value="SECONDARY">Среднее</option>
                  <option value="VOCATIONAL">Среднее спец.</option>
                  <option value="BACHELOR">Бакалавр</option>
                  <option value="MASTER">Магистр</option>
                </select>
              </label>
            </div>

            <div className="brief-question">
              <span>Какие навыки обязательны?</span>
              <div className="skills-console">
                <div className="skills-entry">
                  <input
                    value={skillDraft}
                    onChange={(event) => setSkillDraft(event.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    placeholder="react, sql, recruiting..."
                  />
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={addSkill}
                    disabled={!skillDraft.trim()}
                  >
                    Добавить
                  </button>
                </div>

                <div className="skills-bank">
                  {filters.skills.length > 0 ? (
                    filters.skills.map((skill) => (
                      <span key={skill} className="skill-pill">
                        {skill}
                        <button
                          type="button"
                          className="skill-pill__remove"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Удалить ${skill}`}
                        >
                          x
                        </button>
                      </span>
                    ))
                  ) : (
                    <span className="skills-hint">
                      Добавьте несколько навыков, чтобы сузить выдачу.
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="action-row">
              <button type="submit" className="primary-control" disabled={loading}>
                {loading ? 'Выполняем поиск...' : 'Пересобрать выдачу'}
              </button>
              <button
                type="button"
                className="secondary-control"
                onClick={() => void handleReset()}
                disabled={loading}
              >
                Очистить фильтр
              </button>
            </div>
          </form>
        </aside>

        <section className="queue-panel">
          <div className="panel-heading queue-heading">
            <div>
              <p className="micro-copy">Candidate Stream</p>
              <h2>Очередь специалистов</h2>
            </div>
            {!error && pagination.total > 0 ? (
              <div className="queue-meta">
                <span>
                  Показаны {getVisibleRangeStart(pagination.page, pagination.pageSize)}-
                  {getVisibleRangeEnd(
                    pagination.page,
                    pagination.pageSize,
                    pagination.total,
                  )}
                </span>
                <span>из {pagination.total}</span>
              </div>
            ) : null}
          </div>

          {error ? <div className="alert-box alert-box--error">{error}</div> : null}
          {!error && loading ? (
            <div className="alert-box">Собираем карточки кандидатов...</div>
          ) : null}
          {!error && !loading && candidates.length === 0 ? (
            <div className="alert-box">По выбранным условиям совпадений нет.</div>
          ) : null}

          <div className="candidate-stream">
            {candidates.map((candidate) => {
              const isActive = candidate.id === selectedCandidateId;

              return (
                <button
                  key={candidate.id}
                  type="button"
                  className={`stream-card${isActive ? ' stream-card--active' : ''}`}
                  onClick={() => setSelectedCandidateId(candidate.id)}
                >
                  <div className="stream-card__head">
                    <div>
                      <span className="stream-card__vacancy">
                        {candidate.vacancy.title}
                      </span>
                      <strong>{candidate.fullName}</strong>
                    </div>
                    <span className="stream-card__salary">
                      {candidate.desiredSalary.toLocaleString('ru-RU')} ₽
                    </span>
                  </div>

                  <p className="stream-card__position">{candidate.currentPosition}</p>

                  <div className="stream-card__meta">
                    <span>{candidate.city}</span>
                    <span>{candidate.age} лет</span>
                    <span>Стаж {candidate.experienceYears} лет</span>
                  </div>

                  <div className="stream-card__skills">
                    {candidate.skills.slice(0, 4).map((skill) => (
                      <span key={`${candidate.id}-${skill}`}>{skill}</span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {!error && pagination.totalPages > 1 ? (
            <div className="pager">
              <button
                type="button"
                className="pager-button"
                onClick={() => void handlePageChange(pagination.page - 1)}
                disabled={loading || pagination.page === 1}
              >
                ← Предыдущая
              </button>

              <div className="pager-numbers">
                {getVisiblePages(pagination.page, pagination.totalPages).map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`pager-number${page === pagination.page ? ' pager-number--active' : ''}`}
                    onClick={() => void handlePageChange(page)}
                    disabled={loading}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="pager-button"
                onClick={() => void handlePageChange(pagination.page + 1)}
                disabled={loading || pagination.page === pagination.totalPages}
              >
                Следующая →
              </button>
            </div>
          ) : null}
        </section>

        <aside className="dossier-panel">
          <div className="panel-heading">
            <p className="micro-copy">Focused Dossier</p>
            <h2>Карточка кандидата</h2>
          </div>

          {selectedCandidate ? (
            <div className="dossier-card">
              <div className="dossier-badge">{selectedCandidate.vacancy.title}</div>
              <h3>{selectedCandidate.fullName}</h3>
              <p className="dossier-position">{selectedCandidate.currentPosition}</p>
              <p className="dossier-summary">{selectedCandidate.summary}</p>

              <div className="dossier-grid">
                <div>
                  <span>Город</span>
                  <strong>{selectedCandidate.city}</strong>
                </div>
                <div>
                  <span>Возраст</span>
                  <strong>{selectedCandidate.age} лет</strong>
                </div>
                <div>
                  <span>Пол</span>
                  <strong>{genderLabels[selectedCandidate.gender]}</strong>
                </div>
                <div>
                  <span>Стаж</span>
                  <strong>{selectedCandidate.experienceYears} лет</strong>
                </div>
                <div>
                  <span>Образование</span>
                  <strong>
                    {educationLabels[selectedCandidate.educationLevel]}
                  </strong>
                </div>
                <div>
                  <span>Формат</span>
                  <strong>
                    {employmentLabels[selectedCandidate.vacancy.employmentType]}
                  </strong>
                </div>
              </div>

              <div className="dossier-contacts">
                <div>
                  <span>Телефон</span>
                  <a href={`tel:${selectedCandidate.phone}`}>
                    {selectedCandidate.phone}
                  </a>
                </div>
                <div>
                  <span>Email</span>
                  <a href={`mailto:${selectedCandidate.email}`}>
                    {selectedCandidate.email}
                  </a>
                </div>
                <div>
                  <span>Подразделение</span>
                  <strong>{selectedCandidate.vacancy.department}</strong>
                </div>
                <div>
                  <span>Ожидания</span>
                  <strong>
                    {selectedCandidate.desiredSalary.toLocaleString('ru-RU')} ₽
                  </strong>
                </div>
              </div>

              <div className="dossier-skills">
                {selectedCandidate.skills.map((skill) => (
                  <span key={`${selectedCandidate.id}-${skill}`}>{skill}</span>
                ))}
              </div>
            </div>
          ) : (
            <div className="alert-box">
              Выберите кандидата из центральной колонки, чтобы открыть полное
              досье.
            </div>
          )}
        </aside>
      </main>
    </div>
  );
}

function buildQuery(filters: FilterForm, page: number, pageSize: number) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        const normalizedItem = item.trim();
        if (normalizedItem) {
          params.append(key, normalizedItem);
        }
      });
      return;
    }

    const normalizedValue = value.trim();
    if (normalizedValue) {
      params.set(key, normalizedValue);
    }
  });

  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  return params.toString();
}

function getVisiblePages(currentPage: number, totalPages: number) {
  const endPage = Math.min(totalPages, currentPage + 2);
  const startPage = Math.max(1, endPage - 4);
  const adjustedEndPage = Math.min(totalPages, startPage + 4);

  return Array.from(
    { length: adjustedEndPage - startPage + 1 },
    (_, index) => startPage + index,
  );
}

function getVisibleRangeStart(page: number, pageSize: number) {
  return (page - 1) * pageSize + 1;
}

function getVisibleRangeEnd(page: number, pageSize: number, total: number) {
  return Math.min(page * pageSize, total);
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return 'Произошла ошибка при обращении к серверу.';
}

export default App;
