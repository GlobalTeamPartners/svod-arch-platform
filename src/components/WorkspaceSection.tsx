import {
  CheckCircle2,
  Clock,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Video,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import type { FfeSpecItem, RoomVideoAsset, WorkspaceProject } from '../types'
import { formatNumber, formatRub } from '../utils/format'
import { VideoUploadPanel } from './VideoUploadPanel'

interface WorkspaceSectionProps {
  projects: WorkspaceProject[]
  activeProjectId: string
  onSelectProject: (id: string) => void
  onUpdateProject: (updated: WorkspaceProject) => void
  onDeleteProject: (id: string) => void
  onNewProject: () => void
}

type WorkspaceTab = 'videos' | 'stages' | 'ffe' | 'chat'

export function WorkspaceSection({
  projects,
  activeProjectId,
  onSelectProject,
  onUpdateProject,
  onDeleteProject,
  onNewProject,
}: WorkspaceSectionProps) {
  const [tab, setTab] = useState<WorkspaceTab>('videos')
  const [ffeFilter, setFfeFilter] = useState<string>('Все')
  const [messageText, setMessageText] = useState('')
  const [showAddFfe, setShowAddFfe] = useState(false)
  const [newFfe, setNewFfe] = useState({
    title: '',
    room: 'Основная зона',
    category: 'Мебель' as FfeSpecItem['category'],
    brand: '',
    qty: 1,
    unit: 'шт',
    unitPrice: 45000,
    openMarketNote: 'Открытый подбор, без агентской наценки',
  })

  const project = projects.find((p) => p.id === activeProjectId) ?? projects[0]

  useEffect(() => {
    setFfeFilter('Все')
    setShowAddFfe(false)
  }, [project?.id])

  if (!project) {
    return (
      <section className="mx-auto max-w-[1360px] px-4 py-16 text-center sm:px-6 lg:px-8">
        <h1 className="font-display text-[26px] font-semibold text-[var(--ink-primary)]">
          Проектов пока нет
        </h1>
        <p className="mt-2 text-[15px] text-[var(--ink-secondary)]">
          Соберите техническое задание в калькуляторе и загрузите видео помещения для обработки.
        </p>
        <button
          type="button"
          onClick={onNewProject}
          className="ui-interactive mt-5 inline-flex min-h-11 items-center rounded-md bg-[var(--accent-blueprint)] px-5 text-[14px] font-medium text-white"
        >
          Создать первый проект
        </button>
      </section>
    )
  }

  const paidAmount = project.stages
    .filter((s) => s.status === 'accepted')
    .reduce((sum, s) => sum + s.amount, 0)
  const computedProgress = Math.min(
    100,
    Math.round((paidAmount / Math.max(1, project.totalBudget)) * 100)
  )

  const ffeTotal = project.ffeItems.reduce((sum, item) => sum + item.qty * item.unitPrice, 0)
  const ffeApproved = project.ffeItems
    .filter((item) => item.status === 'approved')
    .reduce((sum, item) => sum + item.qty * item.unitPrice, 0)

  const filteredFfe =
    ffeFilter === 'Все'
      ? project.ffeItems
      : project.ffeItems.filter((item) => item.category === ffeFilter)

  const handleStageAction = (stageId: string, action: 'accept' | 'revise') => {
    const idx = project.stages.findIndex((s) => s.id === stageId)
    if (idx === -1) return

    const updatedStages = project.stages.map((s, i) => {
      if (i === idx) {
        if (action === 'accept') {
          return {
            ...s,
            status: 'accepted' as const,
            architectNote: s.architectNote ?? 'Этап согласован заказчиком.',
          }
        }
        return {
          ...s,
          status: 'in_progress' as const,
          architectNote: 'Запрошена доработка по комментариям заказчика.',
        }
      }
      if (action === 'accept' && i === idx + 1 && s.status === 'upcoming') {
        return { ...s, status: 'in_progress' as const }
      }
      return s
    })

    const nextPaid = updatedStages
      .filter((s) => s.status === 'accepted')
      .reduce((sum, s) => sum + s.amount, 0)
    onUpdateProject({
      ...project,
      stages: updatedStages,
      progressPct: Math.min(100, Math.round((nextPaid / Math.max(1, project.totalBudget)) * 100)),
    })
  }

  const handleAddVideo = (asset: RoomVideoAsset) => {
    onUpdateProject({
      ...project,
      videos: [asset, ...project.videos],
    })
  }

  const handleRemoveVideo = (id: string) => {
    onUpdateProject({
      ...project,
      videos: project.videos.filter((v) => v.id !== id),
    })
  }

  const handleUpdateVideoStatus = (id: string, status: RoomVideoAsset['status']) => {
    onUpdateProject({
      ...project,
      videos: project.videos.map((v) => (v.id === id ? { ...v, status } : v)),
    })
  }

  const updateFfeStatus = (itemId: string, status: FfeSpecItem['status']) => {
    onUpdateProject({
      ...project,
      ffeItems: project.ffeItems.map((item) => (item.id === itemId ? { ...item, status } : item)),
    })
  }

  const handleAddFfe = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newFfe.title.trim()) return
    const item: FfeSpecItem = {
      id: `ffe-${Date.now()}`,
      code: `ДОП-${project.ffeItems.length + 1}`,
      room: newFfe.room.trim() || 'Зона 1',
      category: newFfe.category,
      title: newFfe.title.trim(),
      brand: newFfe.brand.trim() || 'Открытый рынок',
      supplier: 'Прямой счёт поставщика',
      qty: Math.max(1, Number(newFfe.qty) || 1),
      unit: newFfe.unit.trim() || 'шт',
      unitPrice: Math.max(0, Number(newFfe.unitPrice) || 0),
      leadTimeDays: 14,
      status: 'pending',
      openMarketNote: newFfe.openMarketNote.trim() || 'Сравнить минимум 2 аналога',
    }
    onUpdateProject({ ...project, ffeItems: [item, ...project.ffeItems] })
    setShowAddFfe(false)
    setNewFfe({
      title: '',
      room: 'Основная зона',
      category: 'Мебель',
      brand: '',
      qty: 1,
      unit: 'шт',
      unitPrice: 45000,
      openMarketNote: 'Открытый подбор, без агентской наценки',
    })
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault()
    if (!messageText.trim()) return
    onUpdateProject({
      ...project,
      messages: [
        ...project.messages,
        {
          id: `msg-${Date.now()}`,
          author: 'Вы (Заказчик)',
          role: 'Заказчик',
          time: 'Только что',
          text: messageText.trim(),
        },
      ],
    })
    setMessageText('')
  }

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Top project switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--rule-hair)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          {projects.map((p) => {
            const active = p.id === project.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectProject(p.id)}
                className={`ui-interactive flex min-h-10 items-center gap-2 rounded-md border px-3.5 text-[13px] font-medium ${
                  active
                    ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint)] text-white'
                    : 'border-[var(--rule-hair)] bg-white text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span className="font-mono-draft text-[11px] opacity-80">{p.code}</span>
                <span>{p.title}</span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          onClick={onNewProject}
          className="ui-interactive inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--rule-strong)] bg-white px-3.5 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-paper)]"
        >
          <Plus className="h-4 w-4" />
          Новый проект
        </button>
      </div>

      {/* Project header sheet */}
      <div className="mt-5 grid grid-cols-1 gap-5 overflow-hidden rounded-xl border border-[var(--rule-hair)] bg-white p-5 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <img
            src={project.image}
            alt={project.title}
            className="arch-photo aspect-[16/10] w-full rounded-lg object-cover lg:h-full"
          />
        </div>
        <div className="flex flex-col justify-between lg:col-span-9">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="font-mono-draft text-[12px] text-[var(--accent-blueprint)]">
                {project.code} · {project.city} · создан {project.createdAt}
              </div>
              <h1 className="mt-1 font-display text-[24px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)] sm:text-[28px]">
                {project.title}
              </h1>
              <p className="mt-1 max-w-[66ch] text-[14px] text-[var(--ink-secondary)]">
                {project.briefNotes}
              </p>
            </div>
            {projects.length > 1 && (
              <button
                type="button"
                onClick={() => onDeleteProject(project.id)}
                className="ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--rule-hair)] px-3 text-[12px] text-[var(--ink-muted)] hover:border-[var(--accent-flag)] hover:text-[var(--accent-flag)]"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Удалить
              </button>
            )}
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--rule-hair)] pt-4 sm:grid-cols-4">
            <div>
              <div className="text-[12px] text-[var(--ink-muted)]">Площадь и срок</div>
              <div className="tabular-nums mt-0.5 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                {formatNumber(project.areaM2)} м² · {project.durationWeeks} нед.
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[var(--ink-muted)]">Сумма договора</div>
              <div className="tabular-nums mt-0.5 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                {formatRub(project.totalBudget)}
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[var(--ink-muted)]">Принято по этапам</div>
              <div className="tabular-nums mt-0.5 font-display text-[17px] font-semibold text-[var(--accent-norm)]">
                {formatRub(paidAmount)} ({computedProgress}%)
              </div>
            </div>
            <div>
              <div className="text-[12px] text-[var(--ink-muted)]">Видео объекта</div>
              <div className="tabular-nums mt-0.5 font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                {project.videos.length} файл(ов)
              </div>
            </div>
          </div>

          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-stone)]">
            <div
              className="h-full rounded-full bg-[var(--accent-blueprint)] transition-[width] duration-300"
              style={{ width: `${computedProgress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Sub-navigation */}
      <div className="mt-6 flex flex-wrap gap-1.5 border-b border-[var(--rule-hair)] pb-3">
        {[
          { id: 'videos' as const, label: `Видео помещения (${project.videos.length})` },
          { id: 'stages' as const, label: `Этапы работ (${project.stages.length})` },
          { id: 'ffe' as const, label: `Комплектация FF&E (${project.ffeItems.length})` },
          { id: 'chat' as const, label: `Обсуждение (${project.messages.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`ui-interactive min-h-10 rounded-md px-4 text-[14px] font-medium ${
              tab === item.id
                ? 'bg-[var(--accent-blueprint)] text-white'
                : 'bg-white text-[var(--ink-secondary)] hover:bg-[var(--surface-stone)] hover:text-[var(--ink-primary)]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="mt-5">
        {tab === 'videos' && (
          <div className="rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <div className="mb-4 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]">
                <Video className="h-5 w-5" />
              </span>
              <div>
                <h2 className="font-display text-[19px] font-semibold text-[var(--ink-primary)]">
                  Загрузка видео помещения для обработки заказа
                </h2>
                <p className="mt-0.5 text-[13px] text-[var(--ink-secondary)]">
                  Загрузите видео комнат, фасада или коммерческого помещения через свой аккаунт.
                  Архитектор {project.architectName} использует ролики для планировки, оценки
                  коммуникаций и расчёта узлов.
                </p>
              </div>
            </div>
            <VideoUploadPanel
              videos={project.videos}
              onAddVideo={handleAddVideo}
              onRemoveVideo={handleRemoveVideo}
              onUpdateVideoStatus={handleUpdateVideoStatus}
            />
          </div>
        )}

        {tab === 'stages' && (
          <div className="space-y-3">
            {project.stages.map((stage) => {
              const isAccepted = stage.status === 'accepted'
              const isReview = stage.status === 'in_review'
              const isProgress = stage.status === 'in_progress'
              return (
                <div
                  key={stage.id}
                  className="grid grid-cols-1 gap-4 rounded-xl border border-[var(--rule-hair)] bg-white p-5 lg:grid-cols-12 lg:items-center"
                >
                  <div className="lg:col-span-6">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`tabular-nums flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold ${
                          isAccepted
                            ? 'bg-[var(--accent-norm)] text-white'
                            : isReview || isProgress
                              ? 'bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]'
                              : 'bg-[var(--surface-stone)] text-[var(--ink-muted)]'
                        }`}
                      >
                        {stage.order}
                      </span>
                      <h2 className="font-display text-[17px] font-semibold text-[var(--ink-primary)]">
                        {stage.title}
                      </h2>
                    </div>
                    <p className="mt-1.5 pl-9 text-[13px] text-[var(--ink-secondary)]">
                      {stage.deliverables}
                    </p>
                    {stage.architectNote && (
                      <p className="mt-2 ml-9 inline-flex items-center gap-1.5 rounded-md bg-[var(--surface-paper)] px-2.5 py-1 text-[12px] text-[var(--ink-secondary)]">
                        {stage.architectNote}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 pl-9 lg:col-span-3 lg:flex-col lg:items-start lg:gap-1 lg:pl-0">
                    <div className="tabular-nums font-display text-[18px] font-semibold text-[var(--ink-primary)]">
                      {formatRub(stage.amount)}
                    </div>
                    <div className="text-[12px] text-[var(--ink-muted)]">Срок: {stage.dueDate}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pl-9 lg:col-span-3 lg:justify-end lg:pl-0">
                    {isAccepted && (
                      <span className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--accent-norm-soft)] px-3 text-[13px] font-medium text-[var(--accent-norm)]">
                        <CheckCircle2 className="h-4 w-4" />
                        Согласовано
                      </span>
                    )}
                    {(isReview || isProgress) && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleStageAction(stage.id, 'accept')}
                          className="ui-interactive min-h-9 rounded-md bg-[var(--accent-blueprint)] px-3.5 text-[13px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
                        >
                          Согласовать этап
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStageAction(stage.id, 'revise')}
                          className="ui-interactive min-h-9 rounded-md border border-[var(--rule-strong)] bg-white px-3 text-[13px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-paper)]"
                        >
                          На правку
                        </button>
                      </>
                    )}
                    {stage.status === 'upcoming' && (
                      <span className="inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--surface-stone)] px-3 text-[13px] font-medium text-[var(--ink-muted)]">
                        <Clock className="h-3.5 w-3.5" />
                        Ожидает старта
                      </span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {tab === 'ffe' && (
          <div className="rounded-xl border border-[var(--rule-hair)] bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-[18px] font-semibold text-[var(--ink-primary)]">
                  Открытая ведомость комплектации FF&amp;E
                </h2>
                <p className="text-[13px] text-[var(--ink-secondary)]">
                  Никакой привязки к одному магазину: прямые цены поставщиков и альтернативные
                  аналоги.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFfe((prev) => !prev)}
                className="ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md bg-[var(--accent-blueprint)] px-3.5 text-[13px] font-medium text-white"
              >
                <Plus className="h-4 w-4" />
                Добавить позицию
              </button>
            </div>

            {showAddFfe && (
              <form
                onSubmit={handleAddFfe}
                className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-4 sm:grid-cols-6"
              >
                <input
                  type="text"
                  required
                  placeholder="Наименование позиции"
                  value={newFfe.title}
                  onChange={(e) => setNewFfe((p) => ({ ...p, title: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--rule-hair)] bg-white px-3 text-[13px] sm:col-span-3"
                />
                <select
                  value={newFfe.category}
                  onChange={(e) =>
                    setNewFfe((p) => ({
                      ...p,
                      category: e.target.value as FfeSpecItem['category'],
                    }))
                  }
                  className="h-10 rounded-md border border-[var(--rule-hair)] bg-white px-3 text-[13px]"
                >
                  <option value="Мебель">Мебель</option>
                  <option value="Свет">Свет</option>
                  <option value="Отделка">Отделка</option>
                  <option value="Сантехника">Сантехника</option>
                  <option value="Инженерия">Инженерия</option>
                </select>
                <input
                  type="number"
                  min={1}
                  placeholder="Кол-во"
                  value={newFfe.qty}
                  onChange={(e) => setNewFfe((p) => ({ ...p, qty: Number(e.target.value) }))}
                  className="tabular-nums h-10 rounded-md border border-[var(--rule-hair)] bg-white px-3 text-[13px]"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Цена ₽"
                  value={newFfe.unitPrice}
                  onChange={(e) => setNewFfe((p) => ({ ...p, unitPrice: Number(e.target.value) }))}
                  className="tabular-nums h-10 rounded-md border border-[var(--rule-hair)] bg-white px-3 text-[13px]"
                />
                <input
                  type="text"
                  placeholder="Зона"
                  value={newFfe.room}
                  onChange={(e) => setNewFfe((p) => ({ ...p, room: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--rule-hair)] bg-white px-3 text-[13px] sm:col-span-2"
                />
                <input
                  type="text"
                  placeholder="Производитель / аналог"
                  value={newFfe.brand}
                  onChange={(e) => setNewFfe((p) => ({ ...p, brand: e.target.value }))}
                  className="h-10 rounded-md border border-[var(--rule-hair)] bg-white px-3 text-[13px] sm:col-span-2"
                />
                <div className="flex justify-end gap-2 sm:col-span-2">
                  <button
                    type="button"
                    onClick={() => setShowAddFfe(false)}
                    className="ui-interactive h-10 rounded-md border border-[var(--rule-strong)] bg-white px-3 text-[13px]"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="ui-interactive h-10 rounded-md bg-[var(--accent-blueprint)] px-4 text-[13px] font-medium text-white"
                  >
                    Сохранить
                  </button>
                </div>
              </form>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {['Все', 'Отделка', 'Свет', 'Мебель', 'Сантехника', 'Инженерия'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setFfeFilter(cat)}
                    className={`ui-interactive min-h-8 rounded-md px-3 text-[12px] font-medium ${
                      ffeFilter === cat
                        ? 'bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]'
                        : 'bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:bg-[var(--surface-stone)]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <div className="tabular-nums text-[13px] text-[var(--ink-secondary)]">
                Одобрено: <strong className="text-[var(--accent-norm)]">{formatRub(ffeApproved)}</strong>{' '}
                из <strong>{formatRub(ffeTotal)}</strong>
              </div>
            </div>

            <div className="mt-4 overflow-x-auto rounded-lg border border-[var(--rule-hair)]">
              <table className="w-full min-w-[780px] text-left text-[13px]">
                <thead className="bg-[var(--surface-paper)] text-[12px] text-[var(--ink-muted)]">
                  <tr>
                    <th className="px-3 py-2.5 font-medium">Позиция / аналог</th>
                    <th className="px-3 py-2.5 font-medium">Зона</th>
                    <th className="px-3 py-2.5 text-right font-medium">Объём</th>
                    <th className="px-3 py-2.5 text-right font-medium">Сумма</th>
                    <th className="px-3 py-2.5 text-right font-medium">Согласование</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--rule-hair)]">
                  {filteredFfe.map((item) => (
                    <tr key={item.id} className="hover:bg-[var(--surface-paper)]/60">
                      <td className="px-3 py-3">
                        <div className="font-medium text-[var(--ink-primary)]">
                          <span className="font-mono-draft mr-2 text-[11px] text-[var(--ink-muted)]">
                            {item.code}
                          </span>
                          {item.title}
                        </div>
                        <div className="mt-0.5 text-[12px] text-[var(--ink-muted)]">
                          {item.brand} · {item.openMarketNote}
                        </div>
                      </td>
                      <td className="px-3 py-3 text-[var(--ink-secondary)]">
                        <div>{item.room}</div>
                        <div className="text-[11px] text-[var(--ink-muted)]">{item.category}</div>
                      </td>
                      <td className="tabular-nums px-3 py-3 text-right text-[var(--ink-secondary)]">
                        {formatNumber(item.qty)} {item.unit}
                      </td>
                      <td className="tabular-nums px-3 py-3 text-right font-semibold text-[var(--ink-primary)]">
                        {formatRub(item.qty * item.unitPrice)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end gap-1">
                          <button
                            type="button"
                            onClick={() => updateFfeStatus(item.id, 'approved')}
                            className={`ui-interactive min-h-8 rounded-md px-2.5 text-[12px] font-medium ${
                              item.status === 'approved'
                                ? 'bg-[var(--accent-norm)] text-white'
                                : 'bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:bg-[var(--accent-norm-soft)]'
                            }`}
                          >
                            Одобрено
                          </button>
                          <button
                            type="button"
                            onClick={() => updateFfeStatus(item.id, 'replace')}
                            className={`ui-interactive min-h-8 rounded-md px-2.5 text-[12px] font-medium ${
                              item.status === 'replace'
                                ? 'bg-[var(--accent-flag)] text-white'
                                : 'bg-[var(--surface-paper)] text-[var(--ink-secondary)] hover:bg-[var(--accent-flag-soft)]'
                            }`}
                          >
                            Замена
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'chat' && (
          <div className="overflow-hidden rounded-xl border border-[var(--rule-hair)] bg-white">
            <div className="border-b border-[var(--rule-hair)] bg-[var(--surface-paper)] px-5 py-3 text-[13px] font-medium text-[var(--ink-secondary)]">
              <span className="inline-flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[var(--accent-blueprint)]" />
                Проектный канал: {project.architectName} (Архитектор)
              </span>
            </div>
            <div className="max-h-[420px] space-y-3 overflow-y-auto p-5">
              {project.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`max-w-[75ch] rounded-lg border p-3.5 ${
                    msg.role === 'Заказчик'
                      ? 'ml-auto border-[var(--accent-blueprint)]/30 bg-[var(--accent-blueprint-soft)]'
                      : 'border-[var(--rule-hair)] bg-[var(--surface-paper)]'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <span className="font-semibold text-[var(--ink-primary)]">
                      {msg.author}{' '}
                      <span className="font-normal text-[var(--ink-muted)]">({msg.role})</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {msg.sheetRef && (
                        <span className="font-mono-draft rounded bg-white px-1.5 py-0.5 text-[11px] font-semibold text-[var(--accent-blueprint)]">
                          Лист {msg.sheetRef}
                        </span>
                      )}
                      <span className="text-[var(--ink-muted)]">{msg.time}</span>
                    </div>
                  </div>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-[var(--ink-secondary)]">
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>
            <form
              onSubmit={handleSendMessage}
              className="flex gap-2 border-t border-[var(--rule-hair)] p-4"
            >
              <input
                type="text"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Написать архитектору по проекту..."
                className="h-11 flex-1 rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3.5 text-[14px] text-[var(--ink-primary)] focus:border-[var(--accent-blueprint)] focus:bg-white"
              />
              <button
                type="submit"
                className="ui-interactive inline-flex min-h-11 items-center gap-1.5 rounded-md bg-[var(--accent-blueprint)] px-4 text-[14px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
              >
                <Send className="h-4 w-4" />
                Отправить
              </button>
            </form>
          </div>
        )}
      </div>
    </section>
  )
}
