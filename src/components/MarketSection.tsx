import { useMemo, useState } from 'react'
import { COMPETITORS, MARKET_PAIN_POINTS } from '../data/competitors'
import type { CompetitorGroup } from '../types'

type FilterId = 'all' | CompetitorGroup

const FILTER_OPTIONS: { id: FilterId; label: string }[] = [
  { id: 'all', label: 'Все игроки (11)' },
  { id: 'edesign', label: 'Онлайн-дизайн и ремонт' },
  { id: 'diy', label: 'DIY-планировщики' },
  { id: 'marketplace', label: 'Биржи услуг' },
  { id: 'b2b_software', label: 'B2B CAD / AI / FF&E' },
]

function SupportCell({ status }: { status: 'yes' | 'partial' | 'no' }) {
  if (status === 'yes') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-norm-soft)] px-2 py-1 text-[12px] font-semibold text-[var(--accent-norm)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-norm)]" />
        Да
      </span>
    )
  }
  if (status === 'partial') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--accent-amber-soft)] px-2 py-1 text-[12px] font-medium text-[var(--accent-amber)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-amber)]" />
        Частично
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-[var(--surface-stone)] px-2 py-1 text-[12px] text-[var(--ink-muted)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--rule-strong)]" />
      Нет
    </span>
  )
}

export function MarketSection() {
  const [filter, setFilter] = useState<FilterId>('all')

  const rows = useMemo(() => {
    if (filter === 'all') return COMPETITORS
    return COMPETITORS.filter((item) => item.id === 'svod' || item.group === filter)
  }, [filter])

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[var(--rule-hair)] pb-6">
        <h1 className="font-display text-[28px] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[34px]">
          Исследование рынка и сравнение с конкурентами
        </h1>
        <p className="mt-2 max-w-[68ch] text-[15px] leading-relaxed text-[var(--ink-secondary)]">
          Рынок разделён на четыре несвязанных сегмента: DIY-редакторы без архитекторов,
          конвейерный онлайн-дизайн для типовых квартир, общие биржи услуг и дорогой B2B софт для
          проектных бюро. Таблица ниже показывает, какую нишу объединяет СВОД.
        </p>
      </div>

      <div className="mt-5 flex flex-wrap gap-1.5">
        {FILTER_OPTIONS.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setFilter(opt.id)}
            className={`ui-interactive min-h-9 rounded-md border px-3 text-[13px] font-medium ${
              filter === opt.id
                ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint)] text-white'
                : 'border-[var(--rule-hair)] bg-white text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xl border border-[var(--rule-hair)] bg-white">
        <table className="w-full min-w-[960px] border-collapse text-left text-[13px]">
          <thead className="border-b border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[12px] text-[var(--ink-muted)]">
            <tr>
              <th className="sticky left-0 z-10 bg-[var(--surface-paper)] px-4 py-3 font-semibold text-[var(--ink-primary)]">
                Платформа
              </th>
              <th className="px-3 py-3 font-medium">Живые архитекторы</th>
              <th className="px-3 py-3 font-medium">РД / АР / КР ГОСТ</th>
              <th className="px-3 py-3 font-medium">Нормы коммерции</th>
              <th className="px-3 py-3 font-medium">Видео объекта в ЛК</th>
              <th className="px-3 py-3 font-medium">Открытый FF&amp;E</th>
              <th className="px-3 py-3 font-medium">Веб-план / CAD</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--rule-hair)]">
            {rows.map((item) => {
              const isSvod = item.id === 'svod'
              return (
                <tr
                  key={item.id}
                  className={isSvod ? 'bg-[var(--accent-blueprint-soft)]/60' : 'hover:bg-[var(--surface-paper)]/70'}
                >
                  <td
                    className={`sticky left-0 z-10 px-4 py-3.5 align-top ${
                      isSvod ? 'bg-[#EDF3F8]' : 'bg-white'
                    }`}
                  >
                    <div
                      className={`font-display text-[15px] font-semibold ${
                        isSvod ? 'text-[var(--accent-blueprint)]' : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {item.name}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">
                      {item.region} · {item.groupLabel}
                    </div>
                    <div className="mt-1 max-w-[26ch] text-[12px] leading-snug text-[var(--ink-secondary)]">
                      {item.pricingModel}
                    </div>
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <SupportCell status={item.hasLiveArchitects} />
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <SupportCell status={item.hasWorkingDocsGost} />
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <SupportCell status={item.hasCommercialNorms} />
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <SupportCell status={item.hasVideoUpload} />
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <SupportCell status={item.hasOpenFfe} />
                  </td>
                  <td className="px-3 py-3.5 align-top">
                    <SupportCell status={item.hasInteractiveCanvas} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Qualitative synthesis */}
      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2">
        {MARKET_PAIN_POINTS.map((point) => (
          <div
            key={point.problem}
            className="rounded-xl border border-[var(--rule-hair)] bg-white p-5"
          >
            <div className="text-[12px] font-medium text-[var(--accent-flag)]">
              Проблема: {point.competitorExample}
            </div>
            <h2 className="mt-1 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
              {point.problem}
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
              {point.solution}
            </p>
          </div>
        ))}
      </div>
    </section>
  )
}
