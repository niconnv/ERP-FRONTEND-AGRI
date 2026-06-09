const ID_LOCALE = 'id-ID'
const DEFAULT_TIME_ZONE = 'Asia/Jakarta'

export type DateInput = string | number | Date | null | undefined

export interface NumberFormatOptions {
  minimumFractionDigits?: number
  maximumFractionDigits?: number
}

export interface MoneyFormatOptions extends NumberFormatOptions {
  currency?: string
  withSymbol?: boolean
}

export interface DateFormatOptions {
  timeZone?: string
}

function normalizeFractionDigits(options: NumberFormatOptions = {}) {
  return {
    minimumFractionDigits: options.minimumFractionDigits ?? 0,
    maximumFractionDigits: options.maximumFractionDigits ?? 2,
  }
}

function normalizeDecimalString(value: string): string | null {
  const cleaned = value.trim()
  if (!/^-?\d+(\.\d+)?$/.test(cleaned)) {
    return null
  }

  return cleaned
}

function groupInteger(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

export function formatMoney(value: string | null | undefined, options: MoneyFormatOptions = {}): string {
  if (value == null || value === '') {
    return '-'
  }

  const normalized = normalizeDecimalString(value)
  if (!normalized) {
    return value
  }

  const negative = normalized.startsWith('-')
  const unsigned = negative ? normalized.slice(1) : normalized
  const [integerPart = '0', decimalPart = ''] = unsigned.split('.')
  const fraction = normalizeFractionDigits({ minimumFractionDigits: 2, maximumFractionDigits: 2, ...options })
  const trimmedDecimal = decimalPart.slice(0, fraction.maximumFractionDigits)
  const paddedDecimal = trimmedDecimal.padEnd(fraction.minimumFractionDigits, '0')
  const sign = negative ? '-' : ''
  const amount = `${sign}${groupInteger(integerPart)}${paddedDecimal ? `,${paddedDecimal}` : ''}`

  if (options.withSymbol === false) {
    return amount
  }

  return `${options.currency ?? 'Rp'} ${amount}`
}

export function formatNumber(value: string | number | null | undefined, options: NumberFormatOptions = {}): string {
  if (value == null || value === '') {
    return '-'
  }

  const numeric = typeof value === 'number' ? value : Number(value)
  if (!Number.isFinite(numeric)) {
    return String(value)
  }

  return new Intl.NumberFormat(ID_LOCALE, normalizeFractionDigits(options)).format(numeric)
}

function parseDate(value: DateInput): Date | null {
  if (value == null || value === '') {
    return null
  }

  const date = value instanceof Date ? value : new Date(value)
  if (Number.isNaN(date.getTime())) {
    return null
  }

  return date
}

export function formatDate(value: DateInput, options: DateFormatOptions = {}): string {
  const date = parseDate(value)
  if (!date) {
    return '-'
  }

  return new Intl.DateTimeFormat(ID_LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
  }).format(date)
}

export function formatDateTime(value: DateInput, options: DateFormatOptions = {}): string {
  const date = parseDate(value)
  if (!date) {
    return '-'
  }

  return new Intl.DateTimeFormat(ID_LOCALE, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: options.timeZone ?? DEFAULT_TIME_ZONE,
  }).format(date).replace(',', '')
}

export function formatNoInduk(value: string | number | null | undefined): string {
  if (value == null || value === '') {
    return '-'
  }

  const raw = String(value).trim()
  if (!raw) {
    return '-'
  }

  const compact = raw.replace(/[\s.-]/g, '').toUpperCase()
  if (compact.length <= 4) {
    return compact
  }

  return compact.replace(/(.{4})/g, '$1.').replace(/\.$/, '')
}
