import { useEffect, useState } from 'react';
import { KeyRound, ShieldAlert, ShieldCheck, Wifi } from 'lucide-react';
import { getHygieneTips } from '../services/contentService';

const ICONS = [ShieldCheck, KeyRound, ShieldAlert, Wifi];

export default function HygieneCards() {
  const [tips, setTips] = useState([]);

  useEffect(() => {
    getHygieneTips().then(setTips);
  }, []);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-display text-xl font-bold text-[#F3F4F6]">
          Памятка «Базовая кибергигиена»
        </h3>
        <p className="mt-1 text-xs text-[#9CA3AF]">
          Четыре простых правила защиты личных аккаунтов для студентов, абитуриентов и родителей.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {tips.map((tip, idx) => {
          const Icon = ICONS[idx % ICONS.length];
          return (
            <div key={tip.id} className="cyber-card rounded-xl p-4">
              <div className="flex h-9 w-9 items-center justify-center rounded-md border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981]">
                <Icon className="h-4 w-4" />
              </div>
              <h4 className="mt-3 font-display text-sm font-bold text-[#F3F4F6]">{tip.title}</h4>
              <p className="mt-1.5 text-xs leading-relaxed text-[#9CA3AF]">{tip.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
