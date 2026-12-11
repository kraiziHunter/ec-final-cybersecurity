import { useState } from 'react';
import { Award, CheckCircle2, MailWarning, RotateCcw, XCircle } from 'lucide-react';
import { PHISHING_QUIZ_ITEMS } from '../data/phishingQuiz';
import { inquiryService } from '../services/inquiryService';

export default function PhishingQuiz() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentItem = PHISHING_QUIZ_ITEMS[currentIndex];
  const bestScore = inquiryService.getBestQuizScore();

  const handleAnswer = (guessPhishing) => {
    if (selectedChoice !== null) return;
    setSelectedChoice(guessPhishing);
    if (guessPhishing === currentItem.isPhishing) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = async () => {
    if (currentIndex + 1 < PHISHING_QUIZ_ITEMS.length) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedChoice(null);
    } else {
      setFinished(true);
      await inquiryService.saveQuizScore(score, PHISHING_QUIZ_ITEMS.length);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setSelectedChoice(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="card-elevated rounded-xl p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EC] pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF3C7] px-2.5 py-0.5 text-xs font-semibold text-[#D97706]">
            <MailWarning className="h-3.5 w-3.5" />
            Бонусная игра-квиз
          </span>
          <h3 className="mt-1.5 font-display text-xl font-bold text-[#111827]">
            Найди фишинговое письмо
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-[#4B5563]">
          {bestScore && (
            <span className="rounded-lg bg-[#EDF1F5] px-2.5 py-1 font-mono text-[#1E3A5F]">
              Рекорд: {bestScore.score}/{bestScore.total}
            </span>
          )}
          {!finished && (
            <span className="rounded-lg bg-[#CCFBF1] px-2.5 py-1 font-mono font-semibold text-[#0F766E]">
              Раунд {currentIndex + 1} / {PHISHING_QUIZ_ITEMS.length}
            </span>
          )}
        </div>
      </div>

      {finished ? (
        <div className="py-8 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#CCFBF1] text-[#0F766E]">
            <Award className="h-7 w-7" />
          </div>
          <h4 className="mt-4 font-display text-2xl font-bold text-[#111827]">
            Результат: {score} из {PHISHING_QUIZ_ITEMS.length}
          </h4>
          <p className="mt-2 text-sm text-[#4B5563]">
            {score >= 4
              ? 'Отличная внимательность! Вы уверенно замечаете поддельные домены и уловки мошенников.'
              : 'Хорошее начало! Попробуйте пройти тренажёр ещё раз и обращайте внимание на домен и срочность.'}
          </p>
          <button
            type="button"
            onClick={handleRestart}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0D625B] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Пройти заново</span>
          </button>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {/* Макет письма / сообщения */}
          <div className="rounded-xl border border-[#E2E6EC] bg-[#F6F7F9] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E6EC] pb-2.5 text-xs">
              <span className="rounded bg-[#FFFFFF] px-2 py-0.5 font-medium text-[#1E3A5F] border border-[#E2E6EC]">
                {currentItem.channel}
              </span>
              <span className="font-mono text-[#4B5563]">От: {currentItem.sender}</span>
            </div>

            <div className="mt-3 font-display text-base font-bold text-[#111827]">
              {currentItem.subject}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">{currentItem.body}</p>
            <div className="mt-3 rounded-md border border-[#E2E6EC] bg-[#FFFFFF] px-3 py-2 font-mono text-xs text-[#1E3A5F] break-all">
              Ссылка: {currentItem.linkText}
            </div>
          </div>

          {/* Кнопки выбора */}
          <div className="grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              disabled={selectedChoice !== null}
              onClick={() => handleAnswer(true)}
              className={`rounded-lg border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                selectedChoice === true
                  ? 'border-[#DC2626] bg-[#FEE2E2] text-[#DC2626]'
                  : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#111827] hover:border-[#DC2626] hover:bg-[#FEF2F2]'
              }`}
            >
              Это фишинг (Опасно)
            </button>
            <button
              type="button"
              disabled={selectedChoice !== null}
              onClick={() => handleAnswer(false)}
              className={`rounded-lg border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer ${
                selectedChoice === false
                  ? 'border-[#15803D] bg-[#DCFCE7] text-[#15803D]'
                  : 'border-[#E2E6EC] bg-[#FFFFFF] text-[#111827] hover:border-[#15803D] hover:bg-[#F0FDF4]'
              }`}
            >
              Безопасное сообщение
            </button>
          </div>

          {/* Разбор ответа */}
          {selectedChoice !== null && (
            <div
              className={`rounded-xl border p-4 ${
                selectedChoice === currentItem.isPhishing
                  ? 'border-[#15803D]/30 bg-[#F0FDF4]'
                  : 'border-[#DC2626]/30 bg-[#FEF2F2]'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-sm">
                {selectedChoice === currentItem.isPhishing ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-[#15803D]" />
                    <span className="text-[#15803D]">Верно!</span>
                  </>
                ) : (
                  <>
                    <XCircle className="h-4 w-4 text-[#DC2626]" />
                    <span className="text-[#DC2626]">Неверно</span>
                  </>
                )}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-[#111827]">
                {currentItem.explanation}
              </p>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="rounded-lg bg-[#1E3A5F] px-4 py-2 text-xs font-semibold text-white hover:bg-[#162C49] cursor-pointer"
                >
                  {currentIndex + 1 < PHISHING_QUIZ_ITEMS.length
                    ? 'Следующий вопрос →'
                    : 'Завершить квиз'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
