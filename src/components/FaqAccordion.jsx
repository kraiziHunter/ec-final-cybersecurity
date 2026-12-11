import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FaqAccordion({ items = [] }) {
  const [openId, setOpenId] = useState(items[0]?.id || null);

  return (
    <div className="space-y-2.5">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="cyber-card overflow-hidden rounded-xl">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-sm font-semibold text-[#F3F4F6] hover:bg-white/5 transition-colors cursor-pointer sm:text-base"
            >
              <span>{item.question}</span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-[#10B981] transition-transform ${
                  isOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {isOpen && (
              <div className="border-t border-white/10 bg-[#0B0F17]/60 px-5 py-3.5 text-sm leading-relaxed text-[#9CA3AF]">
                {item.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
