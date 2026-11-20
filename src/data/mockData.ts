export type Severity = 'Alta' | 'Media' | 'Baja'
export type RiskLabel = 'Crítico' | 'Alto' | 'Medio' | 'Bajo'
export type CategoryKey = 'infraestructura' | 'identidad' | 'configuracion' | 'fugas'

// Umbrales únicos de clasificación de riesgo, reusados por riskFromScore, ScoreGauge y los badges.
export const RISK_THRESHOLDS: { label: RiskLabel; min: number }[] = [
  { label: 'Crítico', min: 80 },
  { label: 'Alto', min: 60 },
  { label: 'Medio', min: 30 },
  { label: 'Bajo', min: 0 },
]

export interface Finding {
  id: string
  title: string
  category: CategoryKey
  severity: Severity
}

export interface HistoryPoint {
  date: string
  score: number
}

export interface Domain {
  id: string
  name: string
  score: number
  riskLabel: RiskLabel
  categories: Record<CategoryKey, number>
  findings: Finding[]
  history: HistoryPoint[]
  lastScan: string
  scanStatus?: 'en_progreso' | 'completado' | 'fallido' | null
}

export const CATEGORY_LABELS: Record<CategoryKey, string> = {
  infraestructura: 'Infraestructura',
  identidad: 'Identidad',
  configuracion: 'Configuración',
  fugas: 'Fugas',
}

export function riskFromScore(score: number): RiskLabel {
  return (RISK_THRESHOLDS.find((t) => score >= t.min) ?? RISK_THRESHOLDS[RISK_THRESHOLDS.length - 1]).label
}

export const initialDomains: Domain[] = [
  {
    id: 'acme-com',
    name: 'acme.com',
    score: 68,
    riskLabel: 'Alto',
    categories: { infraestructura: 74, identidad: 58, configuracion: 81, fugas: 45 },
    findings: [
      { id: 'f1', title: 'Bucket S3 público detectado', category: 'infraestructura', severity: 'Alta' },
      { id: 'f2', title: 'Endpoint Swagger sin autenticación', category: 'configuracion', severity: 'Media' },
      { id: 'f3', title: 'Certificado TLS próximo a expirar', category: 'infraestructura', severity: 'Baja' },
      { id: 'f4', title: 'Credenciales filtradas en brecha de terceros', category: 'fugas', severity: 'Alta' },
      { id: 'f5', title: 'Subdominio de staging expuesto (staging.acme.com)', category: 'infraestructura', severity: 'Media' },
    ],
    history: [
      { date: '01 Sep', score: 52 },
      { date: '08 Sep', score: 59 },
      { date: '15 Sep', score: 61 },
      { date: '22 Sep', score: 65 },
      { date: '29 Sep', score: 68 },
    ],
    lastScan: '29 Sep 2026, 09:14',
  },
  {
    id: 'ikusi-demo-com',
    name: 'ikusi-demo.com',
    score: 34,
    riskLabel: 'Medio',
    categories: { infraestructura: 40, identidad: 22, configuracion: 35, fugas: 30 },
    findings: [
      { id: 'f6', title: 'Cabeceras de seguridad HTTP incompletas', category: 'configuracion', severity: 'Media' },
      { id: 'f7', title: 'Registro SPF ausente', category: 'infraestructura', severity: 'Baja' },
      { id: 'f8', title: 'Panel de administración accesible públicamente', category: 'identidad', severity: 'Alta' },
    ],
    history: [
      { date: '01 Sep', score: 44 },
      { date: '08 Sep', score: 41 },
      { date: '15 Sep', score: 38 },
      { date: '22 Sep', score: 36 },
      { date: '29 Sep', score: 34 },
    ],
    lastScan: '28 Sep 2026, 21:40',
  },
  {
    id: 'test-dominio-mx',
    name: 'test-dominio.mx',
    score: 12,
    riskLabel: 'Bajo',
    categories: { infraestructura: 15, identidad: 8, configuracion: 10, fugas: 5 },
    findings: [
      { id: 'f9', title: 'Versión de servidor web expuesta en cabeceras', category: 'configuracion', severity: 'Baja' },
    ],
    history: [
      { date: '01 Sep', score: 18 },
      { date: '08 Sep', score: 16 },
      { date: '15 Sep', score: 14 },
      { date: '22 Sep', score: 13 },
      { date: '29 Sep', score: 12 },
    ],
    lastScan: '25 Sep 2026, 11:02',
  },
]
