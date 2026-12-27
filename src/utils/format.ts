import type { DisciplineCode, ObjectCategoryId } from '../types'
import { DISCIPLINE_MODULES, OBJECT_CATEGORIES } from '../data/catalog'

export function formatRub(amount: number): string {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(Math.round(amount))
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat('ru-RU').format(Math.round(value))
}

export interface ProjectEstimateResult {
  totalBudget: number
  pricePerM2: number
  durationWeeks: number
  workDays: number
  sheetsCountLabel: string
  breakdown: {
    code: DisciplineCode
    title: string
    cost: number
    days: number
    sheetsEstimate: string
  }[]
  milestones: {
    label: string
    pct: number
    amount: number
  }[]
}

export function calculateProjectEstimate(
  categoryId: ObjectCategoryId,
  areaM2: number,
  selectedDisciplines: DisciplineCode[],
  complexity: 'standard' | 'custom' | 'urgent'
): ProjectEstimateResult {
  const category = OBJECT_CATEGORIES.find((c) => c.id === categoryId) ?? OBJECT_CATEGORIES[0]
  const scaleFactor =
    areaM2 > 1500 ? 0.68 : areaM2 > 500 ? 0.78 : areaM2 > 220 ? 0.88 : areaM2 < 50 ? 1.15 : 1
  const categoryFactor =
    category.id === 'horeca'
      ? 1.16
      : category.id === 'retail'
        ? 1.08
        : category.id === 'house'
          ? 1.06
          : category.id === 'development'
            ? 0.82
            : 1
  const complexityFactor = complexity === 'urgent' ? 1.28 : complexity === 'custom' ? 1.14 : 1

  const activeModules = DISCIPLINE_MODULES.filter((d) => selectedDisciplines.includes(d.code))

  const breakdown = activeModules.map((mod) => {
    const rawCost = Math.max(mod.minFlatFee, mod.ratePerM2 * areaM2 * scaleFactor * categoryFactor)
    const cost = Math.round((rawCost * complexityFactor) / 500) * 500
    const days = Math.round(
      mod.daysBase *
        (areaM2 > 800 ? 1.9 : areaM2 > 300 ? 1.4 : areaM2 > 150 ? 1.15 : 1) *
        (complexity === 'urgent' ? 0.75 : 1)
    )
    return {
      code: mod.code,
      title: mod.title,
      cost,
      days,
      sheetsEstimate: mod.sheetsEstimate,
    }
  })

  const totalBudget = breakdown.reduce((sum, item) => sum + item.cost, 0)
  const pricePerM2 = areaM2 > 0 ? Math.round(totalBudget / areaM2) : 0
  const rawDays = breakdown.reduce((sum, item) => sum + item.days, 0)
  // Disciplines run partially in parallel across architecture and engineering teams
  const parallelDays = Math.max(14, Math.round(rawDays * 0.68))
  const durationWeeks = Math.max(2, Math.ceil(parallelDays / 5))

  const minSheets = Math.max(8, activeModules.length * 6)
  const maxSheets = minSheets + Math.round(activeModules.length * 5)

  return {
    totalBudget,
    pricePerM2,
    durationWeeks,
    workDays: parallelDays,
    sheetsCountLabel: `${minSheets}–${maxSheets} листов`,
    breakdown,
    milestones: [
      { label: 'Старт: загрузка видео и ТЗ', pct: 15, amount: Math.round(totalBudget * 0.15) },
      { label: 'Планировка и посадка', pct: 20, amount: Math.round(totalBudget * 0.2) },
      { label: 'Концепция и 3D-сцены', pct: 25, amount: Math.round(totalBudget * 0.25) },
      { label: 'РД / АР / КР / Инженерия', pct: 30, amount: Math.round(totalBudget * 0.3) },
      { label: 'Финальное согласование и выдача', pct: 10, amount: totalBudget - Math.round(totalBudget * 0.9) },
    ],
  }
}
