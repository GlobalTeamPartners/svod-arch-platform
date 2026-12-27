import {
  CheckCircle2,
  Clock,
  Film,
  Link2,
  Trash2,
  UploadCloud,
  Video,
} from 'lucide-react'
import { useRef, useState } from 'react'
import type { RoomVideoAsset } from '../types'

interface VideoUploadPanelProps {
  videos: RoomVideoAsset[]
  onAddVideo: (video: RoomVideoAsset) => void
  onRemoveVideo: (id: string) => void
  onUpdateVideoStatus?: (id: string, status: RoomVideoAsset['status']) => void
  compact?: boolean
}

function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '—'
  const mins = Math.floor(seconds / 60)
  const secs = Math.round(seconds % 60)
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

function readVideoDuration(url: string): Promise<string> {
  return new Promise((resolve) => {
    const el = document.createElement('video')
    el.preload = 'metadata'
    el.onloadedmetadata = () => {
      resolve(formatDuration(el.duration))
    }
    el.onerror = () => resolve('—')
    el.src = url
  })
}

const STATUS_META: Record<
  RoomVideoAsset['status'],
  { label: string; cls: string }
> = {
  uploaded: {
    label: 'Загружено',
    cls: 'bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]',
  },
  processing: {
    label: 'В обработке',
    cls: 'bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]',
  },
  accepted: {
    label: 'Принято в работу',
    cls: 'bg-[var(--accent-norm-soft)] text-[var(--accent-norm)]',
  },
}

export function VideoUploadPanel({
  videos,
  onAddVideo,
  onRemoveVideo,
  onUpdateVideoStatus,
  compact = false,
}: VideoUploadPanelProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [dragging, setDragging] = useState(false)
  const [zoneLabel, setZoneLabel] = useState('Основное помещение')
  const [note, setNote] = useState('')
  const [externalUrl, setExternalUrl] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [showLinkForm, setShowLinkForm] = useState(false)

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setErrorMsg('')

    for (const file of Array.from(fileList)) {
      if (!file.type.startsWith('video/') && !/\.(mp4|mov|webm|mkv|avi|m4v)$/i.test(file.name)) {
        setErrorMsg('Поддерживаются видеофайлы: MP4, MOV, WebM, MKV или AVI.')
        continue
      }
      if (file.size > 2 * 1024 * 1024 * 1024) {
        setErrorMsg(`Файл «${file.name}» превышает лимит 2 ГБ.`)
        continue
      }

      const previewUrl = URL.createObjectURL(file)
      const durationLabel = await readVideoDuration(previewUrl)
      const now = new Date()

      const asset: RoomVideoAsset = {
        id: `vid-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        fileName: file.name,
        zoneLabel: zoneLabel.trim() || 'Помещение объекта',
        note: note.trim() || 'Обзор стен, окон, проёмов и инженерных выводов.',
        sizeMb: Number((file.size / (1024 * 1024)).toFixed(1)),
        durationLabel,
        uploadedAt: now.toLocaleDateString('ru-RU', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        status: 'uploaded',
        previewUrl,
      }
      onAddVideo(asset)
    }

    setNote('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleAddLink = () => {
    const clean = externalUrl.trim()
    if (!clean) return
    if (!/^https?:\/\//i.test(clean)) {
      setErrorMsg('Укажите корректную ссылку, начинающуюся с http:// или https://')
      return
    }
    setErrorMsg('')
    onAddVideo({
      id: `vid-link-${Date.now()}`,
      fileName: clean.replace(/^https?:\/\//i, '').slice(0, 48),
      zoneLabel: zoneLabel.trim() || 'Видеообзор по ссылке',
      note: note.trim() || 'Видео загружено заказчиком через облачную ссылку.',
      sizeMb: 0,
      durationLabel: 'Ссылка',
      uploadedAt: new Date().toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      status: 'uploaded',
      externalUrl: clean,
    })
    setExternalUrl('')
    setNote('')
    setShowLinkForm(false)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[12px] font-medium text-[var(--ink-secondary)]">
            Какое помещение снимали
          </label>
          <input
            type="text"
            value={zoneLabel}
            onChange={(e) => setZoneLabel(e.target.value)}
            placeholder="Например: Кухня-гостиная, санузел, фасад"
            className="h-10 w-full rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-blueprint)] focus:bg-white"
          />
        </div>
        <div>
          <label className="mb-1 block text-[12px] font-medium text-[var(--ink-secondary)]">
            Комментарий для архитектора
          </label>
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Стояки, высота потолка, пожелания..."
            className="h-10 w-full rounded-md border border-[var(--rule-hair)] bg-[var(--surface-paper)] px-3 text-[13px] text-[var(--ink-primary)] focus:border-[var(--accent-blueprint)] focus:bg-white"
          />
        </div>
      </div>

      {/* Dropzone */}
      <div
        onDragOver={(e) => {
          e.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragging(false)
          void handleFiles(e.dataTransfer.files)
        }}
        className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors duration-150 ${
          dragging
            ? 'border-[var(--accent-blueprint)] bg-[var(--accent-blueprint-soft)]'
            : 'border-[var(--rule-strong)] bg-[var(--surface-paper)]'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="video/*,.mp4,.mov,.webm,.mkv,.avi"
          multiple
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
        />
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-white text-[var(--accent-blueprint)] shadow-xs">
          <UploadCloud className="h-5 w-5" />
        </div>
        <div className="mt-3 text-[14px] font-semibold text-[var(--ink-primary)]">
          Перетащите видео помещения сюда или выберите файл с телефона / ПК
        </div>
        <p className="mt-1 text-[12px] text-[var(--ink-secondary)]">
          MP4, MOV, WebM до 2 ГБ. Медленно пройдите по периметру комнаты, покажите окна, двери,
          щиток и стояки.
        </p>
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="ui-interactive inline-flex min-h-10 items-center gap-1.5 rounded-md bg-[var(--accent-blueprint)] px-4 text-[13px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
          >
            <Video className="h-4 w-4" />
            Выбрать видео
          </button>
          <button
            type="button"
            onClick={() => setShowLinkForm((prev) => !prev)}
            className="ui-interactive inline-flex min-h-10 items-center gap-1.5 rounded-md border border-[var(--rule-strong)] bg-white px-4 text-[13px] font-medium text-[var(--ink-primary)] hover:bg-[var(--surface-stone)]"
          >
            <Link2 className="h-4 w-4" />
            Вставить ссылку на видео
          </button>
        </div>

        {showLinkForm && (
          <div className="mx-auto mt-4 flex max-w-lg flex-col gap-2 sm:flex-row">
            <input
              type="url"
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  handleAddLink()
                }
              }}
              placeholder="https://disk.yandex.ru/... или https://..."
              className="h-10 flex-1 rounded-md border border-[var(--rule-hair)] bg-white px-3 text-[13px]"
            />
            <button
              type="button"
              onClick={handleAddLink}
              className="ui-interactive h-10 rounded-md bg-[var(--ink-primary)] px-4 text-[13px] font-medium text-white"
            >
              Прикрепить
            </button>
          </div>
        )}

        {errorMsg && (
          <p className="mt-3 text-[12px] font-medium text-[var(--accent-flag)]">{errorMsg}</p>
        )}
      </div>

      {/* Shooting tips */}
      {!compact && (
        <div className="grid grid-cols-1 gap-2 rounded-lg border border-[var(--rule-hair)] bg-white p-3.5 text-[12px] text-[var(--ink-secondary)] sm:grid-cols-3">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-norm)]" />
            <span>Горизонтальная съёмка 0.5x/1x без резких поворотов камеры</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-norm)]" />
            <span>Покажите проёмы, радиаторы, потолочные балки и выводы воды/щита</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-norm)]" />
            <span>Озвучьте желаемые изменения прямо во время обхода помещения</span>
          </div>
        </div>
      )}

      {/* Uploaded videos list */}
      {videos.length > 0 && (
        <div className="space-y-3">
          {videos.map((vid) => {
            const st = STATUS_META[vid.status]
            return (
              <div
                key={vid.id}
                className="overflow-hidden rounded-lg border border-[var(--rule-hair)] bg-white"
              >
                <div className="grid grid-cols-1 gap-3 p-3.5 sm:grid-cols-12 sm:items-start">
                  <div className="sm:col-span-4">
                    {vid.previewUrl ? (
                      <video
                        src={vid.previewUrl}
                        controls
                        preload="metadata"
                        className="aspect-video w-full rounded-md bg-[#181C22] object-cover"
                      />
                    ) : (
                      <div className="flex aspect-video w-full flex-col items-center justify-center rounded-md bg-[var(--surface-stone)] px-3 text-center text-[var(--ink-secondary)]">
                        <Film className="h-6 w-6 text-[var(--accent-blueprint)]" />
                        <span className="mt-1.5 text-[11px] font-medium">
                          {vid.externalUrl ? 'Видео по внешней ссылке' : 'Файл зафиксирован в заказе'}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col justify-between gap-2 sm:col-span-8">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-[14px] font-semibold text-[var(--ink-primary)]">
                          {vid.zoneLabel}
                        </div>
                        <div className="font-mono-draft text-[11px] text-[var(--ink-muted)]">
                          {vid.fileName}
                        </div>
                      </div>
                      <span className={`rounded-md px-2 py-1 text-[11px] font-semibold ${st.cls}`}>
                        {st.label}
                      </span>
                    </div>

                    <p className="text-[13px] leading-snug text-[var(--ink-secondary)]">
                      {vid.note}
                    </p>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--rule-hair)] pt-2.5 text-[12px] text-[var(--ink-muted)]">
                      <div className="tabular-nums flex flex-wrap items-center gap-3">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {vid.durationLabel}
                        </span>
                        {vid.sizeMb > 0 && <span>{vid.sizeMb.toFixed(1)} МБ</span>}
                        <span>{vid.uploadedAt}</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {vid.externalUrl && (
                          <a
                            href={vid.externalUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[var(--accent-blueprint)] underline"
                          >
                            Открыть ссылку
                          </a>
                        )}
                        {onUpdateVideoStatus && vid.status !== 'accepted' && (
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateVideoStatus(
                                vid.id,
                                vid.status === 'uploaded' ? 'processing' : 'accepted'
                              )
                            }
                            className="ui-interactive rounded-md bg-[var(--surface-paper)] px-2.5 py-1 text-[12px] font-medium text-[var(--ink-primary)] hover:bg-[var(--accent-norm-soft)] hover:text-[var(--accent-norm)]"
                          >
                            {vid.status === 'uploaded' ? 'В обработку' : 'Принять в работу'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveVideo(vid.id)}
                          aria-label={`Удалить видео ${vid.fileName}`}
                          className="ui-interactive inline-flex h-8 w-8 items-center justify-center rounded-md text-[var(--ink-muted)] hover:bg-[var(--accent-flag-soft)] hover:text-[var(--accent-flag)]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
