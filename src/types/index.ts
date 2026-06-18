// 员工等级
export type EmployeeLevel = 'normal' | 'bronze' | 'silver' | 'gold'

// 等级配置
export interface LevelConfig {
  level: EmployeeLevel
  name: string
  monthlyQuota: number
  color: string
  description: string
  privileges: string[]
}

// 员工信息
export interface EmployeeInfo {
  id: string
  name: string
  department: string
  employeeNo: string
  level: EmployeeLevel
  levelName: string
  joinDate: string
  avatar?: string
}

// 账户额度信息
export interface QuotaAccount {
  employeeId: string
  currentQuota: number
  monthlyQuota: number
  usedQuota: number
  remainingQuota: number
  lastUpdated: string
  cycleStart: string
  cycleEnd: string
}

// 个人支付拆分
export interface PersonalBreakdown {
  overMaximum: number
  insufficientQuota: number
}

// 额度变更记录
export interface QuotaRecord {
  id: string
  employeeId: string
  type: 'grant' | 'consume' | 'refund' | 'adjust' | 'carry_over' | 'settlement'
  typeName: string
  amount: number
  balanceAfter: number
  reason: string
  operator?: string
  relatedBillId?: string
  relatedSettlementId?: string
  createdAt: string
}

// 等级变更记录
export interface LevelChangeRecord {
  id: string
  employeeId: string
  oldLevel: EmployeeLevel
  oldLevelName: string
  newLevel: EmployeeLevel
  newLevelName: string
  changeType: 'upgrade' | 'downgrade'
  changeReason: string
  carryOverAmount: number
  carryOverRatio: number
  operator: string
  effectiveDate: string
  createdAt: string
  remark?: string
}

// 档口信息
export interface StallInfo {
  id: string
  name: string
  type: string
  description?: string
}

// 消费明细项
export interface ConsumeItem {
  id: string
  name: string
  price: number
  quantity: number
  amount: number
}

// 账单记录
export interface BillRecord {
  id: string
  employeeId: string
  employeeName: string
  stallId: string
  stallName: string
  billNo: string
  consumeTime: string
  items: ConsumeItem[]
  originalAmount: number
  actualAmount: number
  subsidyAmount: number
  personalAmount: number
  personalBreakdown: PersonalBreakdown
  pricingRuleApplied: 'none' | 'minimum' | 'maximum' | 'both'
  pricingRuleNote?: string
  paymentMethod: 'quota' | 'mixed' | 'personal'
  status: 'success' | 'refunded' | 'voided'
  remark?: string
  createdAt: string
}

// 档口结算统计
export interface StallSettlement {
  stallId: string
  stallName: string
  orderCount: number
  totalAmount: number
  subsidyAmount: number
  personalAmount: number
  period: string
}

// 计费规则配置
export interface PricingRules {
  minimumPrice: number
  maximumPrice: number
  minimumPriceNote: string
  maximumPriceNote: string
  effectiveDate: string
  updateTime: string
}

// 升降级规则配置
export interface LevelChangeRules {
  upgradeCarryOverRatio: number
  downgradeCarryOverRatio: number
  carryOverMaxAmount?: number
  clearOnDowngrade: boolean
  description: string
}

// 首页统计数据
export interface HomeStats {
  todayConsume: number
  monthConsume: number
  todayCount: number
  monthCount: number
  remainingDays: number
}

// 月度结算单
export interface MonthlySettlement {
  id: string
  employeeId: string
  employeeName: string
  period: string
  cycleStart: string
  cycleEnd: string
  grantTotal: number
  consumeTotal: number
  carryOverTotal: number
  adjustTotal: number
  personalTotal: number
  remainingQuota: number
  billCount: number
  billIds: string[]
  operator?: string
  status: 'confirmed'
  createdAt: string
  confirmedAt: string
}

// 每日消费统计
export interface DailyConsumeStat {
  date: string
  billCount: number
  subsidyAmount: number
  personalAmount: number
  totalAmount: number
}

// 预警配置
export interface QuotaAlertConfig {
  enabled: boolean
  threshold: number
  warnOnLargeOrder: boolean
  largeOrderThreshold: number
}

// 时段分组
export type MealPeriod = 'breakfast' | 'lunch' | 'dinner' | 'other'

// 按档口汇总
export interface DailyStallSummary {
  stallId: string
  stallName: string
  billCount: number
  subsidyAmount: number
  personalAmount: number
  totalAmount: number
}

// 按时段汇总
export interface DailyPeriodSummary {
  period: MealPeriod
  periodName: string
  billCount: number
  subsidyAmount: number
  personalAmount: number
  totalAmount: number
}

// 通用分页结果
export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
  hasMore: boolean
}
