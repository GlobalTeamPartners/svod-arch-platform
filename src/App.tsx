import { useEffect, useState } from 'react'
import { ArchitectsSection } from './components/ArchitectsSection'
import { CalculatorSection } from './components/CalculatorSection'
import { FloorPlanStudio } from './components/FloorPlanStudio'
import { Header } from './components/Header'
import { MarketSection } from './components/MarketSection'
import { OverviewSection } from './components/OverviewSection'
import { WorkspaceSection } from './components/WorkspaceSection'
import { INITIAL_PROJECTS } from './data/initialProjects'
import type { AppSection, ObjectCategoryId, WorkspaceProject } from './types'

const STORAGE_KEY = 'svod_arch_projects_v2'

export function App() {
  const [section, setSection] = useState<AppSection>('overview')
  const [calcCategoryId, setCalcCategoryId] = useState<ObjectCategoryId>('house')
  const [calcArchitectId, setCalcArchitectId] = useState<string | undefined>(undefined)
  const [studioCategoryId, setStudioCategoryId] = useState<ObjectCategoryId | undefined>(undefined)

  const [projects, setProjects] = useState<WorkspaceProject[]>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY)
      if (saved) {
        const parsed = JSON.parse(saved) as WorkspaceProject[]
        if (Array.isArray(parsed) && parsed.length > 0) return parsed
      }
    } catch {
      // Fallback to seeded demo projects
    }
    return INITIAL_PROJECTS
  })

  const [activeProjectId, setActiveProjectId] = useState<string>(
    projects[0]?.id ?? INITIAL_PROJECTS[0].id
  )
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projects))
    } catch {
      // Ignore quota issues in private browsing
    }
  }, [projects])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [section])

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200)
  }

  const handleStartCalculator = (categoryId: ObjectCategoryId, architectId?: string) => {
    setCalcCategoryId(categoryId)
    setCalcArchitectId(architectId)
    setSection('calculator')
  }

  const handleOpenStudio = (categoryId: ObjectCategoryId) => {
    setStudioCategoryId(categoryId)
    setSection('studio')
  }

  const handleCreateProject = (project: WorkspaceProject) => {
    setProjects((prev) => [project, ...prev])
    setActiveProjectId(project.id)
    setSection('workspace')
    showToast(`Проект ${project.code} создан и добавлен в кабинет.`)
  }

  const handleUpdateProject = (updated: WorkspaceProject) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
  }

  const handleDeleteProject = (id: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== id)
      if (activeProjectId === id && next[0]) {
        setActiveProjectId(next[0].id)
      }
      return next
    })
    showToast('Проект удалён из списка.')
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-paper)] text-[var(--ink-primary)]">
      <Header
        activeSection={section}
        onNavigate={setSection}
        projectsCount={projects.length}
      />

      <main className="flex-1">
        {section === 'overview' && (
          <OverviewSection
            onNavigate={setSection}
            onStartCalculator={handleStartCalculator}
            onOpenStudio={handleOpenStudio}
          />
        )}
        {section === 'architects' && (
          <ArchitectsSection onSelectForProject={handleStartCalculator} />
        )}
        {section === 'calculator' && (
          <CalculatorSection
            initialCategoryId={calcCategoryId}
            initialArchitectId={calcArchitectId}
            onCreateProject={handleCreateProject}
          />
        )}
        {section === 'studio' && (
          <FloorPlanStudio
            initialCategoryId={studioCategoryId}
            onOrderFromPlan={(catId) => handleStartCalculator(catId)}
          />
        )}
        {section === 'workspace' && (
          <WorkspaceSection
            projects={projects}
            activeProjectId={activeProjectId}
            onSelectProject={setActiveProjectId}
            onUpdateProject={handleUpdateProject}
            onDeleteProject={handleDeleteProject}
            onNewProject={() => setSection('calculator')}
          />
        )}
        {section === 'market' && <MarketSection />}
      </main>

      <footer className="mt-auto border-t border-[var(--rule-hair)] bg-white py-8">
        <div className="mx-auto flex max-w-[1360px] flex-col justify-between gap-4 px-4 text-[13px] text-[var(--ink-muted)] sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="font-display font-semibold tracking-[0.04em] text-[var(--ink-primary)]">
              СВОД
            </span>
            <span>Архитектурное и интерьерное проектирование от квартиры до коммерции</span>
          </div>
          <div className="flex flex-wrap gap-4">
            <button
              type="button"
              onClick={() => {
                setSection('market')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="hover:text-[var(--ink-primary)]"
            >
              Сравнение с рынком
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('studio')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="hover:text-[var(--ink-primary)]"
            >
              План-студия
            </button>
            <button
              type="button"
              onClick={() => {
                setSection('calculator')
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
              className="hover:text-[var(--ink-primary)]"
            >
              Калькулятор сметы
            </button>
          </div>
        </div>
      </footer>

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-[var(--accent-blueprint)]/30 bg-[#181C22] px-4 py-3 text-[14px] font-medium text-white shadow-lg"
        >
          {toast}
        </div>
      )}
    </div>
  )
}
