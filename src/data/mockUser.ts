import type { EmployeeInfo, QuotaAccount, HomeStats } from '@/types'

// 当前登录用户信息
export const currentUser: EmployeeInfo = {
  id: 'emp001',
  name: '张明',
  department: '技术研发部',
  employeeNo: 'E20240001',
  level: 'silver',
  levelName: '白银员工',
  joinDate: '2021-03-15',
}

// 用户额度账户
export const userQuota: QuotaAccount = {
  employeeId: 'emp001',
  currentQuota: 800,
  monthlyQuota: 800,
  usedQuota: 456.5,
  remainingQuota: 343.5,
  lastUpdated: '2024-06-18 12:30:00',
  cycleStart: '2024-06-01',
  cycleEnd: '2024-06-30',
}

// 首页统计数据
export const homeStats: HomeStats = {
  todayConsume: 28.5,
  monthConsume: 456.5,
  todayCount: 2,
  monthCount: 23,
  remainingDays: 12,
}
