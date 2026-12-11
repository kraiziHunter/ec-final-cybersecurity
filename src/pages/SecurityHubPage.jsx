import { KeyRound, MailWarning, Smartphone } from 'lucide-react';
import PasswordChecker from '../components/PasswordChecker';
import PhishingQuiz from '../components/PhishingQuiz';

const SAFETY_GUIDES = [
  {
    icon: KeyRound,
    title: '1. Надёжные и разные пароли',
    points: [
      'Никогда не используйте один и тот же пароль для почты, банка и соцсетей.',
      'Оптимальная длина — от 12 символов: лучше использовать фразу из 3–4 слов с цифрами и символом.',
      'Храните пароли в проверенном менеджере (Bitwarden, KeePassXC), а не в заметках телефона.',
    ],
  },
  {
    icon: MailWarning,
    title: '2. Осторожность с письмами и ссылками',
    points: [
      'Всегда проверяйте домен отправителя: мошенники часто меняют букву «o» на ноль «0».',
      'Не верьте сообщениям с искусственной срочностью («аккаунт удалят через 2 часа»).',
      'Никогда не скачивайте неизвестные файлы .exe или .apk из мессенджеров.',
    ],
  },
  {
    icon: Smartphone,
    title: '3. Двухфакторная защита (2FA)',
    points: [
      'Включите 2FA во всех важных аккаунтах: почта, GitHub, мессенджеры и госуслуги.',
      'Используйте приложение-аутентификатор (TOTP) вместо SMS, где это возможно.',
      'Сохраните резервные коды восстановления в безопасном офлайн-месте.',
    ],
  },
];

export default function SecurityHubPage() {
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6">
      {/* Безопасность для всех */}
      <section className="space-y-6">
        <div className="max-w-3xl">
          <span className="rounded-full bg-[#CCFBF1] px-3 py-1 text-xs font-semibold text-[#0F766E]">
            Безопасность для всех
          </span>
          <h1 className="mt-3 font-display text-3xl font-extrabold text-[#111827] sm:text-4xl">
            Цифровая гигиена и интерактивная лаборатория
          </h1>
          <p className="mt-2 text-base text-[#4B5563]">
            Простые правила, которые защитят студентов, абитуриентов и родителей от взлома и
            мошенников в сети.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {SAFETY_GUIDES.map((guide) => {
            const Icon = guide.icon;
            return (
              <div key={guide.title} className="card-elevated rounded-xl p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#CCFBF1] text-[#0F766E]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="mt-4 font-display text-lg font-bold text-[#111827]">
                  {guide.title}
                </h2>
                <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#4B5563]">
                  {guide.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F766E]" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Обязательная проверка пароля + Бонусный квиз */}
      <section className="grid gap-8 lg:grid-cols-2">
        <PasswordChecker />
        <PhishingQuiz />
      </section>
    </div>
  );
}
