import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import type { AppSection } from '../types'

interface HeaderProps {
  activeSection: AppSection
  onNavigate: (section: AppSection) => void
  projectsCount: number
}

const NAV_ITEMS: { id: AppSection; label: string }[] = [
  { id: 'overview', label: 'Обзор' },
  { id: 'architects', label: 'Архитекторы' },
  { id: 'calculator', label: 'Калькулятор' },
  { id: 'studio', label: 'План-студия' },
  { id: 'workspace', label: 'Кабинет' },
  { id: 'market', label: 'Анализ рынка' },
]

export function Header({ activeSection, onNavigate, projectsCount }: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleSelect = (section: AppSection) => {
    onNavigate(section)
    setMobileOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--rule-hair)] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => handleSelect('overview')}
          className="ui-interactive flex min-h-10 items-center gap-2.5 rounded-md pr-2 text-left"
          aria-label="СВОД — на главную"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-[5px] bg-[var(--accent-blueprint)] text-white">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
              aria-hidden="true"
            >
              <path d="M4 20V11a8 8 0 0 1 16 0v9" />
              <path d="M8 20v-7a4 4 0 0 1 8 0v7" />
              <path d="M2 20h20" />
            </svg>
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[17px] font-semibold tracking-[0.04em] text-[var(--ink-primary)]">
              СВОД
            </span>
            <span className="text-[11px] font-medium text-[var(--ink-muted)]">
              проектная платформа
            </span>
          </span>
        </button>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Основная навигация">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSection === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`ui-interactive relative flex min-h-10 items-center gap-1.5 rounded-md px-3.5 text-[14px] font-medium ${
                  isActive
                    ? 'bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]'
                    : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-paper)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <span>{item.label}</span>
                {item.id === 'workspace' && (
                  <span
                    className={`tabular-nums rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none ${
                      isActive
                        ? 'bg-[var(--accent-blueprint)] text-white'
                        : 'bg-[var(--surface-stone)] text-[var(--ink-secondary)]'
                    }`}
                  >
                    {projectsCount}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSelect('calculator')}
            className="ui-interactive hidden min-h-10 items-center rounded-md bg-[var(--accent-blueprint)] px-4 text-[14px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)] sm:inline-flex"
          >
            Создать проект
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="ui-interactive inline-flex h-10 w-10 items-center justify-center rounded-md border border-[var(--rule-hair)] text-[var(--ink-primary)] hover:bg-[var(--surface-paper)] lg:hidden"
            aria-label={mobileOpen ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="border-t border-[var(--rule-hair)] bg-white px-4 pb-4 pt-2 lg:hidden"
          aria-label="Мобильная навигация"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`ui-interactive flex min-h-11 items-center justify-between rounded-md px-3 text-left text-[15px] font-medium ${
                    isActive
                      ? 'bg-[var(--accent-blueprint-soft)] text-[var(--accent-blueprint)]'
                      : 'text-[var(--ink-secondary)] hover:bg-[var(--surface-paper)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.id === 'workspace' && (
                    <span className="tabular-nums rounded-full bg-[var(--surface-stone)] px-2 py-0.5 text-xs font-semibold text-[var(--ink-secondary)]">
                      {projectsCount}
                    </span>
                  )}
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => handleSelect('calculator')}
              className="ui-interactive mt-2 flex min-h-11 items-center justify-center rounded-md bg-[var(--accent-blueprint)] px-4 text-[15px] font-medium text-white hover:bg-[var(--accent-blueprint-hover)]"
            >
              Создать проект
            </button>
          </div>
        </nav>
      )}
    </header>
  )
}
