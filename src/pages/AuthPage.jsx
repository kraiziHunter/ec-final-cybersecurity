import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, ShieldCheck, UserPlus } from 'lucide-react';
import { login, loginWithApple, loginWithGoogle, register } from '../services/authService';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getPasswordStrength(pw) {
  if (!pw) return { label: '[ НЕ ВВЕДЁН ]', pct: 0, fillColor: 'var(--border-color)' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-ZА-Я]/.test(pw) && /[a-zа-я]/.test(pw)) score += 1;
  if (/[0-9]/.test(pw)) score += 1;
  if (/[^a-zA-Zа-яА-Я0-9]/.test(pw)) score += 1;

  if (score >= 4) return { label: '[ НАДЁЖНЫЙ ]', pct: 100, fillColor: 'var(--mono-strong)' };
  if (score >= 2) return { label: '[ СРЕДНИЙ ]', pct: 60, fillColor: 'var(--mono-mid)' };
  return { label: '[ СЛАБЫЙ ]', pct: 28, fillColor: 'var(--mono-weak)' };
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
    role: 'Участник',
    grade: 'Уровень 1',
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
      setError('Введите никнейм (минимум 2 символа).');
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
        mode === 'login' ? await login(form.email, form.password) : await register(form);
      onAuthChange(authedUser);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message || 'Ошибка авторизации.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const authedUser = await loginWithGoogle();
      if (authedUser) {
        onAuthChange(authedUser);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Ошибка входа через Google.');
    } finally {
      setLoading(false);
    }
  };

  const handleAppleLogin = async () => {
    setError('');
    setLoading(true);
    try {
      const authedUser = await loginWithApple();
      if (authedUser) {
        onAuthChange(authedUser);
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.message || 'Ошибка входа через Apple ID.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="cyber-card space-y-6 rounded-2xl p-6 sm:p-8">
        <div className="space-y-2 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)]">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)]">
            Личный кабинет
          </h1>
          <p className="text-xs text-[var(--text-secondary)]">
            Чек-лист трека, прогресс в Cyber Lab, закладки и личные заметки
          </p>
        </div>

        <div className="cyber-soft grid grid-cols-2 rounded-lg p-1 text-xs font-semibold">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            style={
              mode === 'login'
                ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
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
                ? { backgroundColor: 'var(--accent-bg)', color: 'var(--accent-text)' }
                : undefined
            }
            className="rounded-md py-2 text-[var(--text-secondary)] transition-colors cursor-pointer"
          >
            Регистрация
          </button>
        </div>

        {error && (
          <div className="cyber-soft rounded-lg border-[var(--border-hover)] px-3.5 py-2.5 font-mono text-xs font-medium text-[var(--text-primary)]">
            ! {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <>
              <div>
                <label htmlFor="auth-name" className="block text-xs font-medium text-[var(--text-secondary)]">
                  Никнейм / Позывной *
                </label>
                <input
                  id="auth-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  placeholder="CyberUser_01"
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
                    <option value="Участник">Участник</option>
                    <option value="Исследователь">Исследователь</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="auth-grade" className="block text-xs font-medium text-[var(--text-secondary)]">
                    Уровень
                  </label>
                  <select
                    id="auth-grade"
                    value={form.grade}
                    onChange={(e) => updateField('grade', e.target.value)}
                    className="cyber-input mt-1 w-full rounded-lg px-3 py-2.5 text-xs"
                  >
                    <option value="Уровень 1">Уровень 1 (База)</option>
                    <option value="Уровень 2">Уровень 2 (AppSec)</option>
                    <option value="Уровень 3">Уровень 3 (SOC/CTF)</option>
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
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[var(--text-secondary)]">Надёжность:</span>
                  <span className="font-semibold text-[var(--text-primary)]">
                    {pwStrength.label}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[var(--border-color)]">
                  <div
                    className="h-full transition-all"
                    style={{ width: `${pwStrength.pct}%`, backgroundColor: pwStrength.fillColor }}
                  />
                </div>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            {mode === 'login' ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
            <span>{mode === 'login' ? 'Войти в кабинет' : 'Создать аккаунт'}</span>
          </button>
        </form>

        <div className="space-y-3 border-t border-[var(--border-color)] pt-4">
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="btn-secondary inline-flex w-full items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            <span>Войти через Google</span>
          </button>

          <button
            type="button"
            onClick={handleAppleLogin}
            disabled={loading}
            className="btn-secondary inline-flex w-full items-center justify-center gap-2.5 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M17.05 20.28c-.98.95-2.05.8-3.08.35c-1.09-.46-2.09-.48-3.24 0c-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8c1.18-.24 2.31-.93 3.57-.84c1.51.12 2.65.72 3.4 1.8c-3.12 1.87-2.38 5.98.48 7.13c-.57 1.5-1.31 2.99-2.54 4.09ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25c.29 2.58-2.34 4.5-3.74 4.25Z"
              />
            </svg>
            <span>Войти через Apple ID</span>
          </button>
        </div>
      </div>
    </div>
  );
}
