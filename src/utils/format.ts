import dayjs from 'dayjs'

// 格式化日期 YYYY-MM-DD
export function formatDate(date: string | Date): string {
  return dayjs(date).format('YYYY-MM-DD')
}

// 格式化日期时间 YYYY-MM-DD HH:mm
export function formatDateTime(date: string | Date): string {
  return dayjs(date).format('YYYY-MM-DD HH:mm')
}

// 格式化时间 HH:mm
export function formatTime(date: string | Date): string {
  return dayjs(date).format('HH:mm')
}

// 格式化日期为月日 MM月DD日
export function formatMonthDay(date: string | Date): string {
  return dayjs(date).format('M月D日')
}

// 格式化日期为周几
export function formatWeekday(date: string | Date): string {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return weekdays[dayjs(date).day()]
}

// 相对时间（今天、昨天、前天）
export function formatRelativeDate(date: string | Date): string {
  const target = dayjs(date)
  const today = dayjs().startOf('day')
  const diff = target.startOf('day').diff(today, 'day')

  if (diff === 0) return '今天'
  if (diff === -1) return '昨天'
  if (diff === -2) return '前天'
  if (diff > 0 && diff < 7) return `${diff}天后`
  if (diff < -2 && diff > -7) return `${Math.abs(diff)}天前`

  return formatDate(date)
}

// 格式化数字，大数字加K、M
export function formatNumber(num: number): string {
  if (num >= 10000) {
    return (num / 10000).toFixed(1) + '万'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

// 计算本月剩余天数
export function getRemainingDaysOfMonth(): number {
  const today = dayjs()
  const endOfMonth = today.endOf('month')
  return endOfMonth.diff(today, 'day') + 1
}

// 获取本月开始和结束日期
export function getMonthRange(): { start: string; end: string } {
  const start = dayjs().startOf('month').format('YYYY-MM-DD')
  const end = dayjs().endOf('month').format('YYYY-MM-DD')
  return { start, end }
}

// 获取今日日期字符串
export function getTodayString(): string {
  return dayjs().format('YYYY-MM-DD')
}
