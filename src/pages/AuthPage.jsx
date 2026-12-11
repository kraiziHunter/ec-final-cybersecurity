import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, Sparkles, UserPlus } from 'lucide-react';
import { demoLogin, login, register } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getPasswordStrength(pw) {
  if (!pw) return { label: 'Введите пароль', pct: 0, color: 'var(--border-subtle)' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-ZА-Я]/.test(pw) && /[a-zа-я]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^a-zA-Zа-яА-Я0-9]/.test(pw)) score += 1;

  if (score >= 4) return { label: 'Надёжный', pct: 100, color: 'var(--status-ok)' };
  if (score >= 2) return { label: 'Средний', pct: 60, color: 'var(--status-warn)' };
  return { label: 'Слабый', pct: 28, color: 'var(--status-danger)' };
}

export default function AuthPage({ user, onAuthChange }) {
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    role: 'Абитуриент (9 / 11 класс)',
    grade: '11 класс',
  });

  const pwStrength = useMemo(() => getPasswordStrength(form.password), [form.password]);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'register' && form.fullName.trim().length < 2) {
      setError('Введите ФИО (минимум 2 символа).');
      return;
    }
    if (!EMAIL_REGEX.test(form.email.trim())) {
      setError('Введите корректный адрес электронной почты.');
      return;
    }
    if (form.password.length < 8) {
      setError('Пароль должен содержать минимум 8 символов.');
      return;
    }

    setLoading(true);
    try {
      const authedUser =
        mode === 'login'
          ? await login(form.email, form.password)
          : await register(form);
      onAuthChange(authedUser);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Ошибка авторизации.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const demoUser = await demoLogin();
      onAuthChange(demoUser);
      navigate('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="cyber-card rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <div
            style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}
            className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl"
          >
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
            Личный кабинет
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Статус заявки, чек-лист документов, прогресс в Cyber Lab и закладки
          </p>
        </div>

        {/* Переключатель Вход / Регистрация */}
        <div className="cyber-soft grid grid-cols-2 rounded-lg p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            style={
              mode === 'login'
                ? { backgroundColor: 'var(--bg-card)', color: 'var(--accent)' }
                : undefined
            }
            className="rounded-md py-2 text-[var(--text-secondary)] transition-colors cursor-pointer"
          >
            Вход
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            style={
              mode === 'register'
                ? { backgroundColor: 'var(--bg-card)', color: 'var(--accent)' }
                : undefined
            }
            className="rounded-md py-2 text-[var(--text-secondary)] transition-colors cursor-pointer"
          >
            Регистрация
          </button>
        </div>

        {error && (
          <div
            style={{
              borderColor: 'var(--status-danger)',
              backgroundColor: 'var(--status-danger-soft)',
              color: 'var(--status-danger)',
            }}
            className="rounded-lg border px-3.5 py-2.5 text-xs font-medium"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                  ФИО *
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="Асанов Тимур"
                  className="cyber-input mt-1 w-full rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="auth-role" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Роль
                  </label>
                  <select
                    id="auth-role"
                    value={form.role}
                    onChange={(e) => updateField('role', e.target.value)}
                    className="cyber-input mt-1 w-full rounded-lg px-3 py-2.5 text-xs"
                  >
                    <option value="Абитуриент (9 / 11 класс)">Абитуриент (9 / 11 класс)</option>
                    <option value="Студент направления">Студент направления</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="auth-grade" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Уровень / база
                  </label>
                  <select
                    id="auth-grade"
                    value={form.grade}
                    onChange={(e) => updateField('grade', e.target.value)}
                    className="cyber-input mt-1 w-full rounded-lg px-3 py-2.5 text-xs"
                  >
                    <option value="9 класс">После 9 класса</option>
                    <option value="11 класс">После 11 класса</option>
                    <option value="Уровень 1–3">Трек CyberSec</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <div>
            <label htmlFor="auth-email" className="block text-xs font-medium text-[var(--text-secondary)]">
              Email *
            </label>
            <input
              id="auth-email"
              type="email"
              value={form.email}
              onChange={(e) => updateField('email', e.target.value)}
              placeholder="name@example.com"
              className="cyber-input mt-1 w-full rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="auth-pw" className="block text-xs font-medium text-[var(--text-secondary)]">
              Пароль (мин. 8 символов) *
            </label>
            <div className="relative mt-1">
              <input
                id="auth-pw"
                type={showPw ? 'text' : 'password'}
                value={form.password}
                onChange={(e) => updateField('password', e.target.value)}
                placeholder="Минимум 8 символов"
                className="cyber-input w-full rounded-lg py-2.5 pr-10 pl-3.5 font-mono text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPw((p) => !p)}
                aria-label={showPw ? 'Скрыть пароль' : 'Показать пароль'}
                className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-secondary)] cursor-pointer"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {mode === 'register' && form.password && (
              <div className="mt-2">
                <div className="flex justify-between text-[11px]">
                  <span className="text-[var(--text-secondary)]">Надёжность:</span>
                  <span style={{ color: pwStrength.color }} className="font-semibold">
                    {pwStrength.label}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <div
                    className="h-full transition-all"
                    style={{ width: `${pwStrength.pct}%`, backgroundColor: pwStrength.color }}
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)] disabled:opacity-60 cursor-pointer"
          >
            {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            <span>{mode === 'login' ? 'Войти в кабинет' : 'Создать аккаунт'}</span>
          </button>
        </form>

        <div className="border-t border-[var(--border-subtle)] pt-4">
          <button
            type="button"
            onClick={handleDemoLogin}
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors cursor-pointer"
          >
            <Sparkles className="h-4 w-4 text-[var(--accent)]" />
            <span>Быстрый демо-вход (Тестовый абитуриент)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
