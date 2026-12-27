import {
  CheckCircle2,
  Droplets,
  Layers,
  MapPinPlus,
  MousePointer2,
  Printer,
  RotateCcw,
  Sofa,
  Trash2,
  TriangleAlert,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { FLOOR_PLAN_TEMPLATES } from '../data/floorplans'
import type { FloorPlanPin, FloorPlanRoom, ObjectCategoryId } from '../types'
import { formatNumber, formatRub } from '../utils/format'

interface FloorPlanStudioProps {
  initialCategoryId?: ObjectCategoryId
  onOrderFromPlan: (categoryId: ObjectCategoryId) => void
}

type InspectorTab = 'room' | 'pins' | 'schedule'
type ToolMode = 'select' | 'pin'

export function FloorPlanStudio({ initialCategoryId, onOrderFromPlan }: FloorPlanStudioProps) {
  const defaultTemplateId = useMemo(() => {
    if (!initialCategoryId) return FLOOR_PLAN_TEMPLATES[0].id
    const match = FLOOR_PLAN_TEMPLATES.find((t) => t.category === initialCategoryId)
    return match?.id ?? FLOOR_PLAN_TEMPLATES[0].id
  }, [initialCategoryId])

  const [templateId, setTemplateId] = useState<string>(defaultTemplateId)
  const template =
    FLOOR_PLAN_TEMPLATES.find((t) => t.id === templateId) ?? FLOOR_PLAN_TEMPLATES[0]

  useEffect(() => {
    setTemplateId(defaultTemplateId)
  }, [defaultTemplateId])

  const [selectedRoomId, setSelectedRoomId] = useState<string>(template.rooms[0].id)
  const [toolMode, setToolMode] = useState<ToolMode>('select')
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('room')
  const [zoom, setZoom] = useState<number>(1)

  const [layers, setLayers] = useState({
    walls: true,
    furniture: true,
    electrical: true,
    plumbing: true,
    dimensions: true,
  })

  const [pinsByTemplate, setPinsByTemplate] = useState<Record<string, FloorPlanPin[]>>(() => {
    const map: Record<string, FloorPlanPin[]> = {}
    for (const tpl of FLOOR_PLAN_TEMPLATES) {
      map[tpl.id] = tpl.initialPins
    }
    return map
  })

  const [draftPinPos, setDraftPinPos] = useState<{ x: number; y: number; roomId?: string } | null>(
    null
  )
  const [draftPinText, setDraftPinText] = useState('')
  const svgRef = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    setSelectedRoomId(template.rooms[0].id)
    setDraftPinPos(null)
    setDraftPinText('')
  }, [template.id, template.rooms])

  const activePins = pinsByTemplate[template.id] ?? []
  const selectedRoom: FloorPlanRoom =
    template.rooms.find((r) => r.id === selectedRoomId) ?? template.rooms[0]

  const totalBudget = template.rooms.reduce((sum, r) => sum + r.budgetEstimate, 0)
  const totalSockets = template.rooms.reduce((sum, r) => sum + r.powerSockets, 0)
  const totalLights = template.rooms.reduce((sum, r) => sum + r.lightFixtures, 0)

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (toolMode !== 'pin' || !svgRef.current) return
    const rect = svgRef.current.getBoundingClientRect()
    const x = Math.round(((e.clientX - rect.left) / rect.width) * template.canvasWidth)
    const y = Math.round(((e.clientY - rect.top) / rect.height) * template.canvasHeight)
    const containingRoom = template.rooms.find(
      (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h
    )
    setDraftPinPos({ x, y, roomId: containingRoom?.id })
    setInspectorTab('pins')
  }

  const handleAddPin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!draftPinPos || !draftPinText.trim()) return
    const newPin: FloorPlanPin = {
      id: `pin-${Date.now()}`,
      x: draftPinPos.x,
      y: draftPinPos.y,
      author: 'Заказчик',
      role: 'Заказчик',
      text: draftPinText.trim(),
      status: 'open',
      createdAt: 'Только что',
      roomId: draftPinPos.roomId,
    }
    setPinsByTemplate((prev) => ({
      ...prev,
      [template.id]: [newPin, ...(prev[template.id] ?? [])],
    }))
    setDraftPinPos(null)
    setDraftPinText('')
    setToolMode('select')
  }

  const cyclePinStatus = (pinId: string) => {
    setPinsByTemplate((prev) => ({
      ...prev,
      [template.id]: (prev[template.id] ?? []).map((p) => {
        if (p.id !== pinId) return p
        const next =
          p.status === 'open' ? 'in_progress' : p.status === 'in_progress' ? 'resolved' : 'open'
        return { ...p, status: next }
      }),
    }))
  }

  const deletePin = (pinId: string) => {
    setPinsByTemplate((prev) => ({
      ...prev,
      [template.id]: (prev[template.id] ?? []).filter((p) => p.id !== pinId),
    }))
  }

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const pinStatusLabel = (status: FloorPlanPin['status']) => {
    if (status === 'open') return { text: 'Открыто', cls: 'bg-[var(--accent-flag-soft)] text-[var(--accent-flag)]' }
    if (status === 'in_progress') return { text: 'В работе', cls: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]' }
    return { text: 'Закрыто', cls: 'bg-[var(--accent-norm-soft)] text-[var(--accent-norm)]' }
  }

  return (
    <section className="mx-auto max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--rule-hair)] pb-5 lg:flex-row lg:items-end">
        <div>
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.025em] text-[var(--ink-primary)] sm:text-[32px]">
            Интерактивная план-студия
          </h1>
          <p className="mt-1.5 max-w-[66ch] text-[14px] leading-relaxed text-[var(--ink-secondary)]">
            Совместный веб-лист для заказчика и архитектора: переключайте инженерные слои
            (ЭОМ, ВК/ОВ, мебель), проверяйте экспликацию и ставьте правки прямо на чертёж.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FLOOR_PLAN_TEMPLATES.map((tpl) => {
            const active = tpl.id === template.id
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplateId(tpl.id)}
                className={`ui-interactive min-h-9 rounded-md border px-3 text-[13px] font-medium ${
                  active
                    ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint)] text-white'
                    : 'border-[var(--rule-hair)] bg-white text-[var(--ink-secondary)] hover:border-[var(--rule-strong)] hover:text-[var(--ink-primary)]'
                }`}
              >
                {tpl.title.split(' (')[0]}
              </button>
            )
          })}
        </div>
      </div>

      {/* Toolbar */}
      <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--rule-hair)] bg-white px-3.5 py-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setToolMode('select')
              setDraftPinPos(null)
            }}
            className={`ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium ${
              toolMode === 'select'
                ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]'
                : 'border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[var(--ink-secondary)]'
            }`}
          >
            <MousePointer2 className="h-4 w-4" />
            Выбор зоны
          </button>
          <button
            type="button"
            onClick={() => setToolMode('pin')}
            className={`ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md border px-3 text-[13px] font-medium ${
              toolMode === 'pin'
                ? 'border-[var(--accent-flag)] bg-[var(--accent-flag-soft)] text-[var(--accent-flag)]'
                : 'border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[var(--ink-secondary)]'
            }`}
          >
            <MapPinPlus className="h-4 w-4" />
            Поставить правку
          </button>

          <span className="mx-1 hidden h-6 w-px bg-[var(--rule-hair)] sm:inline-block" />

          <button
            type="button"
            onClick={() => toggleLayer('furniture')}
            className={`ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium ${
              layers.furniture
                ? 'border-[var(--rule-strong)] bg-white text-[var(--ink-primary)]'
                : 'border-transparent bg-[var(--surface-paper)] text-[var(--ink-muted)]'
            }`}
          >
            <Sofa className="h-3.5 w-3.5" />
            Мебель
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('electrical')}
            className={`ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium ${
              layers.electrical
                ? 'border-[var(--rule-strong)] bg-white text-[#9A630E]'
                : 'border-transparent bg-[var(--surface-paper)] text-[var(--ink-muted)]'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            ЭОМ
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('plumbing')}
            className={`ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium ${
              layers.plumbing
                ? 'border-[var(--rule-strong)] bg-white text-[#1B6B53]'
                : 'border-transparent bg-[var(--surface-paper)] text-[var(--ink-muted)]'
            }`}
          >
            <Droplets className="h-3.5 w-3.5" />
            ВК / ОВ
          </button>
          <button
            type="button"
            onClick={() => toggleLayer('dimensions')}
            className={`ui-interactive inline-flex min-h-9 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium ${
              layers.dimensions
                ? 'border-[var(--rule-strong)] bg-white text-[var(--ink-primary)]'
                : 'border-transparent bg-[var(--surface-paper)] text-[var(--ink-muted)]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Размеры
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, Number((z - 0.15).toFixed(2))))}
            aria-label="Уменьшить масштаб"
            className="ui-interactive inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[var(--ink-primary)] hover:bg-white"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="tabular-nums w-12 text-center text-[12px] font-medium text-[var(--ink-secondary)]">
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(1.45, Number((z + 0.15).toFixed(2))))}
            aria-label="Увеличить масштаб"
            className="ui-interactive inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[var(--ink-primary)] hover:bg-white"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            aria-label="Сбросить масштаб"
            className="ui-interactive inline-flex h-9 w-9 items-center justify-center rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] text-[var(--ink-primary)] hover:bg-white"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="ui-interactive ml-1 inline-flex min-h-9 items-center gap-1.5 rounded-md border border-[var(--rule-strong)] bg-white px-3 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-paper)]"
          >
            <Printer className="h-3.5 w-3.5" />
            Печать
          </button>
        </div>
      </div>

      {/* Main drafting workbench */}
      <div className="mt-4 grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Drafting sheet */}
        <div className="xl:col-span-8">
          <div className="overflow-auto rounded-sm border border-[var(--rule-strong)] bg-white">
            {toolMode === 'pin' && (
              <div className="border-b border-[var(--accent-flag)]/30 bg-[var(--accent-flag-soft)] px-4 py-2 text-[13px] font-medium text-[var(--accent-flag)]">
                Режим правок: кликните в любую точку чертежа, чтобы закрепить замечание для
                архитектора.
              </div>
            )}

            <div className="drafting-canvas-grid flex min-h-[460px] items-center justify-center p-4 sm:p-6">
              <div
                className="transition-transform duration-200"
                style={{
                  transform: `scale(${zoom})`,
                  transformOrigin: 'center center',
                  width: '100%',
                  maxWidth: `${template.canvasWidth}px`,
                }}
              >
                <svg
                  ref={svgRef}
                  viewBox={`0 0 ${template.canvasWidth} ${template.canvasHeight}`}
                  onClick={handleSvgClick}
                  className={`block h-auto w-full select-none rounded-[2px] bg-white shadow-[0_1px_0_rgba(24,28,34,0.06)] ${
                    toolMode === 'pin' ? 'cursor-crosshair' : 'cursor-default'
                  }`}
                  role="img"
                  aria-label={`Интерактивный план: ${template.title}`}
                >
                  {/* 1. Room fills and selection highlight */}
                  {template.rooms.map((room) => {
                    const isSelected = room.id === selectedRoomId
                    return (
                      <g
                        key={room.id}
                        onClick={(e) => {
                          if (toolMode === 'pin') return
                          e.stopPropagation()
                          setSelectedRoomId(room.id)
                          setInspectorTab('room')
                        }}
                        style={{ cursor: toolMode === 'pin' ? 'crosshair' : 'pointer' }}
                      >
                        <rect
                          x={room.x}
                          y={room.y}
                          width={room.w}
                          height={room.h}
                          fill={isSelected ? '#E3EEF7' : room.fill}
                          stroke={isSelected ? '#1B4D7A' : '#8E99A8'}
                          strokeWidth={isSelected ? 2.5 : 1.2}
                        />
                      </g>
                    )
                  })}

                  {/* 2. Furniture layer (below labels & engineering symbols) */}
                  {layers.furniture &&
                    template.rooms.map((room) => (
                      <g key={`furn-${room.id}`} style={{ pointerEvents: 'none' }}>
                        {room.furniture.map((f) =>
                          f.kind === 'round' ? (
                            <g key={f.id}>
                              <circle
                                cx={f.x + f.w / 2}
                                cy={f.y + f.h / 2}
                                r={f.w / 2}
                                fill="rgba(255,255,255,0.92)"
                                stroke="#647386"
                                strokeWidth="1.1"
                              />
                              {f.label && (
                                <text
                                  x={f.x + f.w / 2}
                                  y={f.y + f.h / 2 + 3}
                                  textAnchor="middle"
                                  fontSize="8.5"
                                  fill="#4D5A6B"
                                  fontFamily="IBM Plex Sans, sans-serif"
                                >
                                  {f.label}
                                </text>
                              )}
                            </g>
                          ) : (
                            <g key={f.id}>
                              <rect
                                x={f.x}
                                y={f.y}
                                width={f.w}
                                height={f.h}
                                rx="2"
                                fill="rgba(255,255,255,0.88)"
                                stroke="#647386"
                                strokeWidth="1.1"
                                strokeDasharray={f.kind === 'island' ? '4 2' : undefined}
                              />
                              {f.label && (
                                <text
                                  x={f.x + f.w / 2}
                                  y={f.y + f.h / 2 + 3}
                                  textAnchor="middle"
                                  fontSize="8.5"
                                  fill="#4D5A6B"
                                  fontFamily="IBM Plex Sans, sans-serif"
                                >
                                  {f.label}
                                </text>
                              )}
                            </g>
                          )
                        )}
                      </g>
                    ))}

                  {/* 3. Electrical layer */}
                  {layers.electrical &&
                    template.rooms.map((room) => (
                      <g key={`el-g-${room.id}`} style={{ pointerEvents: 'none' }}>
                        {room.electricalPoints.map((pt, idx) => (
                          <g key={`el-${room.id}-${idx}`}>
                            {pt.kind === 'panel' ? (
                              <rect
                                x={pt.x - 6}
                                y={pt.y - 6}
                                width="12"
                                height="12"
                                fill="#FFF8EB"
                                stroke="#B57214"
                                strokeWidth="1.5"
                              />
                            ) : pt.kind === 'light' ? (
                              <g>
                                <circle
                                  cx={pt.x}
                                  cy={pt.y}
                                  r="5.5"
                                  fill="#FFF3D6"
                                  stroke="#B57214"
                                  strokeWidth="1.2"
                                />
                                <line
                                  x1={pt.x - 3.5}
                                  y1={pt.y - 3.5}
                                  x2={pt.x + 3.5}
                                  y2={pt.y + 3.5}
                                  stroke="#B57214"
                                  strokeWidth="1"
                                />
                                <line
                                  x1={pt.x + 3.5}
                                  y1={pt.y - 3.5}
                                  x2={pt.x - 3.5}
                                  y2={pt.y + 3.5}
                                  stroke="#B57214"
                                  strokeWidth="1"
                                />
                              </g>
                            ) : (
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r="4.2"
                                fill={pt.kind === 'switch' ? '#B57214' : '#FFFFFF'}
                                stroke="#B57214"
                                strokeWidth="1.5"
                              />
                            )}
                          </g>
                        ))}
                      </g>
                    ))}

                  {/* 4. Plumbing / HVAC layer */}
                  {layers.plumbing &&
                    template.rooms.map((room) => (
                      <g key={`pl-g-${room.id}`} style={{ pointerEvents: 'none' }}>
                        {room.plumbingNodes.map((node, idx) => (
                          <circle
                            key={`pl-${room.id}-${idx}`}
                            cx={node.x}
                            cy={node.y}
                            r="4.8"
                            fill={
                              node.kind === 'hot'
                                ? '#D9644A'
                                : node.kind === 'drain'
                                  ? '#495057'
                                  : node.kind === 'hvac'
                                    ? '#1B6B53'
                                    : '#1B70A8'
                            }
                            stroke="#FFFFFF"
                            strokeWidth="1.3"
                          />
                        ))}
                      </g>
                    ))}

                  {/* 5. Outer walls */}
                  {layers.walls &&
                    template.outerWalls.map((w, idx) => (
                      <line
                        key={`w-${idx}`}
                        x1={w.x1}
                        y1={w.y1}
                        x2={w.x2}
                        y2={w.y2}
                        stroke="#1E2530"
                        strokeWidth={w.thickness}
                        strokeLinecap="square"
                      />
                    ))}

                  {/* 6. Windows */}
                  {template.windows.map((win, idx) =>
                    win.orientation === 'h' ? (
                      <g key={`win-${idx}`}>
                        <line
                          x1={win.x}
                          y1={win.y}
                          x2={win.x + win.len}
                          y2={win.y}
                          stroke="#9CC2E0"
                          strokeWidth="12"
                        />
                        <line
                          x1={win.x}
                          y1={win.y}
                          x2={win.x + win.len}
                          y2={win.y}
                          stroke="#1B4D7A"
                          strokeWidth="1.5"
                        />
                      </g>
                    ) : (
                      <g key={`win-${idx}`}>
                        <line
                          x1={win.x}
                          y1={win.y}
                          x2={win.x}
                          y2={win.y + win.len}
                          stroke="#9CC2E0"
                          strokeWidth="12"
                        />
                        <line
                          x1={win.x}
                          y1={win.y}
                          x2={win.x}
                          y2={win.y + win.len}
                          stroke="#1B4D7A"
                          strokeWidth="1.5"
                        />
                      </g>
                    )
                  )}

                  {/* 7. Doors — always swing INWARD from perimeter walls */}
                  {template.doors.map((d, idx) => {
                    const swing = d.w * 0.72
                    if (d.orientation === 'h') {
                      const swingDown = d.y < 140
                      const leafY = swingDown ? d.y + swing : d.y - swing
                      const sweepFlag = swingDown ? 0 : 1
                      return (
                        <g key={`door-${idx}`}>
                          <line
                            x1={d.x}
                            y1={d.y}
                            x2={d.x + d.w}
                            y2={d.y}
                            stroke="#FFFFFF"
                            strokeWidth="16"
                          />
                          <line
                            x1={d.x}
                            y1={d.y}
                            x2={d.x}
                            y2={leafY}
                            stroke="#1B4D7A"
                            strokeWidth="1.6"
                          />
                          <path
                            d={`M ${d.x} ${leafY} A ${swing} ${swing} 0 0 ${sweepFlag} ${
                              d.x + swing
                            } ${d.y}`}
                            fill="none"
                            stroke="#1B4D7A"
                            strokeWidth="1.1"
                            strokeDasharray="3 2"
                          />
                        </g>
                      )
                    }
                    const swingLeft = d.x > 680
                    const leafX = swingLeft ? d.x - swing : d.x + swing
                    const sweepFlag = swingLeft ? 0 : 1
                    return (
                      <g key={`door-${idx}`}>
                        <line
                          x1={d.x}
                          y1={d.y}
                          x2={d.x}
                          y2={d.y + d.w}
                          stroke="#FFFFFF"
                          strokeWidth="16"
                        />
                        <line
                          x1={d.x}
                          y1={d.y}
                          x2={leafX}
                          y2={d.y}
                          stroke="#1B4D7A"
                          strokeWidth="1.6"
                        />
                        <path
                          d={`M ${leafX} ${d.y} A ${swing} ${swing} 0 0 ${sweepFlag} ${d.x} ${
                            d.y + swing
                          }`}
                          fill="none"
                          stroke="#1B4D7A"
                          strokeWidth="1.1"
                          strokeDasharray="3 2"
                        />
                      </g>
                    )
                  })}

                  {/* 8. Crisp room label badges rendered ABOVE furniture so never occluded */}
                  {template.rooms.map((room) => {
                    const isSelected = room.id === selectedRoomId
                    const maxChars = room.w < 170 ? 14 : room.w < 230 ? 20 : 28
                    const displayTitle =
                      room.name.length > maxChars
                        ? `${room.name.slice(0, maxChars - 1).trim()}…`
                        : room.name
                    const badgeLabel = `${room.code} · ${displayTitle}`
                    const badgeW = Math.min(room.w - 14, Math.max(96, badgeLabel.length * 6.2 + 16))
                    const badgeX = room.x + 7
                    const badgeY = room.y + 7
                    return (
                      <g
                        key={`lbl-${room.id}`}
                        onClick={(e) => {
                          if (toolMode === 'pin') return
                          e.stopPropagation()
                          setSelectedRoomId(room.id)
                          setInspectorTab('room')
                        }}
                        style={{ cursor: toolMode === 'pin' ? 'crosshair' : 'pointer' }}
                      >
                        <rect
                          x={badgeX}
                          y={badgeY}
                          width={badgeW}
                          height={32}
                          rx="4"
                          fill={isSelected ? 'rgba(235,242,247,0.96)' : 'rgba(255,255,255,0.94)'}
                          stroke={isSelected ? '#1B4D7A' : '#CBD4DF'}
                          strokeWidth="1"
                        />
                        <text
                          x={badgeX + 8}
                          y={badgeY + 14}
                          fontSize="10.2"
                          fontWeight="600"
                          fill={isSelected ? '#143B5E' : '#181C22'}
                          fontFamily="IBM Plex Sans, sans-serif"
                        >
                          {badgeLabel}
                        </text>
                        <text
                          x={badgeX + 8}
                          y={badgeY + 26}
                          fontSize="9.5"
                          fontWeight="500"
                          fill="#526072"
                          fontFamily="IBM Plex Mono, monospace"
                        >
                          {room.areaM2.toFixed(1)} м² · H {room.ceilingHeightM.toFixed(2)} м
                        </text>
                      </g>
                    )
                  })}

                  {/* 9. Outer architectural dimensions dynamically matched to perimeter walls */}
                  {layers.dimensions && (() => {
                    const minX = Math.min(...template.outerWalls.map((w) => Math.min(w.x1, w.x2)))
                    const maxX = Math.max(...template.outerWalls.map((w) => Math.max(w.x1, w.x2)))
                    const minY = Math.min(...template.outerWalls.map((w) => Math.min(w.y1, w.y2)))
                    const maxY = Math.max(...template.outerWalls.map((w) => Math.max(w.y1, w.y2)))
                    const dimTop = Math.max(20, minY - 26)
                    const dimLeft = Math.max(18, minX - 28)
                    const midX = (minX + maxX) / 2
                    const midY = (minY + maxY) / 2
                    const widthLabel =
                      template.category === 'house'
                        ? '17 400 мм'
                        : template.category === 'office'
                          ? '24 200 мм'
                          : '12 600 мм'
                    const heightLabel =
                      template.category === 'house'
                        ? '12 200 мм'
                        : template.category === 'office'
                          ? '13 400 мм'
                          : '7 900 мм'
                    return (
                      <g fill="#4E5B6B" fontSize="11" fontFamily="IBM Plex Mono, monospace">
                        <line x1={minX} y1={dimTop} x2={maxX} y2={dimTop} stroke="#8B96A5" strokeWidth="1" />
                        <line x1={minX} y1={dimTop - 5} x2={minX} y2={dimTop + 5} stroke="#1B4D7A" strokeWidth="1.2" />
                        <line x1={maxX} y1={dimTop - 5} x2={maxX} y2={dimTop + 5} stroke="#1B4D7A" strokeWidth="1.2" />
                        <rect x={midX - 42} y={dimTop - 10} width="84" height="16" fill="#FFFFFF" />
                        <text x={midX} y={dimTop + 3} textAnchor="middle">
                          {widthLabel}
                        </text>

                        <line x1={dimLeft} y1={minY} x2={dimLeft} y2={maxY} stroke="#8B96A5" strokeWidth="1" />
                        <line x1={dimLeft - 5} y1={minY} x2={dimLeft + 5} y2={minY} stroke="#1B4D7A" strokeWidth="1.2" />
                        <line x1={dimLeft - 5} y1={maxY} x2={dimLeft + 5} y2={maxY} stroke="#1B4D7A" strokeWidth="1.2" />
                        <text
                          x={dimLeft - 8}
                          y={midY}
                          textAnchor="middle"
                          transform={`rotate(-90 ${dimLeft - 8} ${midY})`}
                        >
                          {heightLabel}
                        </text>
                      </g>
                    )
                  })()}

                  {/* Draft pin */}
                  {draftPinPos && (
                    <circle
                      cx={draftPinPos.x}
                      cy={draftPinPos.y}
                      r="10"
                      fill="#A83A28"
                      stroke="#FFFFFF"
                      strokeWidth="2.5"
                    />
                  )}

                  {/* Interactive redline pins */}
                  {activePins.map((pin, idx) => (
                    <g
                      key={pin.id}
                      onClick={(e) => {
                        e.stopPropagation()
                        setInspectorTab('pins')
                        if (pin.roomId) setSelectedRoomId(pin.roomId)
                      }}
                      style={{ cursor: 'pointer' }}
                    >
                      <circle
                        cx={pin.x}
                        cy={pin.y}
                        r="11"
                        fill={
                          pin.status === 'resolved'
                            ? '#1B6B53'
                            : pin.status === 'in_progress'
                              ? '#8E5B12'
                              : '#A83A28'
                        }
                        stroke="#FFFFFF"
                        strokeWidth="2"
                      />
                      <text
                        x={pin.x}
                        y={pin.y + 4}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight="700"
                        fill="#FFFFFF"
                        fontFamily="IBM Plex Sans, sans-serif"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  ))}
                </svg>
              </div>
            </div>

            {/* GOST sheet title block / stamp */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule-strong)] bg-white px-4 py-2.5 text-[12px]">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                <span className="font-mono-draft font-semibold text-[var(--accent-blueprint)]">
                  СВОД · АР-01
                </span>
                <span className="font-medium text-[var(--ink-primary)]">{template.title}</span>
                <span className="text-[var(--ink-muted)]">{template.addressHint}</span>
              </div>
              <div className="font-mono-draft flex items-center gap-4 text-[var(--ink-secondary)]">
                <span>{template.scale}</span>
                <span>S = {template.totalAreaM2.toFixed(1)} м²</span>
              </div>
            </div>
          </div>

          {/* Engineering legend */}
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-lg border border-[var(--rule-hair)] bg-white px-4 py-2.5 text-[12px] text-[var(--ink-secondary)]">
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[#B57214] bg-[#FFF3D6]" />
              Свет / розетка / щит (ЭОМ)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1B70A8]" />
              ХВС
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#D9644A]" />
              ГВС
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#495057]" />
              Канализация
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1B6B53]" />
              Вентиляция (ОВ)
            </span>
          </div>
        </div>

        {/* Right inspector panel */}
        <aside className="flex flex-col rounded-xl border border-[var(--rule-hair)] bg-white xl:col-span-4">
          <div className="grid grid-cols-3 border-b border-[var(--rule-hair)] p-1.5">
            {[
              { id: 'room' as const, label: 'Зона' },
              { id: 'pins' as const, label: `Правки (${activePins.length})` },
              { id: 'schedule' as const, label: 'ГОСТ / ТЭО' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setInspectorTab(tab.id)}
                className={`ui-interactive min-h-9 rounded-md text-[13px] font-medium ${
                  inspectorTab === tab.id
                    ? 'bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-paper)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex-1 p-4">
            {inspectorTab === 'room' && (
              <div className="space-y-4">
                <div>
                  <div className="text-[12px] font-medium text-[var(--ink-muted)]">
                    Помещение {selectedRoom.code}
                  </div>
                  <h2 className="font-display text-[20px] font-semibold text-[var(--ink-primary)]">
                    {selectedRoom.name}
                  </h2>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-3">
                    <div className="text-[11px] text-[var(--ink-muted)]">Площадь</div>
                    <div className="tabular-nums font-display text-[18px] font-semibold text-[var(--ink-primary)]">
                      {selectedRoom.areaM2.toFixed(1)} м²
                    </div>
                  </div>
                  <div className="rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-3">
                    <div className="text-[11px] text-[var(--ink-muted)]">Высота потолка</div>
                    <div className="tabular-nums font-display text-[18px] font-semibold text-[var(--ink-primary)]">
                      {selectedRoom.ceilingHeightM.toFixed(2)} м
                    </div>
                  </div>
                </div>

                <div
                  className={`flex items-start gap-2 rounded-lg p-3 text-[13px] ${
                    selectedRoom.normStatus === 'ok'
                      ? 'bg-[var(--accent-norm-soft)] text-[var(--accent-norm)]'
                      : 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]'
                  }`}
                >
                  {selectedRoom.normStatus === 'ok' ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span className="leading-snug">{selectedRoom.normCheck}</span>
                </div>

                <div className="space-y-2 border-t border-[var(--rule-hair)] pt-3 text-[13px]">
                  <div>
                    <span className="text-[var(--ink-muted)]">Отделка: </span>
                    <span className="text-[var(--ink-primary)]">{selectedRoom.finish}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--ink-muted)]">Ориентир реализации:</span>
                    <span className="tabular-nums font-semibold text-[var(--ink-primary)]">
                      {formatRub(selectedRoom.budgetEstimate)}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="rounded-md bg-[var(--surface-paper)] p-2">
                    <div className="tabular-nums text-[15px] font-semibold text-[var(--ink-primary)]">
                      {selectedRoom.powerSockets}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">Розеток</div>
                  </div>
                  <div className="rounded-md bg-[var(--surface-paper)] p-2">
                    <div className="tabular-nums text-[15px] font-semibold text-[var(--ink-primary)]">
                      {selectedRoom.lightFixtures}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">Света</div>
                  </div>
                  <div className="rounded-md bg-[var(--surface-paper)] p-2">
                    <div className="tabular-nums text-[15px] font-semibold text-[var(--ink-primary)]">
                      {selectedRoom.plumbingPoints}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">Точек ВК</div>
                  </div>
                </div>

                <div className="border-t border-[var(--rule-hair)] pt-3">
                  <div className="mb-2 text-[12px] font-semibold text-[var(--ink-muted)]">
                    Быстрый переход по зонам
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {template.rooms.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => setSelectedRoomId(r.id)}
                        className={`ui-interactive min-h-8 rounded-md border px-2.5 text-[12px] ${
                          r.id === selectedRoomId
                            ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint-soft)] font-medium text-[var(--accent-blueprint)]'
                            : 'border-[var(--rule-hair)] bg-white text-[var(--ink-secondary)] hover:bg-[var(--surface-paper)]'
                        }`}
                      >
                        {r.code} {r.name.split(' ')[0]}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {inspectorTab === 'pins' && (
              <div className="space-y-4">
                {draftPinPos ? (
                  <form
                    onSubmit={handleAddPin}
                    className="rounded-lg border border-[var(--accent-flag)]/40 bg-[var(--accent-flag-soft)] p-3"
                  >
                    <div className="text-[12px] font-semibold text-[var(--accent-flag)]">
                      Новая правка на чертеже ({draftPinPos.x}, {draftPinPos.y})
                    </div>
                    <textarea
                      rows={3}
                      autoFocus
                      value={draftPinText}
                      onChange={(e) => setDraftPinText(e.target.value)}
                      placeholder="Опишите, что изменить в планировке, узле или инженерии..."
                      className="mt-2 w-full rounded-md border border-[var(--rule-strong)] bg-white px-2.5 py-2 text-[13px] text-[var(--ink-primary)]"
                    />
                    <div className="mt-2 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setDraftPinPos(null)
                          setDraftPinText('')
                        }}
                        className="ui-interactive min-h-8 rounded-md bg-white px-3 text-[12px] font-medium text-[var(--ink-secondary)]"
                      >
                        Отмена
                      </button>
                      <button
                        type="submit"
                        className="ui-interactive min-h-8 rounded-md bg-[var(--accent-flag)] px-3 text-[12px] font-medium text-white"
                      >
                        Закрепить пин
                      </button>
                    </div>
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => setToolMode('pin')}
                    className="ui-interactive flex min-h-10 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-[var(--accent-flag)] bg-[var(--accent-flag-soft)] px-3 text-[13px] font-medium text-[var(--accent-flag)]"
                  >
                    <MapPinPlus className="h-4 w-4" />
                    Добавить замечание на чертёж
                  </button>
                )}

                <div className="space-y-2.5">
                  {activePins.map((pin, idx) => {
                    const badge = pinStatusLabel(pin.status)
                    return (
                      <div
                        key={pin.id}
                        className="rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-3"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="tabular-nums flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ink-primary)] text-[11px] font-semibold text-white">
                              {idx + 1}
                            </span>
                            <span className="text-[12px] font-semibold text-[var(--ink-primary)]">
                              {pin.author} ({pin.role})
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => deletePin(pin.id)}
                            aria-label="Удалить замечание"
                            className="ui-interactive rounded p-1 text-[var(--ink-muted)] hover:bg-white hover:text-[var(--accent-flag)]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <p className="mt-2 text-[13px] leading-snug text-[var(--ink-secondary)]">
                          {pin.text}
                        </p>
                        <div className="mt-2.5 flex items-center justify-between gap-2">
                          <span className="text-[11px] text-[var(--ink-muted)]">{pin.createdAt}</span>
                          <button
                            type="button"
                            onClick={() => cyclePinStatus(pin.id)}
                            className={`ui-interactive min-h-7 rounded-md px-2 text-[11px] font-semibold ${badge.cls}`}
                          >
                            {badge.text}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {inspectorTab === 'schedule' && (
              <div className="space-y-4">
                <div>
                  <div className="mb-2 text-[12px] font-semibold text-[var(--ink-muted)]">
                    Экспликация помещений
                  </div>
                  <div className="overflow-hidden rounded-lg border border-[var(--rule-hair)]">
                    <table className="w-full text-left text-[12px]">
                      <thead className="bg-[var(--surface-paper)] text-[var(--ink-muted)]">
                        <tr>
                          <th className="px-2.5 py-2 font-medium">Зона</th>
                          <th className="px-2.5 py-2 text-right font-medium">м²</th>
                          <th className="px-2.5 py-2 text-right font-medium">Бюджет</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--rule-hair)]">
                        {template.rooms.map((r) => (
                          <tr
                            key={r.id}
                            onClick={() => setSelectedRoomId(r.id)}
                            className="cursor-pointer hover:bg-[var(--surface-paper)]"
                          >
                            <td className="px-2.5 py-2 text-[var(--ink-primary)]">
                              {r.code} {r.name}
                            </td>
                            <td className="tabular-nums px-2.5 py-2 text-right text-[var(--ink-secondary)]">
                              {r.areaM2.toFixed(1)}
                            </td>
                            <td className="tabular-nums px-2.5 py-2 text-right font-medium text-[var(--ink-primary)]">
                              {formatNumber(Math.round(r.budgetEstimate / 1000))} т.₽
                            </td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot className="bg-[var(--surface-paper)] font-semibold">
                        <tr>
                          <td className="px-2.5 py-2 text-[var(--ink-primary)]">Итого</td>
                          <td className="tabular-nums px-2.5 py-2 text-right text-[var(--ink-primary)]">
                            {template.totalAreaM2.toFixed(1)}
                          </td>
                          <td className="tabular-nums px-2.5 py-2 text-right text-[var(--accent-blueprint)]">
                            {formatRub(totalBudget)}
                          </td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center">
                  <div className="rounded-md bg-[var(--surface-paper)] p-2">
                    <div className="tabular-nums text-[14px] font-semibold text-[var(--ink-primary)]">
                      {totalSockets}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">Розеток всего</div>
                  </div>
                  <div className="rounded-md bg-[var(--surface-paper)] p-2">
                    <div className="tabular-nums text-[14px] font-semibold text-[var(--ink-primary)]">
                      {totalLights}
                    </div>
                    <div className="text-[11px] text-[var(--ink-muted)]">Светильников</div>
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-[12px] font-semibold text-[var(--ink-muted)]">
                    Справочный чеклист проекта
                  </div>
                  <ul className="space-y-2">
                    {template.normChecklist.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-start gap-2 rounded-lg border border-[var(--rule-hair)] bg-[var(--surface-paper)] p-2.5 text-[12px]"
                      >
                        {item.status === 'ok' ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-norm)]" />
                        ) : (
                          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-amber)]" />
                        )}
                        <div>
                          <div className="font-mono-draft font-semibold text-[var(--ink-primary)]">
                            {item.code}
                          </div>
                          <div className="text-[var(--ink-secondary)]">{item.label}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>

          <div className="no-print border-t border-[var(--rule-hair)] p-4">
            <button
              type="button"
              onClick={() => onOrderFromPlan(template.category)}
              className="ui-interactive flex min-h-11 w-full items-center justify-center rounded-md bg-[var(--accent-blueprint)] px-4 text-[14px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
            >
              Передать план в расчёт проекта
            </button>
          </div>
        </aside>
      </div>
    </section>
  )
}
