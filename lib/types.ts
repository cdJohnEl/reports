export interface Member {
  id: string
  name: string
  serialNumber: string
  createdAt: Date
}

export interface MonthlyDues {
  id: string
  memberId: string
  year: number
  january: boolean
  february: boolean
  march: boolean
  april: boolean
  may: boolean
  june: boolean
  july: boolean
  august: boolean
  september: boolean
  october: boolean
  november: boolean
  december: boolean
  updatedAt: Date
}

export interface MemberWithDues extends Member {
  dues: MonthlyDues[]
}

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
] as const

export type Month = typeof MONTHS[number]
export const MONTH_LABELS: Record<Month, string> = {
  january: 'Jan',
  february: 'Feb',
  march: 'Mar',
  april: 'Apr',
  may: 'May',
  june: 'Jun',
  july: 'Jul',
  august: 'Aug',
  september: 'Sep',
  october: 'Oct',
  november: 'Nov',
  december: 'Dec'
}
