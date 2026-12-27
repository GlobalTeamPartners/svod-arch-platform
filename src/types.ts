export type AppSection =
  | 'overview'
  | 'architects'
  | 'calculator'
  | 'studio'
  | 'workspace'
  | 'market'

export type ObjectCategoryId =
  | 'apartment'
  | 'house'
  | 'horeca'
  | 'office'
  | 'retail'
  | 'development'

export type DisciplineCode =
  | 'VIDEO_INTAKE'
  | 'PLAN'
  | 'CONCEPT'
  | 'RD'
  | 'AR'
  | 'KR'
  | 'EOM'
  | 'VK_OV'
  | 'FIRE_SANPIN'
  | 'FFE'
  | 'SUPERVISION'

export interface ObjectCategory {
  id: ObjectCategoryId
  name: string
  shortName: string
  group: 'Частный сектор' | 'Коммерция' | 'Девелопмент'
  description: string
  minArea: number
  maxArea: number
  defaultArea: number
  stepArea: number
  baseRatePerM2: number
  rateRangeLabel: string
  typicalWeeks: string
  image: string
  defaultDisciplines: DisciplineCode[]
  normSummary: string[]
  keyDeliverable: string
}

export interface DisciplineModule {
  code: DisciplineCode
  title: string
  shortCode: string
  group: 'Концепция и база' | 'Архитектура и конструкции' | 'Инженерные сети' | 'Реализация'
  description: string
  ratePerM2: number
  minFlatFee: number
  daysBase: number
  sheetsEstimate: string
  recommendedFor: ObjectCategoryId[]
}

export interface ArchitectProfile {
  id: string
  name: string
  role: string
  city: string
  segment: 'apartment' | 'house' | 'horeca' | 'office' | 'development'
  specialtyTags: string[]
  credentials: string[]
  software: string[]
  ratePerM2Min: number
  ratePerM2Max: number
  completedAreaM2: number
  projectsCount: number
  approvalRate: number
  onTimeRate: number
  rating: number
  reviewsCount: number
  availability: string
  leadTimeDays: number
  image: string
  featuredProjectTitle: string
  featuredProjectArea: string
  bio: string
  verifiedSro: boolean
  bimReady: boolean
}

export type CompetitorGroup =
  | 'diy'
  | 'edesign'
  | 'marketplace'
  | 'b2b_software'

export interface CompetitorItem {
  id: string
  name: string
  region: 'РФ / СНГ' | 'Мир'
  group: CompetitorGroup
  groupLabel: string
  target: string
  pricingModel: string
  strength: string
  weakness: string
  hasLiveArchitects: 'yes' | 'partial' | 'no'
  hasWorkingDocsGost: 'yes' | 'partial' | 'no'
  hasCommercialNorms: 'yes' | 'partial' | 'no'
  hasVideoUpload: 'yes' | 'partial' | 'no'
  hasOpenFfe: 'yes' | 'partial' | 'no'
  hasInteractiveCanvas: 'yes' | 'partial' | 'no'
}

export interface FloorPlanRoom {
  id: string
  code: string
  name: string
  x: number
  y: number
  w: number
  h: number
  areaM2: number
  fill: string
  zoneType: 'living' | 'wet' | 'service' | 'commercial' | 'circulation' | 'outdoor'
  finish: string
  budgetEstimate: number
  normCheck: string
  normStatus: 'ok' | 'warn'
  ceilingHeightM: number
  powerSockets: number
  lightFixtures: number
  plumbingPoints: number
  furniture: {
    id: string
    kind: 'rect' | 'round' | 'desk' | 'sofa' | 'bed' | 'bar' | 'table' | 'sink' | 'wc' | 'island'
    x: number
    y: number
    w: number
    h: number
    label?: string
  }[]
  electricalPoints: { x: number; y: number; kind: 'socket' | 'light' | 'switch' | 'panel' }[]
  plumbingNodes: { x: number; y: number; kind: 'cold' | 'hot' | 'drain' | 'hvac' }[]
}

export interface FloorPlanPin {
  id: string
  x: number
  y: number
  author: string
  role: 'Заказчик' | 'Архитектор' | 'Инженер'
  text: string
  status: 'open' | 'in_progress' | 'resolved'
  createdAt: string
  roomId?: string
}

export interface FloorPlanTemplate {
  id: string
  title: string
  category: ObjectCategoryId
  scale: string
  totalAreaM2: number
  gridCols: number
  gridRows: number
  canvasWidth: number
  canvasHeight: number
  addressHint: string
  normChecklist: { id: string; code: string; label: string; status: 'ok' | 'warn' }[]
  rooms: FloorPlanRoom[]
  initialPins: FloorPlanPin[]
  outerWalls: { x1: number; y1: number; x2: number; y2: number; thickness: number }[]
  doors: { x: number; y: number; w: number; orientation: 'h' | 'v' }[]
  windows: { x: number; y: number; len: number; orientation: 'h' | 'v' }[]
}

export interface RoomVideoAsset {
  id: string
  fileName: string
  zoneLabel: string
  note: string
  sizeMb: number
  durationLabel: string
  uploadedAt: string
  status: 'uploaded' | 'processing' | 'accepted'
  previewUrl?: string
  externalUrl?: string
}

export interface ProjectStage {
  id: string
  order: number
  title: string
  deliverables: string
  amount: number
  dueDate: string
  status: 'accepted' | 'in_review' | 'in_progress' | 'upcoming'
  architectNote?: string
}

export interface FfeSpecItem {
  id: string
  code: string
  room: string
  category: 'Свет' | 'Мебель' | 'Отделка' | 'Сантехника' | 'Инженерия'
  title: string
  brand: string
  supplier: string
  qty: number
  unit: string
  unitPrice: number
  leadTimeDays: number
  status: 'approved' | 'pending' | 'replace'
  openMarketNote: string
}

export interface ProjectMessage {
  id: string
  author: string
  role: 'Заказчик' | 'Архитектор' | 'Инженер' | 'Комплектатор'
  time: string
  text: string
  sheetRef?: string
}

export interface WorkspaceProject {
  id: string
  code: string
  title: string
  categoryId: ObjectCategoryId
  city: string
  areaM2: number
  totalBudget: number
  durationWeeks: number
  architectId: string
  architectName: string
  createdAt: string
  progressPct: number
  image: string
  disciplines: DisciplineCode[]
  videos: RoomVideoAsset[]
  stages: ProjectStage[]
  ffeItems: FfeSpecItem[]
  messages: ProjectMessage[]
  briefNotes: string
}
