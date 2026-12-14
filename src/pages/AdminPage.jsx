import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookmarkPlus,
  CheckCircle2,
  Flag,
  Lock,
  Plus,
  RotateCcw,
  Shield,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { isAdminUser } from '../services/config';
import { CTF_ARENA_CATEGORIES } from '../data/ctfChallenges';
import { LEARNING_MODULES } from '../data/learningModules';
import {
  addCustomCtfChallenge,
  addCustomDailyChallenge,
  DEFAULT_CTF_PRESETS,
  DEFAULT_DAILY_PRESETS,
  deleteCustomCtfChallenge,
  deleteCustomDailyChallenge,
  deleteCustomPreset,
  getAdminTasksSnapshot,
  getAllCtfChallenges,
  saveCustomPreset,
  subscribeToAdminTasks,
} from '../services/adminTasksService';
import {
  getLogicalDate,
  recordXpActivity,
  resetAnonymousProgress,
  updateAnonymousProgress,
} from '../services/progressService';

const EMPTY_CTF_FORM = {
  code: '',
  category: 'Decode',
  difficulty: 'Легко',
  points: 100,
  title: '',
  description: '',
  artifactLabel: '',
  artifact: '',
  flag: '',
  hint: '',
};

const EMPTY_DAILY_FORM = {
  category: 'Web Security',
  title: '',
  prompt: '',
  code: '',
  option0: '',
  option1: '',
  option2: '',
  option3: '',
  correctIndex: 0,
  explanation: '',
  xp: 25,
};

export default function AdminPage({ user, progress, onSolveAllCtf, onResetAllCtf }) {
  const [tab, setTab] = useState('ctf');
  const [snapshot, setSnapshot] = useState(() => getAdminTasksSnapshot());
  const [ctfForm, setCtfForm] = useState(EMPTY_CTF_FORM);
  const [dailyForm, setDailyForm] = useState(EMPTY_DAILY_FORM);
  const [presetName, setPresetName] = useState('');
  const [statusMsg, setStatusMsg] = useState(null);

  useEffect(() => {
    const unsub = subscribeToAdminTasks((next) => setSnapshot(next));
    return () => unsub();
  }, []);

  if (!isAdminUser(user)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 sm:px-6">
        <div className="cyber-card space-y-4 rounded-2xl p-6 text-center sm:p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/40 bg-red-500/10 text-red-500">
            <Lock className="h-6 w-6" />
          </div>
          <div className="font-mono text-xs font-semibold text-red-500">
            [ 403 // ACCESS DENIED ]
          </div>
          <h1 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
            Доступ только для администратора
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            {user
              ? 'Ваш текущий аккаунт не обладает правами администратора для управления заданиями.'
              : 'Чтобы открыть панель управления заданиями, войдите в аккаунт владельца проекта.'}
          </p>
          <div className="pt-2">
            {user ? (
              <Link
                to="/"
                className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
              >
                На главную
              </Link>
            ) : (
              <Link
                to="/auth"
                className="btn-primary inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold"
              >
                Войти как администратор
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  const showStatus = (ok, text) => {
    setStatusMsg({ ok, text });
    setTimeout(() => setStatusMsg(null), 3500);
  };

  const applyCtfPreset = (preset) => {
    const p = preset.payload || preset;
    setCtfForm({
      code: p.code || '',
      category: p.category || 'Decode',
      difficulty: p.difficulty || 'Легко',
      points: p.points || 100,
      title: p.title || '',
      description: p.description || '',
      artifactLabel: p.artifactLabel || '',
      artifact: p.artifact || '',
      flag: p.flag || '',
      hint: p.hint || '',
    });
    showStatus(true, `Форма CTF заполнена по кнопке «${preset.buttonLabel}».`);
  };

  const applyDailyPreset = (preset) => {
    const p = preset.payload || preset;
    const opts = p.options || [];
    setDailyForm({
      category: p.category || 'Web Security',
      title: p.title || '',
      prompt: p.prompt || '',
      code: p.code || '',
      option0: opts[0] || p.option0 || '',
      option1: opts[1] || p.option1 || '',
      option2: opts[2] || p.option2 || '',
      option3: opts[3] || p.option3 || '',
      correctIndex: Number(p.correctIndex) || 0,
      explanation: p.explanation || '',
      xp: Number(p.xp) || 25,
    });
    showStatus(true, `Форма «Задания дня» заполнена по кнопке «${preset.buttonLabel}».`);
  };

  const handleSaveAsButton = () => {
    const label = presetName.trim();
    if (!label) {
      showStatus(false, 'Введите название для новой кнопки автозаполнения.');
      return;
    }

    if (tab === 'ctf') {
      if (!ctfForm.title.trim()) {
        showStatus(false, 'Сначала заполните хотя бы название CTF-задания.');
        return;
      }
      saveCustomPreset('ctf', label, { ...ctfForm });
    } else {
      if (!dailyForm.title.trim()) {
        showStatus(false, 'Сначала заполните хотя бы название Задания дня.');
        return;
      }
      saveCustomPreset('daily', label, {
        ...dailyForm,
        options: [dailyForm.option0, dailyForm.option1, dailyForm.option2, dailyForm.option3],
      });
    }

    setPresetName('');
    showStatus(true, `Добавлена новая кнопка автозаполнения «${label}».`);
  };

  const handleCreateCtf = async (e) => {
    e.preventDefault();
    if (!ctfForm.title.trim() || !ctfForm.artifact.trim() || !/^flag\{.+\}$/.test(ctfForm.flag.trim())) {
      showStatus(false, 'Заполните название, артефакт и флаг строго в формате flag{...}.');
      return;
    }

    await addCustomCtfChallenge(ctfForm);
    setCtfForm(EMPTY_CTF_FORM);
    showStatus(true, 'CTF-задание добавлено! Оно уже доступно в разделе «Проекты и CTF».');
  };

  const handleCreateDaily = (e) => {
    e.preventDefault();
    const opts = [dailyForm.option0, dailyForm.option1, dailyForm.option2, dailyForm.option3];
    if (!dailyForm.title.trim() || !dailyForm.prompt.trim() || opts.some((o) => !o.trim())) {
      showStatus(false, 'Заполните заголовок, вопрос и все 4 варианта ответа.');
      return;
    }

    addCustomDailyChallenge({
      ...dailyForm,
      options: opts,
    });
    setDailyForm(EMPTY_DAILY_FORM);
    showStatus(true, 'Задание дня добавлено! Оно отображается на главной странице.');
  };

  const handleCompleteAllModules = () => {
    const allIds = LEARNING_MODULES.map((m) => m.id);
    updateAnonymousProgress({ completedModules: allIds });
    recordXpActivity(50);
    showStatus(true, 'Все учебные модули отмечены выполненными ✓');
  };

  const handleCompleteDaily = () => {
    const today = progress?.today || getLogicalDate(progress?.simulatedDayOffset || 0);
    recordXpActivity(25, { dailyChallengeDate: today });
    showStatus(true, '«Задание дня» отмечено выполненным сегодня ✓');
  };

  const handleCompleteAllCtf = () => {
    const allIds = getAllCtfChallenges().map((c) => c.id);
    if (onSolveAllCtf) onSolveAllCtf(allIds);
    showStatus(true, `Засчитаны все CTF-задания (${allIds.length} шт.) ✓`);
  };

  const handleResetAll = () => {
    resetAnonymousProgress();
    if (onResetAllCtf) onResetAllCtf();
    showStatus(false, 'Прогресс модулей, стрика и CTF сброшен.');
  };

  const ctfCustomPresets = (snapshot.customPresets || []).filter((p) => p.type === 'ctf');
  const dailyCustomPresets = (snapshot.customPresets || []).filter((p) => p.type === 'daily');

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6">
      {/* Заголовок */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-color)] pb-5">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold text-emerald-500">
            <Shield className="h-4 w-4" />
            <span>[ ADMIN PANEL // КОНСТРУКТОР ЗАДАНИЙ ]</span>
          </div>
          <h1 className="font-display text-2xl font-extrabold text-[var(--text-primary)] sm:text-3xl">
            Админ-панель и кнопки автозаполнения
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Добавляйте новые CTF-задания, задания дня и собственные кнопки-шаблоны для быстрого
            заполнения форм.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/projects#ctf-arena"
            className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Открыть CTF-арену</span>
          </Link>
          <Link
            to="/"
            className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>На главную</span>
          </Link>
        </div>
      </div>

      {/* Статус уведомление */}
      {statusMsg && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 font-mono text-xs font-semibold ${
            statusMsg.ok
              ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-500'
              : 'border-red-500/50 bg-red-500/10 text-red-500'
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Быстрые кнопки управления выполнением заданий */}
      <section className="cyber-card rounded-xl p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
            Быстрые кнопки заполнения прогресса (для проверки и демо)
          </h2>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            XP: {progress?.xp || 0} · Стрик: {progress?.streakDays || 0} дн.
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleCompleteAllModules}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 font-mono text-xs font-semibold text-emerald-500 hover:bg-emerald-500/20 cursor-pointer"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Заполнить все модули ✓</span>
          </button>
          <button
            type="button"
            onClick={handleCompleteAllCtf}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 font-mono text-xs font-semibold text-emerald-500 hover:bg-emerald-500/20 cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" />
            <span>Засчитать все CTF ✓</span>
          </button>
          <button
            type="button"
            onClick={handleCompleteDaily}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 font-mono text-xs font-semibold text-emerald-500 hover:bg-emerald-500/20 cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>Выполнить задание дня ✓</span>
          </button>
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 font-mono text-xs font-semibold text-red-500 hover:bg-red-500/20 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Сбросить прогресс</span>
          </button>
        </div>
      </section>

      {/* Переключатель вкладок */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setTab('ctf')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'ctf' ? 'btn-primary' : 'btn-secondary'
          }`}
        >
          <Flag className="h-3.5 w-3.5" />
          <span>Новое CTF-задание ({snapshot.customCtf.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('daily')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold cursor-pointer ${
            tab === 'daily' ? 'btn-primary' : 'btn-secondary'
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          <span>Новое Задание дня ({snapshot.customDaily.length})</span>
        </button>
      </div>

      {/* Панель кнопок автозаполнения */}
      <section className="cyber-card rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-mono text-xs font-bold text-[var(--text-primary)]">
            <Wand2 className="h-4 w-4 text-emerald-500" />
            <span>КНОПКИ АВТОЗАПОЛНЕНИЯ ФОРМЫ (1 КЛИК)</span>
          </div>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            Нажмите на кнопку — форма заполнится автоматически
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {(tab === 'ctf' ? DEFAULT_CTF_PRESETS : DEFAULT_DAILY_PRESETS).map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => (tab === 'ctf' ? applyCtfPreset(preset) : applyDailyPreset(preset))}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs font-medium cursor-pointer"
            >
              <Wand2 className="h-3 w-3 text-emerald-500" />
              <span>{preset.buttonLabel}</span>
            </button>
          ))}

          {(tab === 'ctf' ? ctfCustomPresets : dailyCustomPresets).map((preset) => (
            <div key={preset.id} className="inline-flex items-center rounded-lg border border-emerald-500/40 bg-emerald-500/10">
              <button
                type="button"
                onClick={() => (tab === 'ctf' ? applyCtfPreset(preset) : applyDailyPreset(preset))}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-500 cursor-pointer"
              >
                <Wand2 className="h-3 w-3" />
                <span>{preset.buttonLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => deleteCustomPreset(preset.id)}
                title="Удалить кнопку"
                className="border-l border-emerald-500/30 px-2 py-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Создание своей кнопки-шаблона */}
        <div className="flex flex-col gap-2 border-t border-[var(--border-color)] pt-3 sm:flex-row">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            placeholder="Название новой кнопки (например: Шаблон OSINT #3)"
            className="cyber-input flex-1 rounded-lg px-3 py-2 font-mono text-xs"
          />
          <button
            type="button"
            onClick={handleSaveAsButton}
            className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 font-mono text-xs font-semibold cursor-pointer"
          >
            <BookmarkPlus className="h-3.5 w-3.5 text-emerald-500" />
            <span>Добавить кнопку из формы</span>
          </button>
        </div>
      </section>

      {/* Основной контент вкладки */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="cyber-card rounded-xl p-6 lg:col-span-7">
          {tab === 'ctf' ? (
            <form onSubmit={handleCreateCtf} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Создать CTF-задание
              </h2>

              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Код</label>
                  <input
                    type="text"
                    value={ctfForm.code}
                    onChange={(e) => setCtfForm((p) => ({ ...p, code: e.target.value }))}
                    placeholder="DEC-02"
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Категория</label>
                  <select
                    value={ctfForm.category}
                    onChange={(e) => setCtfForm((p) => ({ ...p, category: e.target.value }))}
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  >
                    {CTF_ARENA_CATEGORIES.filter((c) => c !== 'Все').map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Сложность</label>
                  <select
                    value={ctfForm.difficulty}
                    onChange={(e) => setCtfForm((p) => ({ ...p, difficulty: e.target.value }))}
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  >
                    <option value="Легко">Легко</option>
                    <option value="Средне">Средне</option>
                    <option value="Сложно">Сложно</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Баллы</label>
                  <input
                    type="number"
                    min={10}
                    step={10}
                    value={ctfForm.points}
                    onChange={(e) => setCtfForm((p) => ({ ...p, points: e.target.value }))}
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Название задания *</label>
                <input
                  type="text"
                  value={ctfForm.title}
                  onChange={(e) => setCtfForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Например: Скрытый токен в X-Debug-Key"
                  className="cyber-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Описание</label>
                <textarea
                  rows={2}
                  value={ctfForm.description}
                  onChange={(e) => setCtfForm((p) => ({ ...p, description: e.target.value }))}
                  placeholder="Легенда и задача для участника..."
                  className="cyber-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Заголовок артефакта</label>
                  <input
                    type="text"
                    value={ctfForm.artifactLabel}
                    onChange={(e) => setCtfForm((p) => ({ ...p, artifactLabel: e.target.value }))}
                    placeholder="HTTP-заголовок / Лог"
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Ответ-флаг (flag&#123;...&#125;) *</label>
                  <input
                    type="text"
                    value={ctfForm.flag}
                    onChange={(e) => setCtfForm((p) => ({ ...p, flag: e.target.value }))}
                    placeholder="flag{example_2026}"
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Содержимое артефакта *</label>
                <textarea
                  rows={2}
                  value={ctfForm.artifact}
                  onChange={(e) => setCtfForm((p) => ({ ...p, artifact: e.target.value }))}
                  placeholder="Строка, дамп или лог для анализа..."
                  className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Подсказка</label>
                <input
                  type="text"
                  value={ctfForm.hint}
                  onChange={(e) => setCtfForm((p) => ({ ...p, hint: e.target.value }))}
                  placeholder="Необязательная подсказка"
                  className="cyber-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Добавить CTF-задание на сайт</span>
              </button>
            </form>
          ) : (
            <form onSubmit={handleCreateDaily} className="space-y-4">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Создать Задание дня
              </h2>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Категория</label>
                  <input
                    type="text"
                    value={dailyForm.category}
                    onChange={(e) => setDailyForm((p) => ({ ...p, category: e.target.value }))}
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">XP</label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={dailyForm.xp}
                    onChange={(e) => setDailyForm((p) => ({ ...p, xp: e.target.value }))}
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Верный вариант</label>
                  <select
                    value={dailyForm.correctIndex}
                    onChange={(e) => setDailyForm((p) => ({ ...p, correctIndex: Number(e.target.value) }))}
                    className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                  >
                    <option value={0}>Вариант 1</option>
                    <option value={1}>Вариант 2</option>
                    <option value={2}>Вариант 3</option>
                    <option value={3}>Вариант 4</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Заголовок *</label>
                <input
                  type="text"
                  value={dailyForm.title}
                  onChange={(e) => setDailyForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Например: Защита от Stored XSS"
                  className="cyber-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Вопрос *</label>
                <textarea
                  rows={2}
                  value={dailyForm.prompt}
                  onChange={(e) => setDailyForm((p) => ({ ...p, prompt: e.target.value }))}
                  className="cyber-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Фрагмент кода (необязательно)</label>
                <textarea
                  rows={2}
                  value={dailyForm.code}
                  onChange={(e) => setDailyForm((p) => ({ ...p, code: e.target.value }))}
                  className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                />
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                {[0, 1, 2, 3].map((idx) => (
                  <div key={idx}>
                    <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">
                      Вариант {idx + 1} *
                    </label>
                    <input
                      type="text"
                      value={dailyForm[`option${idx}`]}
                      onChange={(e) => setDailyForm((p) => ({ ...p, [`option${idx}`]: e.target.value }))}
                      className="cyber-input w-full rounded-lg px-3 py-2 font-mono text-xs"
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="mb-1 block font-mono text-[11px] text-[var(--text-secondary)]">Пояснение после ответа</label>
                <input
                  type="text"
                  value={dailyForm.explanation}
                  onChange={(e) => setDailyForm((p) => ({ ...p, explanation: e.target.value }))}
                  className="cyber-input w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                <span>Добавить Задание дня</span>
              </button>
            </form>
          )}
        </div>

        {/* Список добавленных заданий */}
        <div className="cyber-card space-y-4 rounded-xl p-6 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-3">
            <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
              {tab === 'ctf' ? 'Добавленные CTF-задания' : 'Добавленные Задания дня'}
            </h2>
            <span className="font-mono text-xs text-emerald-500 font-semibold">
              {tab === 'ctf' ? snapshot.customCtf.length : snapshot.customDaily.length} шт.
            </span>
          </div>

          {tab === 'ctf' ? (
            snapshot.customCtf.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                Пока нет добавленных CTF-заданий. Нажмите любую кнопку шаблона выше и отправьте форму.
              </p>
            ) : (
              <div className="space-y-2.5">
                {snapshot.customCtf.map((item) => (
                  <div
                    key={item.id}
                    className="cyber-soft flex items-start justify-between gap-3 rounded-lg p-3"
                  >
                    <div className="space-y-1">
                      <div className="font-mono text-[11px] font-semibold text-emerald-500">
                        {item.code} · {item.category} · +{item.points} pts
                      </div>
                      <div className="text-xs font-bold text-[var(--text-primary)]">{item.title}</div>
                      <div className="font-mono text-[10px] text-[var(--text-muted)]">
                        SHA-256: {item.flagSha256.slice(0, 20)}...
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteCustomCtfChallenge(item.id)}
                      title="Удалить задание"
                      className="rounded p-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )
          ) : snapshot.customDaily.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Пока нет добавленных Заданий дня. Нажмите кнопку шаблона выше, чтобы быстро заполнить форму.
            </p>
          ) : (
            <div className="space-y-2.5">
              {snapshot.customDaily.map((item) => (
                <div
                  key={item.id}
                  className="cyber-soft flex items-start justify-between gap-3 rounded-lg p-3"
                >
                  <div className="space-y-1">
                    <div className="font-mono text-[11px] font-semibold text-emerald-500">
                      {item.category} · +{item.xp} XP
                    </div>
                    <div className="text-xs font-bold text-[var(--text-primary)]">{item.title}</div>
                    <div className="text-[11px] text-[var(--text-secondary)]">{item.prompt}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteCustomDailyChallenge(item.id)}
                    title="Удалить задание"
                    className="rounded p-1.5 text-red-500 hover:bg-red-500/10 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
