import {
  ChangeEvent,
  FormEvent,
  KeyboardEvent,
  useEffect,
  useState,
} from 'react';
import { Candidate, FilterForm, SearchResponse, Vacancy } from './types';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api';
const PAGE_SIZE = 10;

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

const genderLabels = {
  MALE: 'Мужской',
  FEMALE: 'Женский',
};

const educationLabels = {
  SECONDARY: 'Среднее',
  VOCATIONAL: 'Среднее специальное',
  BACHELOR: 'Бакалавр',
  MASTER: 'Магистр',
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
      const result = await fetchJson<SearchResponse>(
        query ? `/candidates?${query}` : '/candidates',
      );
      applySearchResponse(result);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  function handleChange(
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
    if (page === pagination.page || page < 1 || page > pagination.totalPages) {
      return;
    }

    await searchCandidates(filters, page);
  }

  return (
    <div className="page-shell">
      <header className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Bank HR Toolkit</p>
          <h1>Подбор кандидатов на вакантные должности</h1>
          <p className="hero-text">
            Менеджер по персоналу может заполнять только нужные поля. Система
            отберет подходящих специалистов и покажет расширенную информацию и
            контакты.
          </p>
        </div>
        <div className="hero-metrics">
          <div className="metric-card">
            <span className="metric-label">Вакансий в базе</span>
            <strong>{vacancies.length}</strong>
          </div>
          <div className="metric-card">
            <span className="metric-label">Найдено кандидатов</span>
            <strong>{pagination.total}</strong>
          </div>
        </div>
      </header>

      <main className="content-grid">
        <section className="panel panel-filter">
          <div className="panel-header">
            <p className="section-kicker">Параметры поиска</p>
            <h2>Форма отбора</h2>
            <p>
              Поля можно оставлять пустыми. Фильтры применяются только к
              заполненным значениям.
            </p>
          </div>

          <form className="filter-form" onSubmit={handleSubmit}>
            <label>
              Вакансия
              <select
                name="vacancyId"
                value={filters.vacancyId}
                onChange={handleChange}
              >
                <option value="">Любая</option>
                {vacancies.map((vacancy) => (
                  <option key={vacancy.id} value={vacancy.id}>
                    {vacancy.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Пол
              <select name="gender" value={filters.gender} onChange={handleChange}>
                <option value="">Не важно</option>
                <option value="MALE">Мужской</option>
                <option value="FEMALE">Женский</option>
              </select>
            </label>

            <label>
              Город
              <input
                name="city"
                value={filters.city}
                onChange={handleChange}
                placeholder="Например, Екатеринбург"
              />
            </label>

            <label>
              Минимальный возраст
              <input
                type="number"
                name="minAge"
                value={filters.minAge}
                onChange={handleChange}
                placeholder="18"
              />
            </label>

            <label>
              Максимальный возраст
              <input
                type="number"
                name="maxAge"
                value={filters.maxAge}
                onChange={handleChange}
                placeholder="60"
              />
            </label>

            <label>
              Минимальный стаж
              <input
                type="number"
                name="minExperienceYears"
                value={filters.minExperienceYears}
                onChange={handleChange}
                placeholder="3"
              />
            </label>

            <label>
              Образование
              <select
                name="educationLevel"
                value={filters.educationLevel}
                onChange={handleChange}
              >
                <option value="">Любое</option>
                <option value="SECONDARY">Среднее</option>
                <option value="VOCATIONAL">Среднее специальное</option>
                <option value="BACHELOR">Бакалавр</option>
                <option value="MASTER">Магистр</option>
              </select>
            </label>

            <label>
              Формат занятости
              <select
                name="employmentType"
                value={filters.employmentType}
                onChange={handleChange}
              >
                <option value="">Любой</option>
                <option value="FULL_TIME">Полная занятость</option>
                <option value="PART_TIME">Частичная занятость</option>
                <option value="CONTRACT">Контракт</option>
              </select>
            </label>

            <label className="wide-field">
              Навыки
              <div className="skill-editor">
                <div className="skill-input-row">
                  <input
                    value={skillDraft}
                    onChange={(event) => setSkillDraft(event.target.value)}
                    onKeyDown={handleSkillKeyDown}
                    placeholder="Введите навык и нажмите Enter"
                  />
                  <button
                    type="button"
                    className="skill-add-button"
                    onClick={addSkill}
                    disabled={!skillDraft.trim()}
                  >
                    Добавить
                  </button>
                </div>

                {filters.skills.length > 0 ? (
                  <div className="selected-skills">
                    {filters.skills.map((skill) => (
                      <span key={skill} className="selected-skill">
                        {skill}
                        <button
                          type="button"
                          className="skill-remove-button"
                          onClick={() => removeSkill(skill)}
                          aria-label={`Удалить навык ${skill}`}
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                ) : (
                  <span className="skill-helper">
                    Можно добавить несколько навыков для точного отбора.
                  </span>
                )}
              </div>
            </label>

            <div className="form-actions">
              <button type="submit" className="primary-button" disabled={loading}>
                {loading ? 'Поиск...' : 'Подобрать специалистов'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => void handleReset()}
                disabled={loading}
              >
                Сбросить
              </button>
            </div>
          </form>
        </section>

        <section className="panel panel-results">
          <div className="panel-header">
            <p className="section-kicker">Результат</p>
            <h2>Подходящие специалисты</h2>
            <p>
              Для каждой записи выводится должность, квалификация, краткая
              информация и контактные данные.
            </p>
          </div>

          {error ? <div className="status-box error-box">{error}</div> : null}
          {!error && loading ? (
            <div className="status-box">Загрузка данных...</div>
          ) : null}
          {!error && !loading && candidates.length === 0 ? (
            <div className="status-box">
              По указанным параметрам специалисты не найдены.
            </div>
          ) : null}

          {!error && pagination.total > 0 ? (
            <div className="results-toolbar">
              <span>
                Показаны {getVisibleRangeStart(pagination.page, pagination.pageSize)}-
                {getVisibleRangeEnd(
                  pagination.page,
                  pagination.pageSize,
                  pagination.total,
                )}{' '}
                из {pagination.total}
              </span>
              <span>
                Страница {pagination.page} из {pagination.totalPages}
              </span>
            </div>
          ) : null}

          <div className="results-list">
            {candidates.map((candidate) => (
              <article key={candidate.id} className="candidate-card">
                <div className="candidate-card__top">
                  <div>
                    <p className="candidate-vacancy">{candidate.vacancy.title}</p>
                    <h3>{candidate.fullName}</h3>
                    <p className="candidate-position">{candidate.currentPosition}</p>
                  </div>
                  <span className="salary-badge">
                    {candidate.desiredSalary.toLocaleString('ru-RU')} ₽
                  </span>
                </div>

                <p className="candidate-summary">{candidate.summary}</p>

                <div className="meta-grid">
                  <span>{candidate.age} лет</span>
                  <span>{genderLabels[candidate.gender]}</span>
                  <span>{candidate.city}</span>
                  <span>{educationLabels[candidate.educationLevel]}</span>
                  <span>Опыт: {candidate.experienceYears} лет</span>
                  <span>{employmentLabels[candidate.vacancy.employmentType]}</span>
                </div>

                <div className="skills-row">
                  {candidate.skills.map((skill) => (
                    <span key={`${candidate.id}-${skill}`} className="skill-chip">
                      {skill}
                    </span>
                  ))}
                </div>

                <div className="contact-grid">
                  <div>
                    <span className="contact-label">Телефон</span>
                    <a href={`tel:${candidate.phone}`}>{candidate.phone}</a>
                  </div>
                  <div>
                    <span className="contact-label">Email</span>
                    <a href={`mailto:${candidate.email}`}>{candidate.email}</a>
                  </div>
                  <div>
                    <span className="contact-label">Подразделение</span>
                    <span>{candidate.vacancy.department}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {!error && pagination.totalPages > 1 ? (
            <div className="pagination">
              <button
                type="button"
                className="page-button"
                onClick={() => void handlePageChange(pagination.page - 1)}
                disabled={loading || pagination.page === 1}
              >
                Назад
              </button>

              {getVisiblePages(pagination.page, pagination.totalPages).map((page) => (
                <button
                  key={page}
                  type="button"
                  className={`page-button${page === pagination.page ? ' is-active' : ''}`}
                  onClick={() => void handlePageChange(page)}
                  disabled={loading}
                >
                  {page}
                </button>
              ))}

              <button
                type="button"
                className="page-button"
                onClick={() => void handlePageChange(pagination.page + 1)}
                disabled={loading || pagination.page === pagination.totalPages}
              >
                Вперед
              </button>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

function buildQuery(filters: FilterForm, page: number, pageSize: number) {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      value.forEach((item) => {
        const normalizedValue = item.trim();
        if (normalizedValue) {
          params.append(key, normalizedValue);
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
