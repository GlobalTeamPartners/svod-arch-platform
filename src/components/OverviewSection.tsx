import { Check, Compass, Layers, Video } from 'lucide-react'
import { useState } from 'react'
import { ARCHITECT_PROFILES, OBJECT_CATEGORIES } from '../data/catalog'
import { MARKET_PAIN_POINTS } from '../data/competitors'
import type { AppSection, ObjectCategoryId } from '../types'
import { formatNumber } from '../utils/format'

interface OverviewSectionProps {
  onNavigate: (section: AppSection) => void
  onStartCalculator: (categoryId: ObjectCategoryId, architectId?: string) => void
  onOpenStudio: (categoryId: ObjectCategoryId) => void
}

const PROCESS_STAGES = [
  {
    step: '1',
    title: 'Видео помещения и бриф',
    detail: 'Заказчик снимает видео объекта и загружает его через свой аккаунт в приложении для разбора.',
    tag: 'Старт заказа',
  },
  {
    step: '2',
    title: 'Планировка и посадка',
    detail: '2–3 сценария зонирования или посадки дома с учётом эргономики, света и пожеланий.',
    tag: 'Этап 2',
  },
  {
    step: '3',
    title: 'Концепция и 3D',
    detail: 'Подбор материалов, света, фасадов и фотореалистичные ракурсы всех ключевых зон.',
    tag: 'Этап 3',
  },
  {
    step: '4',
    title: 'Рабочие чертежи и инженерия',
    detail: 'Комплекты РД, АР, КР, ЭОМ, ВК и ОВ для строителей и ТХ для коммерческих помещений.',
    tag: 'Этап 4',
  },
  {
    step: '5',
    title: 'Согласование и выдача',
    detail: 'Проверка листов заказчиком, открытая ведомость FF&E и выгрузка готового альбома PDF/BIM.',
    tag: 'Финал',
  },
]

export function OverviewSection({
  onNavigate,
  onStartCalculator,
  onOpenStudio,
}: OverviewSectionProps) {
  const [selectedId, setSelectedId] = useState<ObjectCategoryId>('house')
  const active = OBJECT_CATEGORIES.find((c) => c.id === selectedId) ?? OBJECT_CATEGORIES[1]

  const featuredArchitects = ARCHITECT_PROFILES.slice(0, 3)

  return (
    <div className="flex flex-col">
      {/* Hero with live scale switcher */}
      <section className="border-b border-[var(--rule-hair)] bg-white">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-12 lg:items-center lg:gap-10 lg:px-8 lg:py-14">
          <div className="hero-reveal flex flex-col lg:col-span-5">
            <p className="mb-3 text-[13px] font-medium text-[var(--accent-blueprint)]">
              Архитектурное и интерьерное проектирование под ключ
            </p>
            <h1 className="font-display text-[30px] font-semibold leading-[1.14] tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[37px]">
              Проекты любой сложности — от квартиры до коммерческой застройки
            </h1>
            <p className="mt-4 max-w-[50ch] text-[16px] leading-[1.58] text-[var(--ink-secondary)]">
              Сводим заказчика с проверенными архитекторами и дизайнерами: загрузите видео
              помещения в своём аккаунте, согласуйте этапы онлайн и получите готовую рабочую
              документацию.
            </p>

            {/* Scale switcher directly in hero */}
            <div className="mt-6">
              <p className="mb-2.5 text-[12px] font-medium text-[var(--ink-muted)]">
                Выберите тип объекта для просмотра состава и ставки
              </p>
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Типы объектов">
                {OBJECT_CATEGORIES.map((cat) => {
                  const isActive = cat.id === selectedId
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedId(cat.id)}
                      className={`ui-interactive min-h-9 rounded-md border px-3 text-[13px] font-medium ${
                        isActive
                          ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint)] text-white'
                          : 'border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]'
                      }`}
                    >
                      {cat.shortName}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onStartCalculator(active.id)}
                className="ui-interactive inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--accent-blueprint)] px-5 text-[15px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
              >
                Рассчитать проект
              </button>
              <button
                type="button"
                onClick={() => onOpenStudio(active.id)}
                className="ui-interactive inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--rule-strong)] bg-white px-5 text-[15px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-paper)]"
              >
                Открыть план-студию
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-xl border border-[var(--rule-hair)] bg-[var(--surface-paper)]">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--surface-stone)]">
                <img
                  key={active.image}
                  src={active.image}
                  alt={active.name}
                  className="arch-photo h-full w-full object-cover transition-opacity duration-300"
                />
              </div>

              <div className="grid grid-cols-1 divide-y divide-[var(--rule-hair)] bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="p-4">
                  <div className="text-[12px] text-[var(--ink-muted)]">Рыночная вилка</div>
                  <div className="tabular-nums mt-1 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                    {active.rateRangeLabel}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-[12px] text-[var(--ink-muted)]">Срок разработки</div>
                  <div className="tabular-nums mt-1 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                    {active.typicalWeeks}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-[12px] text-[var(--ink-muted)]">Итоговый состав</div>
                  <div className="mt-1 text-[13px] font-medium leading-snug text-[var(--ink-primary)]">
                    {active.keyDeliverable}
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--rule-hair)] bg-[var(--surface-paper)] px-4 py-3.5">
                <div>
                  <div className="text-[13px] font-semibold text-[var(--ink-primary)]">
                    {active.name}
                  </div>
                  <p className="mt-0.5 max-w-[54ch] text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    {active.description}
                  </p>
                </div>
                <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-3">
                  {active.normSummary.map((line) => (
                    <li
                      key={line}
                      className="flex items-start gap-1.5 text-[12px] leading-snug text-[var(--ink-secondary)]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-norm)]" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet factual bar */}
      <section className="border-b border-[var(--rule-hair)] bg-[var(--surface-paper)]">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 divide-y divide-[var(--rule-hair)] px-4 sm:grid-cols-3 sm:divide-x sm:divide-y-0 sm:px-6 lg:px-8">
          <div className="py-5 sm:pr-6">
            <div className="flex items-center gap-2 text-[var(--ink-muted)]">
              <Video className="h-4 w-4 text-[var(--accent-blueprint)]" />
              <span className="text-[13px]">Старт заказа</span>
            </div>
            <div className="mt-1 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
              Видео помещения через аккаунт
            </div>
          </div>
          <div className="py-5 sm:px-6">
            <div className="flex items-center gap-2 text-[var(--ink-muted)]">
              <Layers className="h-4 w-4 text-[var(--accent-blueprint)]" />
              <span className="text-[13px]">Масштаб объектов</span>
            </div>
            <div className="mt-1 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
              От квартиры до коммерции
            </div>
          </div>
          <div className="py-5 sm:pl-6">
            <div className="flex items-center gap-2 text-[var(--ink-muted)]">
              <Compass className="h-4 w-4 text-[var(--accent-norm)]" />
              <span className="text-[13px]">Комплектация FF&amp;E</span>
            </div>
            <div className="mt-1 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
              Без наценки магазина
            </div>
          </div>
        </div>
      </section>

      {/* Why SVOD */}
      <section className="border-b border-[var(--rule-hair)] bg-white py-14">
        <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-5">
            <h2 className="font-display text-[26px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[30px]">
              Исправляем системные проблемы существующих платформ
            </h2>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--ink-secondary)]">
              Мы разобрали ReRooms, Domeo, Remplanner, Planoplan, Profi.ru, Houzz Pro, Rayon,
              Programa и TestFit: у каждого сильна лишь одна часть процесса. СВОД собирает их в
              единый понятный цикл для заказчика.
            </p>
            <div className="mt-6 overflow-hidden rounded-xl border border-[var(--rule-hair)]">
              <img
                src="./images/material-board.jpg"
                alt="Открытая материальная доска и образцы отделки СВОД"
                className="arch-photo aspect-[16/10] w-full object-cover"
              />
            </div>
            <button
              type="button"
              onClick={() => onNavigate('market')}
              className="ui-interactive mt-5 inline-flex min-h-10 items-center rounded-md border border-[var(--rule-strong)] bg-white px-4 text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-paper)]"
            >
              Открыть сравнение с 10 конкурентами
            </button>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-[var(--rule-hair)] rounded-xl border border-[var(--rule-hair)] bg-[var(--surface-paper)]">
              {MARKET_PAIN_POINTS.map((item) => (
                <div
                  key={item.problem}
                  className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-12 sm:gap-4"
                >
                  <div className="sm:col-span-5">
                    <div className="text-[15px] font-semibold text-[var(--ink-primary)]">
                      {item.problem}
                    </div>
                    <div className="mt-1 text-[12px] text-[var(--ink-muted)]">
                      Риск на рынке: {item.competitorExample}
                    </div>
                  </div>
                  <div className="sm:col-span-7">
                    <div className="text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                      {item.solution}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Process sequence */}
      <section className="border-b border-[var(--rule-hair)] bg-[var(--surface-paper)] py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                Порядок работы от загрузки видео до готового альбома
              </h2>
              <p className="mt-2 max-w-[60ch] text-[15px] text-[var(--ink-secondary)]">
                Вы отправляете видео помещения из своего аккаунта в приложении, после чего команда
                поэтапно ведёт проект, согласуя каждый выпуск прямо в личном кабинете.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('workspace')}
              className="ui-interactive inline-flex min-h-10 shrink-0 items-center rounded-md border border-[var(--rule-strong)] bg-white px-4 text-[14px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-stone)]"
            >
              Посмотреть демо-кабинет
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-3 md:grid-cols-5">
            {PROCESS_STAGES.map((stage) => (
              <div
                key={stage.step}
                className="flex flex-col justify-between rounded-lg border border-[var(--rule-hair)] bg-white p-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="tabular-nums flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-blueprint-soft)] font-display text-[13px] font-semibold text-[var(--accent-blueprint)]">
                      {stage.step}
                    </span>
                    <span className="text-[12px] font-medium text-[var(--ink-muted)]">
                      {stage.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-[16px] font-semibold leading-snug text-[var(--ink-primary)]">
                    {stage.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    {stage.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Verified architects spotlight */}
      <section className="bg-white py-14">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-[26px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                Проверенные архитекторы и бюро
              </h2>
              <p className="mt-2 max-w-[58ch] text-[15px] text-[var(--ink-secondary)]">
                Реальные допуски СРО и НОПРИЗ, высокий процент согласования проектов с первой
                подачи и ограничение на число параллельных заказов.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('architects')}
              className="ui-interactive inline-flex min-h-10 shrink-0 items-center rounded-md bg-[var(--accent-blueprint-soft)] px-4 text-[14px] font-medium text-[var(--accent-blueprint)] hover:bg-[#dce8f2]"
            >
              Весь реестр специалистов
            </button>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredArchitects.map((arch) => (
              <article
                key={arch.id}
                className="flex flex-col overflow-hidden rounded-xl border border-[var(--rule-hair)] bg-[var(--surface-paper)]"
              >
                <img
                  src={arch.image}
                  alt={arch.featuredProjectTitle}
                  className="arch-photo aspect-[16/10] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-[18px] font-semibold text-[var(--ink-primary)]">
                        {arch.name}
                      </h3>
                      <p className="text-[13px] text-[var(--ink-secondary)]">{arch.role}</p>
                    </div>
                    <span className="tabular-nums rounded-md bg-[var(--accent-norm-soft)] px-2 py-1 text-[12px] font-semibold text-[var(--accent-norm)]">
                      {arch.approvalRate}% с 1-го раза
                    </span>
                  </div>

                  <p className="mt-3 text-[13px] leading-relaxed text-[var(--ink-secondary)]">
                    {arch.featuredProjectTitle} ({arch.featuredProjectArea})
                  </p>

                  <div className="mt-4 flex items-center justify-between border-t border-[var(--rule-hair)] pt-3.5 text-[13px]">
                    <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                      от {formatNumber(arch.ratePerM2Min)} ₽/м²
                    </span>
                    <button
                      type="button"
                      onClick={() => onStartCalculator(arch.segment, arch.id)}
                      className="ui-interactive min-h-9 rounded-md px-3 font-medium text-[var(--accent-blueprint)] hover:bg-[var(--accent-blueprint-soft)]"
                    >
                      Запросить расчёт
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
