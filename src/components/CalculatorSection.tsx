import { Check, Video } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ARCHITECT_PROFILES, DISCIPLINE_MODULES, OBJECT_CATEGORIES } from '../data/catalog'
import type {
  DisciplineCode,
  ObjectCategoryId,
  RoomVideoAsset,
  WorkspaceProject,
} from '../types'
import { calculateProjectEstimate, formatNumber, formatRub } from '../utils/format'
import { VideoUploadPanel } from './VideoUploadPanel'

interface CalculatorSectionProps {
  initialCategoryId: ObjectCategoryId
  initialArchitectId?: string
  onCreateProject: (project: WorkspaceProject) => void
}

const DISCIPLINE_GROUPS = [
  'Концепция и база',
  'Архитектура и конструкции',
  'Инженерные сети',
  'Реализация',
] as const

export function CalculatorSection({
  initialCategoryId,
  initialArchitectId,
  onCreateProject,
}: CalculatorSectionProps) {
  const [categoryId, setCategoryId] = useState<ObjectCategoryId>(initialCategoryId)
  const category = OBJECT_CATEGORIES.find((c) => c.id === categoryId) ?? OBJECT_CATEGORIES[0]

  const [areaM2, setAreaM2] = useState<number>(category.defaultArea)
  const [selectedDisciplines, setSelectedDisciplines] = useState<DisciplineCode[]>(
    category.defaultDisciplines
  )
  const [complexity, setComplexity] = useState<'standard' | 'custom' | 'urgent'>('standard')
  const [architectId, setArchitectId] = useState<string>(
    initialArchitectId ?? ARCHITECT_PROFILES[0].id
  )

  const [projectTitle, setProjectTitle] = useState('')
  const [city, setCity] = useState('Москва')
  const [briefNotes, setBriefNotes] = useState('')
  const [videos, setVideos] = useState<RoomVideoAsset[]>([])
  const [errorText, setErrorText] = useState('')

  useEffect(() => {
    const nextCat = OBJECT_CATEGORIES.find((c) => c.id === initialCategoryId)
    if (nextCat) {
      setCategoryId(nextCat.id)
      setAreaM2(nextCat.defaultArea)
      setSelectedDisciplines(nextCat.defaultDisciplines)
    }
  }, [initialCategoryId])

  useEffect(() => {
    if (initialArchitectId) {
      setArchitectId(initialArchitectId)
    }
  }, [initialArchitectId])

  const handleCategoryChange = (nextId: ObjectCategoryId) => {
    const nextCat = OBJECT_CATEGORIES.find((c) => c.id === nextId) ?? OBJECT_CATEGORIES[0]
    setCategoryId(nextId)
    setAreaM2(nextCat.defaultArea)
    setSelectedDisciplines(nextCat.defaultDisciplines)
    const matchedArch = ARCHITECT_PROFILES.find((a) =>
      nextId === 'retail' ? a.segment === 'horeca' : a.segment === nextId
    )
    if (matchedArch && !initialArchitectId) {
      setArchitectId(matchedArch.id)
    }
  }

  const toggleDiscipline = (code: DisciplineCode) => {
    setSelectedDisciplines((prev) => {
      if (prev.includes(code)) {
        if (prev.length === 1) return prev
        return prev.filter((item) => item !== code)
      }
      return [...prev, code]
    })
  }

  const estimate = useMemo(
    () => calculateProjectEstimate(categoryId, areaM2, selectedDisciplines, complexity),
    [categoryId, areaM2, selectedDisciplines, complexity]
  )

  const selectedArchitect =
    ARCHITECT_PROFILES.find((a) => a.id === architectId) ?? ARCHITECT_PROFILES[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (selectedDisciplines.length === 0) {
      setErrorText('Выберите хотя бы один раздел проектной документации.')
      return
    }
    setErrorText('')

    const now = new Date()
    const codeNum = String(Math.floor(100 + Math.random() * 899))
    const finalTitle =
      projectTitle.trim() ||
      `${category.shortName} ${formatNumber(areaM2)} м² — ${city.trim() || 'Новый объект'}`

    const activeModules = DISCIPLINE_MODULES.filter((d) => selectedDisciplines.includes(d.code))
    const disciplineNamesLabel = activeModules.map((d) => d.shortCode).join(', ')

    const newProject: WorkspaceProject = {
      id: `prj-${Date.now()}`,
      code: `SV-2026-${codeNum}`,
      title: finalTitle,
      categoryId,
      city: city.trim() || 'Москва',
      areaM2,
      totalBudget: estimate.totalBudget,
      durationWeeks: estimate.durationWeeks,
      architectId: selectedArchitect.id,
      architectName: selectedArchitect.name,
      createdAt: now.toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      progressPct: 0,
      image: category.image,
      disciplines: selectedDisciplines,
      videos,
      briefNotes:
        briefNotes.trim() ||
        `Объект категории «${category.name}», площадь ${areaM2} м². Состав: ${disciplineNamesLabel}.`,
      stages: estimate.milestones.map((m, idx) => ({
        id: `nst-${Date.now()}-${idx}`,
        order: idx + 1,
        title: m.label,
        deliverables:
          idx === 0
            ? videos.length > 0
              ? `Обработка загруженных видео (${videos.length} шт.) и фиксация ТЗ`
              : 'Загрузка видео помещения в аккаунте и фиксация ТЗ'
            : idx === 1
              ? '2–3 планировочных сценария с учётом эргономики и норм'
              : idx === 2
                ? 'Материалы, свет, концепт-борды и 3D-визуализация'
                : idx === 3
                  ? `Полный выпуск выбранных разделов (${disciplineNamesLabel})`
                  : 'Согласование заказчиком и выгрузка финального альбома PDF/BIM',
        amount: m.amount,
        dueDate: `+${Math.max(1, Math.round(((idx + 1) * estimate.durationWeeks) / 5))} нед.`,
        status: idx === 0 ? 'in_progress' : 'upcoming',
      })),
      ffeItems: [
        {
          id: `nffe-${Date.now()}-1`,
          code: 'ТЗ-01',
          room: 'Весь объект',
          category: 'Отделка',
          title: 'Базовая спецификация отделки формируется после разбора видео',
          brand: 'Открытый подбор',
          supplier: 'Без привязки к одному магазину',
          qty: areaM2,
          unit: 'м²',
          unitPrice: 4500,
          leadTimeDays: 14,
          status: 'pending',
          openMarketNote: 'Появится минимум 2 рыночных аналога на каждую позицию',
        },
      ],
      messages: [
        {
          id: `nmsg-${Date.now()}`,
          author: selectedArchitect.name,
          role: 'Архитектор',
          time: 'Только что',
          text:
            videos.length > 0
              ? `Заявка SV-2026-${codeNum} принята вместе с видео (${videos.length} шт.). Начинаем разбор планировки и вернёмся с вопросами в этом чате.`
              : `Заявка SV-2026-${codeNum} принята. Загрузите видео помещения во вкладке «Видео помещения», чтобы мы начали обработку заказа.`,
        },
      ],
    }

    onCreateProject(newProject)
  }

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[var(--rule-hair)] pb-6">
        <h1 className="font-display text-[28px] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[34px]">
          Калькулятор и конструктор проектного задания
        </h1>
        <p className="mt-2 max-w-[66ch] text-[15px] leading-relaxed text-[var(--ink-secondary)]">
          Соберите состав разделов — от планировки квартиры до полного комплекта АР, КР и инженерии
          коммерческого здания. Видео помещения можно прикрепить прямо здесь или загрузить позже
          в личном кабинете.
        </p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left configurator */}
        <form onSubmit={handleSubmit} className="space-y-6 lg:col-span-8">
          {/* 1. Category */}
          <div className="rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
              Тип и масштаб объекта
            </h2>
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              {OBJECT_CATEGORIES.map((cat) => {
                const isActive = cat.id === categoryId
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleCategoryChange(cat.id)}
                    className={`ui-interactive flex min-h-16 flex-col items-start justify-between rounded-lg border p-3 text-left ${
                      isActive
                        ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint-soft)]'
                        : 'border-[var(--rule-hair)] bg-[var(--surface-paper)] hover:border-[var(--rule-strong)] hover:bg-white'
                    }`}
                  >
                    <span className="text-[11px] font-medium text-[var(--ink-muted)]">
                      {cat.group}
                    </span>
                    <span
                      className={`mt-1 text-[14px] font-semibold leading-tight ${
                        isActive ? 'text-[var(--accent-blueprint)]' : 'text-[var(--ink-primary)]'
                      }`}
                    >
                      {cat.shortName}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Area & complexity */}
          <div className="rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                Площадь проектирования
              </h2>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={category.minArea}
                  max={category.maxArea}
                  step={category.stepArea}
                  value={areaM2}
                  onChange={(e) => {
                    const next = Number(e.target.value)
                    if (!Number.isNaN(next)) {
                      setAreaM2(Math.min(category.maxArea, Math.max(category.minArea, next)))
                    }
                  }}
                  aria-label="Площадь объекта в квадратных метрах"
                  className="tabular-nums h-10 w-24 rounded-md border border-[var(--rule-strong)] bg-[var(--surface-paper)] px-3 text-right text-[15px] font-semibold text-[var(--ink-primary)]"
                />
                <span className="text-[14px] font-medium text-[var(--ink-secondary)]">м²</span>
              </div>
            </div>

            <div className="mt-5">
              <input
                type="range"
                min={category.minArea}
                max={category.maxArea}
                step={category.stepArea}
                value={areaM2}
                onChange={(e) => setAreaM2(Number(e.target.value))}
                className="draft-slider"
                aria-label="Ползунок площади"
              />
              <div className="tabular-nums mt-2 flex justify-between text-[12px] text-[var(--ink-muted)]">
                <span>{formatNumber(category.minArea)} м²</span>
                <span>{formatNumber(Math.round((category.minArea + category.maxArea) / 2))} м²</span>
                <span>{formatNumber(category.maxArea)} м²</span>
              </div>
            </div>

            <div className="mt-6">
              <div className="mb-2.5 text-[13px] font-medium text-[var(--ink-secondary)]">
                Режим разработки
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {[
                  {
                    id: 'standard' as const,
                    label: 'Стандарт',
                    hint: 'Плановый график и базовый темп',
                  },
                  {
                    id: 'custom' as const,
                    label: 'Нестандарт / BIM',
                    hint: 'Сложные узлы, памятник, +14%',
                  },
                  {
                    id: 'urgent' as const,
                    label: 'Срочный запуск',
                    hint: 'Параллельные команды, −25% срока',
                  },
                ].map((opt) => {
                  const active = complexity === opt.id
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setComplexity(opt.id)}
                      className={`ui-interactive rounded-lg border p-3 text-left ${
                        active
                          ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint-soft)]'
                          : 'border-[var(--rule-hair)] bg-[var(--surface-paper)] hover:border-[var(--rule-strong)]'
                      }`}
                    >
                      <div
                        className={`text-[14px] font-semibold ${
                          active ? 'text-[var(--accent-blueprint)]' : 'text-[var(--ink-primary)]'
                        }`}
                      >
                        {opt.label}
                      </div>
                      <div className="mt-0.5 text-[12px] text-[var(--ink-secondary)]">
                        {opt.hint}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* 3. Disciplines */}
          <div className="rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                Разделы документации
              </h2>
              <span className="tabular-nums text-[13px] text-[var(--ink-muted)]">
                Выбрано: {selectedDisciplines.length} из {DISCIPLINE_MODULES.length}
              </span>
            </div>

            <div className="mt-4 space-y-5">
              {DISCIPLINE_GROUPS.map((groupName) => {
                const items = DISCIPLINE_MODULES.filter((d) => d.group === groupName)
                return (
                  <div key={groupName}>
                    <div className="mb-2 text-[12px] font-semibold text-[var(--ink-muted)]">
                      {groupName}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {items.map((mod) => {
                        const checked = selectedDisciplines.includes(mod.code)
                        const recommended = mod.recommendedFor.includes(categoryId)
                        return (
                          <button
                            key={mod.code}
                            type="button"
                            onClick={() => toggleDiscipline(mod.code)}
                            aria-pressed={checked}
                            className={`ui-interactive flex items-start gap-3 rounded-lg border p-3 text-left ${
                              checked
                                ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint-soft)]'
                                : 'border-[var(--rule-hair)] bg-[var(--surface-paper)] hover:border-[var(--rule-strong)] hover:bg-white'
                            }`}
                          >
                            <span
                              className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[4px] border ${
                                checked
                                  ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint)] text-white'
                                  : 'border-[var(--rule-strong)] bg-white'
                              }`}
                            >
                              {checked && <Check className="h-3.5 w-3.5" />}
                            </span>
                            <span className="flex-1">
                              <span className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[13px] font-semibold text-[var(--ink-primary)]">
                                  {mod.title}
                                </span>
                                {recommended && !checked && (
                                  <span className="rounded bg-[var(--accent-norm-soft)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--accent-norm)]">
                                    рекомендуем
                                  </span>
                                )}
                              </span>
                              <span className="mt-1 block text-[12px] leading-snug text-[var(--ink-secondary)]">
                                {mod.description}
                              </span>
                              <span className="tabular-nums mt-1.5 block text-[11px] font-medium text-[var(--ink-muted)]">
                                {mod.ratePerM2 === 0
                                  ? `${mod.sheetsEstimate} · бесплатно при заказе`
                                  : `${mod.sheetsEstimate} · от ${formatNumber(mod.ratePerM2)} ₽/м²`}
                              </span>
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* 4. Client room video upload directly in order */}
          <div className="rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]">
                <Video className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                  Видео помещения для обработки заказа
                </h2>
                <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                  Загрузите видеообзор комнаты, дома или коммерческого помещения прямо сейчас —
                  файлы попадут в ваш аккаунт вместе с заявкой. Также можно дозагрузить позже.
                </p>
              </div>
            </div>
            <VideoUploadPanel
              videos={videos}
              onAddVideo={(asset) => setVideos((prev) => [asset, ...prev])}
              onRemoveVideo={(id) => setVideos((prev) => prev.filter((v) => v.id !== id))}
              compact
            />
          </div>

          {/* 5. Brief submission */}
          <div className="rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
              Параметры запуска и выбор ведущего архитектора
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Название объекта
                </label>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder={`Например: ${category.shortName} на Пресне`}
                  className="h-10 w-full rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent-blueprint)] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Город / регион
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Москва"
                  className="h-10 w-full rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent-blueprint)] focus:bg-white"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Ведущий архитектор / бюро
                </label>
                <select
                  value={architectId}
                  onChange={(e) => setArchitectId(e.target.value)}
                  className="h-10 w-full rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent-blueprint)] focus:bg-white"
                >
                  {ARCHITECT_PROFILES.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} — {a.role} (с 1-й подачи {a.approvalRate}%, {a.city})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1.5 block text-[13px] font-medium text-[var(--ink-secondary)]">
                  Коротко о задаче, стиле или ограничениях
                </label>
                <textarea
                  rows={3}
                  value={briefNotes}
                  onChange={(e) => setBriefNotes(e.target.value)}
                  placeholder="Укажите число комнат/посадочных мест, высоту потолков, наличие техусловий или требования по бюджету ремонта..."
                  className="w-full rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 py-2 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent-blueprint)] focus:bg-white"
                />
              </div>
            </div>

            {errorText && (
              <p className="mt-3 text-[13px] font-medium text-[var(--accent-flag)]">{errorText}</p>
            )}
          </div>
        </form>

        {/* Right sticky estimate sheet */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <div className="flex items-start justify-between gap-2 border-b border-[var(--rule-hair)] pb-4">
              <div>
                <div className="text-[12px] text-[var(--ink-muted)]">Предварительный расчёт</div>
                <div className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                  {category.name}
                </div>
              </div>
              <span className="tabular-nums rounded-md bg-[var(--surface-paper)] px-2 py-1 text-[12px] font-semibold text-[var(--ink-secondary)]">
                {formatNumber(areaM2)} м²
              </span>
            </div>

            <div className="mt-4">
              <div className="tabular-nums font-display text-[32px] font-semibold leading-none tracking-[-0.02em] text-[var(--ink-primary)]">
                {formatRub(estimate.totalBudget)}
              </div>
              <div className="tabular-nums mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[var(--ink-secondary)]">
                <span>{formatNumber(estimate.pricePerM2)} ₽/м²</span>
                <span>Срок: ~{estimate.durationWeeks} нед.</span>
                <span>{estimate.sheetsCountLabel}</span>
              </div>
            </div>

            <div className="mt-5 border-t border-[var(--rule-hair)] pt-4">
              <div className="mb-2 text-[12px] font-semibold text-[var(--ink-muted)]">
                Состав сметы по разделам
              </div>
              <ul className="max-h-48 space-y-2 overflow-y-auto pr-1 text-[13px]">
                {estimate.breakdown.map((row) => (
                  <li key={row.code} className="flex items-start justify-between gap-2">
                    <span className="text-[var(--ink-secondary)]">{row.title}</span>
                    <span className="tabular-nums shrink-0 font-medium text-[var(--ink-primary)]">
                      {row.cost === 0 ? 'Включено' : formatRub(row.cost)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-3.5">
              <div className="mb-2 text-[12px] font-semibold text-[var(--ink-primary)]">
                График этапов проекта
              </div>
              <ul className="space-y-1.5 text-[12px]">
                {estimate.milestones.map((m) => (
                  <li key={m.label} className="flex items-center justify-between gap-2">
                    <span className="text-[var(--ink-secondary)]">
                      {m.label} ({m.pct}%)
                    </span>
                    <span className="tabular-nums font-medium text-[var(--ink-primary)]">
                      {formatRub(m.amount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              className="ui-interactive mt-5 flex min-h-12 w-full items-center justify-center rounded-md bg-[var(--accent-blueprint)] px-5 text-[15px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
            >
              Создать проект в кабинете
            </button>
            <p className="mt-2.5 text-center text-[12px] text-[var(--ink-muted)]">
              Архитектор: {selectedArchitect.name}. Видео в заявке: {videos.length} шт.
            </p>
          </div>
        </aside>
      </div>
    </section>
  )
}
