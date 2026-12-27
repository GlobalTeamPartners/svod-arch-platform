import { Award, CheckCircle2, MapPin, Search, SlidersHorizontal, Star, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ARCHITECT_PROFILES } from '../data/catalog'
import type { ArchitectProfile, ObjectCategoryId } from '../types'
import { formatNumber } from '../utils/format'

interface ArchitectsSectionProps {
  onSelectForProject: (categoryId: ObjectCategoryId, architectId: string) => void
}

type SegmentFilter = 'all' | ArchitectProfile['segment']
type SortKey = 'rating' | 'rate' | 'area'

const SEGMENT_TABS: { id: SegmentFilter; label: string }[] = [
  { id: 'all', label: 'Все направления' },
  { id: 'apartment', label: 'Квартиры' },
  { id: 'house', label: 'Частные дома' },
  { id: 'horeca', label: 'HoReCa и ритейл' },
  { id: 'office', label: 'Офисы' },
  { id: 'development', label: 'Девелопмент и МКД' },
]

export function ArchitectsSection({ onSelectForProject }: ArchitectsSectionProps) {
  const [segment, setSegment] = useState<SegmentFilter>('all')
  const [query, setQuery] = useState('')
  const [onlySro, setOnlySro] = useState(false)
  const [sortBy, setSortBy] = useState<SortKey>('rating')
  const [detailArchitect, setDetailArchitect] = useState<ArchitectProfile | null>(null)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ARCHITECT_PROFILES.filter((arch) => {
      if (segment !== 'all' && arch.segment !== segment) return false
      if (onlySro && !arch.verifiedSro) return false
      if (q) {
        const hay = [
          arch.name,
          arch.role,
          arch.city,
          ...arch.specialtyTags,
          ...arch.software,
          arch.featuredProjectTitle,
        ]
          .join(' ')
          .toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    }).sort((a, b) => {
      if (sortBy === 'rate') return a.ratePerM2Min - b.ratePerM2Min
      if (sortBy === 'area') return b.completedAreaM2 - a.completedAreaM2
      return b.rating - a.rating
    })
  }, [segment, query, onlySro, sortBy])

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-hair)] pb-6 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-[28px] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[34px]">
            Реестр проверенных архитекторов и бюро
          </h1>
          <p className="mt-2 max-w-[64ch] text-[15px] leading-relaxed text-[var(--ink-secondary)]">
            В отличие от открытых бирж, каждый специалист проходит проверку допусков СРО/НОПРИЗ,
            состава рабочих чертежей и работает с ограничением на количество одновременных объектов.
          </p>
        </div>
        <div className="tabular-nums text-[14px] font-medium text-[var(--ink-muted)]">
          Найдено специалистов: {filtered.length}
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-[var(--rule-hair)] bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          {SEGMENT_TABS.map((tab) => {
            const active = segment === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSegment(tab.id)}
                className={`ui-interactive min-h-9 rounded-md border px-3 text-[13px] font-medium ${
                  active
                    ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint)] text-white'
                    : 'border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        <div className="grid grid-cols-1 gap-3 pt-1 md:grid-cols-12 md:items-center">
          <div className="relative md:col-span-6">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Поиск по специализации, городу, ПО (Revit, HoReCa, КР)..."
              className="h-10 w-full rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] pl-9 pr-3 text-[14px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:border-[var(--accent-blueprint)] focus:bg-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 md:col-span-6 md:justify-end">
            <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 text-[13px] font-medium text-[var(--ink-primary)]">
              <input
                type="checkbox"
                checked={onlySro}
                onChange={(e) => setOnlySro(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent-blueprint)]"
              />
              Только с допуском СРО
            </label>

            <div className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-[var(--ink-muted)]" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortKey)}
                aria-label="Сортировка"
                className="h-10 rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 text-[13px] font-medium text-[var(--ink-primary)]"
              >
                <option value="rating">По рейтингу и согласованию</option>
                <option value="rate">По минимальной ставке ₽/м²</option>
                <option value="area">По реализованной площади</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results grid */}
      {filtered.length === 0 ? (
        <div className="mt-8 rounded-xl border border-dashed border-[var(--rule-strong)] bg-white p-10 text-center">
          <p className="text-[15px] font-medium text-[var(--ink-primary)]">
            Под заданные фильтры специалисты не найдены.
          </p>
          <p className="mt-1 text-[14px] text-[var(--ink-secondary)]">
            Сбросьте поиск или снимите ограничение по допуску СРО.
          </p>
          <button
            type="button"
            onClick={() => {
              setSegment('all')
              setQuery('')
              setOnlySro(false)
            }}
            className="ui-interactive mt-4 inline-flex min-h-10 items-center rounded-md bg-[var(--accent-blueprint)] px-4 text-[14px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
          >
            Сбросить фильтры
          </button>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((arch) => (
            <article
              key={arch.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[var(--rule-hair)] bg-white"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--surface-stone)]">
                <img
                  src={arch.image}
                  alt={arch.featuredProjectTitle}
                  className="arch-photo h-full w-full object-cover"
                />
                {arch.verifiedSro && (
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[12px] font-medium text-[var(--accent-norm)] backdrop-blur-sm">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    СРО проверено
                  </span>
                )}
              </div>

              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-[19px] font-semibold text-[var(--ink-primary)]">
                      {arch.name}
                    </h2>
                    <p className="text-[13px] text-[var(--ink-secondary)]">{arch.role}</p>
                  </div>
                  <div className="flex items-center gap-1 rounded-md bg-[var(--surface-paper)] px-2 py-1 text-[13px] font-semibold text-[var(--ink-primary)]">
                    <Star className="h-3.5 w-3.5 fill-[#1B4D7A] text-[#1B4D7A]" />
                    <span className="tabular-nums">{arch.rating.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-2 flex items-center gap-1.5 text-[12px] text-[var(--ink-muted)]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{arch.city}</span>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {arch.specialtyTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[var(--surface-paper)] px-2 py-1 text-[12px] text-[var(--ink-secondary)]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-3 text-center">
                  <div>
                    <div className="tabular-nums font-display text-[15px] font-semibold text-[var(--accent-norm)]">
                      {arch.approvalRate}%
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">С 1-й подачи</div>
                  </div>
                  <div>
                    <div className="tabular-nums font-display text-[15px] font-semibold text-[var(--ink-primary)]">
                      {arch.onTimeRate}%
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">В срок</div>
                  </div>
                  <div>
                    <div className="tabular-nums font-display text-[15px] font-semibold text-[var(--ink-primary)]">
                      {formatNumber(arch.completedAreaM2)}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">м² сдано</div>
                  </div>
                </div>

                <div className="mt-4 flex flex-1 flex-col justify-end border-t border-[var(--rule-hair)] pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <div className="tabular-nums font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                        {formatNumber(arch.ratePerM2Min)}–{formatNumber(arch.ratePerM2Max)} ₽/м²
                      </div>
                      <div className="text-[12px] text-[var(--accent-norm)]">
                        {arch.availability}
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDetailArchitect(arch)}
                      className="ui-interactive min-h-10 rounded-md border border-[var(--rule-strong)] bg-white px-3 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-paper)]"
                    >
                      Досье и кейсы
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectForProject(arch.segment, arch.id)}
                      className="ui-interactive min-h-10 rounded-md bg-[var(--accent-blueprint)] px-3 text-[13px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
                    >
                      Выбрать в проект
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail modal */}
      {detailArchitect && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#181C22]/55 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`Профиль специалиста ${detailArchitect.name}`}
          onClick={() => setDetailArchitect(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-[var(--rule-hair)] bg-white"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full bg-[var(--surface-stone)]">
              <img
                src={detailArchitect.image}
                alt={detailArchitect.featuredProjectTitle}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setDetailArchitect(null)}
                aria-label="Закрыть карточку"
                className="ui-interactive absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[var(--ink-primary)] shadow-sm hover:bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-[24px] font-semibold text-[var(--ink-primary)]">
                    {detailArchitect.name}
                  </h2>
                  <p className="text-[14px] text-[var(--ink-secondary)]">
                    {detailArchitect.role} · {detailArchitect.city}
                  </p>
                </div>
                <span className="rounded-md bg-[var(--accent-blueprint-soft)] px-2.5 py-1 text-[13px] font-medium text-[var(--accent-blueprint)]">
                  Старт через {detailArchitect.leadTimeDays} дн.
                </span>
              </div>

              <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                {detailArchitect.bio}
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-4 sm:grid-cols-2">
                <div>
                  <div className="mb-2 flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink-primary)]">
                    <Award className="h-4 w-4 text-[var(--accent-norm)]" />
                    Подтверждённые допуски
                  </div>
                  <ul className="space-y-1 text-[13px] text-[var(--ink-secondary)]">
                    {detailArchitect.credentials.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="mb-2 text-[12px] font-semibold text-[var(--ink-primary)]">
                    Рабочий стек и BIM
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {detailArchitect.software.map((sw) => (
                      <span
                        key={sw}
                        className="rounded-md border border-[var(--rule-hair)] bg-white px-2.5 py-1 text-[12px] font-medium text-[var(--ink-primary)]"
                      >
                        {sw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 rounded-lg border border-[var(--rule-hair)] p-4">
                <div className="text-[12px] text-[var(--ink-muted)]">Ключевой кейс</div>
                <div className="mt-0.5 text-[15px] font-semibold text-[var(--ink-primary)]">
                  {detailArchitect.featuredProjectTitle}
                </div>
                <div className="tabular-nums mt-1 text-[13px] text-[var(--ink-secondary)]">
                  Площадь: {detailArchitect.featuredProjectArea} · Выполнено проектов:{' '}
                  {detailArchitect.projectsCount} · Отзывов: {detailArchitect.reviewsCount}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setDetailArchitect(null)}
                  className="ui-interactive min-h-11 rounded-md border border-[var(--rule-strong)] bg-white px-5 text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-paper)]"
                >
                  Закрыть
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const target = detailArchitect
                    setDetailArchitect(null)
                    onSelectForProject(target.segment, target.id)
                  }}
                  className="ui-interactive min-h-11 rounded-md bg-[var(--accent-blueprint)] px-5 text-[14px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
                >
                  Рассчитать с этим архитектором
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
