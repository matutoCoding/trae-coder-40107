import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import Taro from '@tarojs/taro'
import dayjs from 'dayjs'
import type {
  EmployeeInfo,
  QuotaAccount,
  BillRecord,
  QuotaRecord,
  LevelChangeRecord,
  HomeStats,
  StallSettlement,
  ConsumeItem,
  MonthlySettlement,
  DailyConsumeStat,
  QuotaAlertConfig,
  DailyStallSummary,
  DailyPeriodSummary,
  MealPeriod,
} from '@/types'
import { currentUser, userQuota, homeStats } from '@/data/mockUser'
import { billList } from '@/data/mockBills'
import { quotaRecords, levelChangeRecords } from '@/data/mockRecords'
import { levelConfigs, pricingRules, levelChangeRules, stallList } from '@/data/mockLevels'
import { calculateActualAmount, calculateSubsidy } from '@/utils/calculator'

interface DishOption {
  id: string
  name: string
  price: number
}

interface StallWithDishes {
  id: string
  name: string
  type: string
  dishes: DishOption[]
}

export const getMealPeriod = (
  time: string
): { period: MealPeriod; periodName: string } => {
  const periodNameMap: Record<MealPeriod, string> = {
    breakfast: '早餐',
    lunch: '午餐',
    dinner: '晚餐',
    other: '其他',
  }
  const hour = dayjs(time).hour()
  let period: MealPeriod = 'other'
  if (hour >= 6 && hour < 10) period = 'breakfast'
  else if (hour >= 10 && hour < 14) period = 'lunch'
  else if (hour >= 17 && hour < 21) period = 'dinner'
  return { period, periodName: periodNameMap[period] }
}

export const stallDishes: StallWithDishes[] = [
  {
    id: 's1',
    name: '中餐一厅',
    type: '中餐',
    dishes: [
      { id: 's1d1', name: '红烧肉', price: 18 },
      { id: 's1d2', name: '宫保鸡丁', price: 15 },
      { id: 's1d3', name: '清炒时蔬', price: 6 },
      { id: 's1d4', name: '麻婆豆腐', price: 10 },
      { id: 's1d5', name: '酸菜鱼', price: 35 },
      { id: 's1d6', name: '米饭', price: 2 },
      { id: 's1d7', name: '紫菜蛋花汤', price: 5 },
      { id: 's1d8', name: '小份菜组合', price: 4.5 },
    ],
  },
  {
    id: 's2',
    name: '中餐二厅',
    type: '中餐',
    dishes: [
      { id: 's2d1', name: '宫保鸡丁', price: 15 },
      { id: 's2d2', name: '鱼香肉丝', price: 14 },
      { id: 's2d3', name: '西红柿炒蛋', price: 10 },
      { id: 's2d4', name: '米饭', price: 2 },
      { id: 's2d5', name: '例汤', price: 4 },
    ],
  },
  {
    id: 's3',
    name: '西餐档口',
    type: '西餐',
    dishes: [
      { id: 's3d1', name: '三明治', price: 12 },
      { id: 's3d2', name: '汉堡套餐', price: 25 },
      { id: 's3d3', name: '意大利面', price: 28 },
      { id: 's3d4', name: '豆浆', price: 4 },
      { id: 's3d5', name: '咖啡', price: 15 },
    ],
  },
  {
    id: 's4',
    name: '面食档口',
    type: '面食',
    dishes: [
      { id: 's4d1', name: '牛肉面', price: 22 },
      { id: 's4d2', name: '兰州拉面', price: 18 },
      { id: 's4d3', name: '重庆小面', price: 16 },
      { id: 's4d4', name: '炸酱面', price: 14 },
      { id: 's4d5', name: '水饺', price: 20 },
    ],
  },
  {
    id: 's5',
    name: '快餐档口',
    type: '快餐',
    dishes: [
      { id: 's5d1', name: '黄焖鸡米饭', price: 25 },
      { id: 's5d2', name: '沙县小吃套餐', price: 18 },
      { id: 's5d3', name: '盖浇饭', price: 16 },
      { id: 's5d4', name: '烤肉饭', price: 22 },
    ],
  },
  {
    id: 's6',
    name: '轻食沙拉',
    type: '轻食',
    dishes: [
      { id: 's6d1', name: '鸡胸肉沙拉', price: 28 },
      { id: 's6d2', name: '牛油果沙拉', price: 32 },
      { id: 's6d3', name: '蔬菜沙拉', price: 18 },
      { id: 's6d4', name: '三明治轻食餐', price: 24 },
    ],
  },
]

interface MealState {
  user: EmployeeInfo
  quota: QuotaAccount
  stats: HomeStats
  bills: BillRecord[]
  quotaRecords: QuotaRecord[]
  levelChangeRecords: LevelChangeRecord[]
  monthlySettlements: MonthlySettlement[]
  alertConfig: QuotaAlertConfig
  levelConfigs: typeof levelConfigs
  pricingRules: typeof pricingRules
  levelChangeRules: typeof levelChangeRules
  stallList: typeof stallList
  stallDishes: StallWithDishes[]

  getBillById: (id: string) => BillRecord | undefined

  getSettlementById: (id: string) => MonthlySettlement | undefined

  getSettlementDetails: (settlementId: string) =>
    | {
        settlement: MonthlySettlement
        bills: BillRecord[]
        stallSettlements: StallSettlement[]
      }
    | undefined

  getStallSettlements: () => StallSettlement[]

  getCycleQuotaStats: () => {
    grantTotal: number
    consumeTotal: number
    carryOverTotal: number
    adjustTotal: number
    recordsInCycle: QuotaRecord[]
  }

  getHomeStats: () => HomeStats

  getDailyStats: () => DailyConsumeStat[]

  getBillsByDate: (date: string) => BillRecord[]

  getDailySummaries: (date: string) => {
    stalls: DailyStallSummary[]
    periods: DailyPeriodSummary[]
  }

  createMonthlySettlement: () => { success: boolean; settlement?: MonthlySettlement; message?: string }

  hasCurrentCycleSettlement: () => boolean

  isQuotaBelowThreshold: () => boolean

  updateAlertConfig: (config: Partial<QuotaAlertConfig>) => void

  getCycleAlignedDate: () => { dateStr: string; dateTimeStr: string }

  addConsume: (params: {
    stallId: string
    stallName: string
    items: { dishId: string; dishName: string; price: number; quantity: number }[]
  }) => { success: boolean; bill?: BillRecord; message?: string }
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function genId(prefix: string): string {
  return `${prefix}${Date.now()}${Math.floor(Math.random() * 1000)}`
}

function genBillNo(): string {
  return `CY${dayjs().format('YYYYMMDDHHmmss')}`
}

// 使用 Taro Storage 做持久化
const taroStorage = {
  getItem: (name: string) => {
    try {
      const val = Taro.getStorageSync(name)
      return val === '' || val === undefined || val === null ? null : val
    } catch (e) {
      console.error('[MealStore] getItem error', name, e)
      return null
    }
  },
  setItem: (name: string, value: string) => {
    try {
      Taro.setStorageSync(name, value)
    } catch (e) {
      console.error('[MealStore] setItem error', name, e)
    }
  },
  removeItem: (name: string) => {
    try {
      Taro.removeStorageSync(name)
    } catch (e) {
      console.error('[MealStore] removeItem error', name, e)
    }
  },
}

const useMealStore = create<MealState>()(
  persist(
    (set, get) => ({
      user: currentUser,
      quota: userQuota,
      stats: homeStats,
      bills: billList,
      quotaRecords,
      levelChangeRecords,
      monthlySettlements: [],
      alertConfig: {
        enabled: true,
        threshold: 100,
        warnOnLargeOrder: true,
        largeOrderThreshold: 30,
      },
      levelConfigs,
      pricingRules,
      levelChangeRules,
      stallList,
      stallDishes,

      getBillById: (id: string) => {
        return get().bills.find(bill => bill.id === id)
      },

      getSettlementById: (id: string) => {
        return get().monthlySettlements.find(s => s.id === id)
      },

      getSettlementDetails: (settlementId: string) => {
        const settlement = get().monthlySettlements.find(s => s.id === settlementId)
        if (!settlement) return undefined

        const { bills } = get()
        const settlementBills = bills.filter(b => settlement.billIds.includes(b.id))

        // 从 settlementBills 计算档口分账（与 getStallSettlements 同样的逻辑）
        const stallMap = new Map<string, StallSettlement>()
        settlementBills.forEach(bill => {
          if (bill.status !== 'success') return
          const existing = stallMap.get(bill.stallId)
          if (existing) {
            existing.orderCount += 1
            existing.totalAmount = round2(existing.totalAmount + bill.originalAmount)
            existing.subsidyAmount = round2(existing.subsidyAmount + bill.subsidyAmount)
            existing.personalAmount = round2(existing.personalAmount + bill.personalAmount)
          } else {
            stallMap.set(bill.stallId, {
              stallId: bill.stallId,
              stallName: bill.stallName,
              orderCount: 1,
              totalAmount: bill.originalAmount,
              subsidyAmount: bill.subsidyAmount,
              personalAmount: bill.personalAmount,
              period: settlement.period,
            })
          }
        })
        const stallSettlements = Array.from(stallMap.values()).sort(
          (a, b) => b.orderCount - a.orderCount
        )

        return { settlement, bills: settlementBills, stallSettlements }
      },

      // 根据账单实时计算档口分账
      getStallSettlements: (): StallSettlement[] => {
        const { bills, quota } = get()
        const map = new Map<string, StallSettlement>()

        bills.forEach(bill => {
          if (bill.status !== 'success') return
          const existing = map.get(bill.stallId)
          if (existing) {
            existing.orderCount += 1
            existing.totalAmount = round2(existing.totalAmount + bill.originalAmount)
            existing.subsidyAmount = round2(existing.subsidyAmount + bill.subsidyAmount)
            existing.personalAmount = round2(existing.personalAmount + bill.personalAmount)
          } else {
            map.set(bill.stallId, {
              stallId: bill.stallId,
              stallName: bill.stallName,
              orderCount: 1,
              totalAmount: bill.originalAmount,
              subsidyAmount: bill.subsidyAmount,
              personalAmount: bill.personalAmount,
              period: dayjs(quota.cycleStart).format('YYYY-MM'),
            })
          }
        })

        return Array.from(map.values()).sort((a, b) => b.orderCount - a.orderCount)
      },

      // 按额度周期统计本月概览
      getCycleQuotaStats: () => {
        const { quotaRecords, quota } = get()
        const start = dayjs(quota.cycleStart)
        const end = dayjs(quota.cycleEnd).endOf('day')

        const recordsInCycle = quotaRecords.filter(r => {
          const t = dayjs(r.createdAt)
          return t.isAfter(start.subtract(1, 'second')) && t.isBefore(end.add(1, 'second'))
        })

        // 排除 settlement 类型，只统计实际影响余额的记录
        const effectiveRecords = recordsInCycle.filter(r => r.type !== 'settlement')

        const grantTotal = round2(
          effectiveRecords.filter(r => r.type === 'grant').reduce((s, r) => s + r.amount, 0)
        )
        const consumeTotal = round2(
          Math.abs(effectiveRecords.filter(r => r.type === 'consume').reduce((s, r) => s + r.amount, 0))
        )
        const carryOverTotal = round2(
          effectiveRecords.filter(r => r.type === 'carry_over').reduce((s, r) => s + r.amount, 0)
        )
        const adjustTotal = round2(
          effectiveRecords.filter(r => r.type === 'adjust').reduce((s, r) => s + r.amount, 0)
        )

        return { grantTotal, consumeTotal, carryOverTotal, adjustTotal, recordsInCycle }
      },

      // 重新计算首页统计
      getHomeStats: (): HomeStats => {
        const { bills, quota } = get()
        const today = dayjs().format('YYYY-MM-DD')
        const start = dayjs(quota.cycleStart)
        const end = dayjs(quota.cycleEnd).endOf('day')

        const todayBills = bills.filter(b => dayjs(b.consumeTime).format('YYYY-MM-DD') === today && b.status === 'success')
        const cycleBills = bills.filter(b => {
          const t = dayjs(b.consumeTime)
          return t.isAfter(start.subtract(1, 'second')) && t.isBefore(end.add(1, 'second')) && b.status === 'success'
        })

        const todayConsume = round2(todayBills.reduce((s, b) => s + b.subsidyAmount, 0))
        const monthConsume = round2(cycleBills.reduce((s, b) => s + b.subsidyAmount, 0))
        const remainingDays = end.diff(dayjs(), 'day') + 1

        return {
          todayConsume,
          monthConsume,
          todayCount: todayBills.length,
          monthCount: cycleBills.length,
          remainingDays: Math.max(0, remainingDays),
        }
      },

      // 获取当前额度周期内每日消费统计
      getDailyStats: (): DailyConsumeStat[] => {
        const { bills, quota } = get()
        const start = dayjs(quota.cycleStart)
        const end = dayjs(quota.cycleEnd)
        const totalDays = end.diff(start, 'day') + 1

        const map = new Map<string, DailyConsumeStat>()

        // 先初始化所有日期
        for (let i = 0; i < totalDays; i++) {
          const d = start.add(i, 'day').format('YYYY-MM-DD')
          map.set(d, {
            date: d,
            billCount: 0,
            subsidyAmount: 0,
            personalAmount: 0,
            totalAmount: 0,
          })
        }

        // 再累加账单数据
        bills.forEach(bill => {
          if (bill.status !== 'success') return
          const d = dayjs(bill.consumeTime).format('YYYY-MM-DD')
          const stat = map.get(d)
          if (stat) {
            stat.billCount += 1
            stat.subsidyAmount = round2(stat.subsidyAmount + bill.subsidyAmount)
            stat.personalAmount = round2(stat.personalAmount + bill.personalAmount)
            stat.totalAmount = round2(stat.totalAmount + bill.originalAmount)
          }
        })

        return Array.from(map.values()).sort((a, b) =>
          new Date(a.date).getTime() - new Date(b.date).getTime()
        )
      },

      // 按日期获取账单
      getBillsByDate: (date: string): BillRecord[] => {
        const { bills } = get()
        return bills
          .filter(b => dayjs(b.consumeTime).format('YYYY-MM-DD') === date && b.status === 'success')
          .sort((a, b) => new Date(b.consumeTime).getTime() - new Date(a.consumeTime).getTime())
      },

      // 按日期获取档口汇总和时段汇总
      getDailySummaries: (date: string) => {
        const dayBills = get().getBillsByDate(date)

        // 按档口汇总
        const stallMap = new Map<string, DailyStallSummary>()
        // 按时段汇总
        const periodMap = new Map<MealPeriod, DailyPeriodSummary>()
        const periodNameMap: Record<MealPeriod, string> = {
          breakfast: '早餐',
          lunch: '午餐',
          dinner: '晚餐',
          other: '其他',
        }

        const getPeriod = (time: string): MealPeriod => {
          const hour = dayjs(time).hour()
          if (hour >= 6 && hour < 10) return 'breakfast'
          if (hour >= 10 && hour < 14) return 'lunch'
          if (hour >= 17 && hour < 21) return 'dinner'
          return 'other'
        }

        dayBills.forEach(bill => {
          // 档口
          const existingStall = stallMap.get(bill.stallId)
          if (existingStall) {
            existingStall.billCount += 1
            existingStall.totalAmount = round2(existingStall.totalAmount + bill.originalAmount)
            existingStall.subsidyAmount = round2(existingStall.subsidyAmount + bill.subsidyAmount)
            existingStall.personalAmount = round2(existingStall.personalAmount + bill.personalAmount)
          } else {
            stallMap.set(bill.stallId, {
              stallId: bill.stallId,
              stallName: bill.stallName,
              billCount: 1,
              totalAmount: bill.originalAmount,
              subsidyAmount: bill.subsidyAmount,
              personalAmount: bill.personalAmount,
            })
          }

          // 时段
          const period = getPeriod(bill.consumeTime)
          const existingPeriod = periodMap.get(period)
          if (existingPeriod) {
            existingPeriod.billCount += 1
            existingPeriod.totalAmount = round2(existingPeriod.totalAmount + bill.originalAmount)
            existingPeriod.subsidyAmount = round2(existingPeriod.subsidyAmount + bill.subsidyAmount)
            existingPeriod.personalAmount = round2(existingPeriod.personalAmount + bill.personalAmount)
          } else {
            periodMap.set(period, {
              period,
              periodName: periodNameMap[period],
              billCount: 1,
              totalAmount: bill.originalAmount,
              subsidyAmount: bill.subsidyAmount,
              personalAmount: bill.personalAmount,
            })
          }
        })

        const stalls = Array.from(stallMap.values()).sort(
          (a, b) => b.billCount - a.billCount
        )
        const periodOrder: MealPeriod[] = ['breakfast', 'lunch', 'dinner', 'other']
        const periods = periodOrder
          .map(p => periodMap.get(p))
          .filter(Boolean) as DailyPeriodSummary[]

        return { stalls, periods }
      },

      // 剩余额度是否低于阈值
      isQuotaBelowThreshold: (): boolean => {
        const { quota, alertConfig } = get()
        if (!alertConfig.enabled) return false
        return round2(quota.remainingQuota) <= round2(alertConfig.threshold)
      },

      // 更新预警配置
      updateAlertConfig: (config: Partial<QuotaAlertConfig>) => {
        const { alertConfig } = get()
        set({ alertConfig: { ...alertConfig, ...config } })
      },

      // 获取与当前额度周期对齐的日期（确保日期落在 cycleStart/End 之间）
      getCycleAlignedDate: () => {
        const state = get()
        const now = dayjs()
        const cycleStart = dayjs(state.quota.cycleStart)
        const cycleEnd = dayjs(state.quota.cycleEnd)

        let aligned = now
        if (now.isBefore(cycleStart, 'day')) {
          aligned = cycleStart
        } else if (now.isAfter(cycleEnd, 'day')) {
          aligned = cycleEnd
        }

        // 如果日期被对齐了，用中午12点作为消费时间；否则用真实时间
        if (!aligned.isSame(now, 'day')) {
          aligned = aligned.hour(12).minute(0).second(0)
        }
        return {
          dateStr: aligned.format('YYYY-MM-DD'),
          dateTimeStr: aligned.format('YYYY-MM-DD HH:mm:ss'),
        }
      },

      // 检查当前周期是否已结算
      hasCurrentCycleSettlement: (): boolean => {
        const { monthlySettlements, quota } = get()
        return monthlySettlements.some(
          s => s.cycleStart === quota.cycleStart && s.cycleEnd === quota.cycleEnd
        )
      },

      // 创建月度结算
      createMonthlySettlement: () => {
        const state = get()
        const { quota, bills, quotaRecords, user } = state

        if (state.hasCurrentCycleSettlement()) {
          return { success: false, message: '当前周期已结算，请勿重复操作' }
        }

        const nowStr = dayjs().format('YYYY-MM-DD HH:mm:ss')
        const start = dayjs(quota.cycleStart)
        const end = dayjs(quota.cycleEnd).endOf('day')

        // 1. 汇总周期内账单
        const cycleBills = bills.filter(b => {
          const t = dayjs(b.consumeTime)
          return t.isAfter(start.subtract(1, 'second')) && t.isBefore(end.add(1, 'second')) && b.status === 'success'
        })

        // 2. 调用已有的 getCycleQuotaStats 获取统计
        const cycleStats = state.getCycleQuotaStats()
        const { grantTotal, consumeTotal, carryOverTotal, adjustTotal } = cycleStats

        // 3. 计算个人支付总额
        const personalTotal = round2(cycleBills.reduce((s, b) => s + b.personalAmount, 0))

        // 4. 创建结算单
        const settlementId = genId('ms')
        const settlement: MonthlySettlement = {
          id: settlementId,
          employeeId: user.id,
          employeeName: user.name,
          period: start.format('YYYY-MM'),
          cycleStart: quota.cycleStart,
          cycleEnd: quota.cycleEnd,
          grantTotal,
          consumeTotal,
          carryOverTotal,
          adjustTotal,
          personalTotal,
          remainingQuota: round2(quota.remainingQuota),
          billCount: cycleBills.length,
          billIds: cycleBills.map(b => b.id),
          operator: '员工确认',
          status: 'confirmed',
          createdAt: nowStr,
          confirmedAt: nowStr,
        }

        // 5. 创建结算记录（不影响余额，仅作为标记）
        const settlementRecord: QuotaRecord = {
          id: genId('qr'),
          employeeId: user.id,
          type: 'settlement',
          typeName: '月度结算',
          amount: 0,
          balanceAfter: round2(quota.remainingQuota),
          reason: `${start.format('YYYY年MM月')}月度结算完成，共${cycleBills.length}笔账单`,
          relatedSettlementId: settlementId,
          createdAt: nowStr,
        }

        // 6. 更新状态
        set({
          monthlySettlements: [settlement, ...state.monthlySettlements],
          quotaRecords: [settlementRecord, ...state.quotaRecords],
        })

        console.log('[MealStore] 月度结算完成', {
          settlementId,
          period: settlement.period,
          billCount: cycleBills.length,
          grantTotal,
          consumeTotal,
          personalTotal,
        })

        return { success: true, settlement }
      },

      // 新增消费
      addConsume: ({ stallId, stallName, items }) => {
        const state = get()

        // 统一使用 getCycleAlignedDate()，确保账单日期、额度记录日期都落在周期内
        const { dateStr: alignedDateStr, dateTimeStr: alignedDateTimeStr } = state.getCycleAlignedDate()
        // 账单 consumeTime 用对齐后的日期时间；额度记录 createdAt 也用对齐后的，保证统计口径一致
        const unifiedDateTime = alignedDateTimeStr

        // 1. 组装菜品明细
        const consumeItems: ConsumeItem[] = items.map(it => ({
          id: genId('ci'),
          name: it.dishName,
          price: it.price,
          quantity: it.quantity,
          amount: round2(it.price * it.quantity),
        }))

        // 2. 计算原价
        const originalAmount = round2(consumeItems.reduce((s, it) => s + it.amount, 0))
        if (originalAmount <= 0) {
          return { success: false, message: '请选择菜品' }
        }

        const rules = state.pricingRules

        // 3. 起步价/封顶价 -> 得到用于餐补计算的金额（actualAmount）
        const { actualAmount, ruleApplied, ruleNote } = calculateActualAmount(originalAmount, rules)

        // 4. 超过封顶价的部分，必须由个人承担
        const overMax = Math.max(0, round2(originalAmount - rules.maximumPrice))

        // 5. 计算餐补可支付的金额：取 min(actualAmount, 剩余额度)
        const remainingBefore = round2(state.quota.remainingQuota)
        const { subsidyAmount, personalAmount, paymentMethod } = calculateSubsidy(actualAmount, remainingBefore)

        // 6. 总个人支付 = 超过封顶部分 + 额度不足部分
        //   但需要注意：额度不足时 actualAmount 中不能覆盖的部分，也是个人付
        //   但封顶价计算出的 personalAmount 在这里已经 = max(0, actualAmount - remaining)
        //   所以 总个人支付 = overMax + personalAmount
        //   但 originalAmount = subsidyAmount + (overMax + personalAmount) 需要成立吗？
        //   以 37 元为例：original=37, actual=30, overMax=7。若剩余额度够，则 subsidy=30, personal=0 -> 总个人=7，original=30+7 ✓
        //   如果剩 10 元：subsidy=10, personal=20(=30-10)，总个人=7+20=27，10+27=37 ✓
        const finalPersonalAmount = round2(overMax + personalAmount)

        // 个人支付拆分
        const personalBreakdown = {
          overMaximum: overMax,
          insufficientQuota: round2(personalAmount),
        }

        // 最终的支付方式（综合看）
        let finalPaymentMethod: BillRecord['paymentMethod']
        if (subsidyAmount > 0 && finalPersonalAmount > 0) {
          finalPaymentMethod = 'mixed'
        } else if (subsidyAmount > 0) {
          finalPaymentMethod = 'quota'
        } else {
          finalPaymentMethod = 'personal'
        }

        // 组装 pricingRuleNote
        let finalRuleNote = ruleNote
        if (ruleApplied === 'maximum') {
          finalRuleNote = `超过封顶价¥${rules.maximumPrice.toFixed(2)}，超出¥${overMax.toFixed(2)}由个人承担`
        } else if (ruleApplied === 'minimum') {
          finalRuleNote = `低于起步价¥${rules.minimumPrice.toFixed(2)}，按起步价计算餐补`
        }

        // 7. 创建账单
        const billId = genId('b')
        const bill: BillRecord = {
          id: billId,
          employeeId: state.user.id,
          employeeName: state.user.name,
          stallId,
          stallName,
          billNo: genBillNo(),
          consumeTime: unifiedDateTime,
          items: consumeItems,
          originalAmount,
          actualAmount,
          subsidyAmount,
          personalAmount: finalPersonalAmount,
          personalBreakdown,
          pricingRuleApplied: ruleApplied,
          pricingRuleNote: finalRuleNote || undefined,
          paymentMethod: finalPaymentMethod,
          status: 'success',
          createdAt: unifiedDateTime,
        }

        // 8. 创建额度记录（只有有餐补抵扣时才记录）—— 日期也用对齐后的 unifiedDateTime
        const newQuotaRecords = [...state.quotaRecords]
        const newRemaining = round2(remainingBefore - subsidyAmount)

        if (subsidyAmount > 0) {
          const qr: QuotaRecord = {
            id: genId('qr'),
            employeeId: state.user.id,
            type: 'consume',
            typeName: '消费扣除',
            amount: round2(-subsidyAmount),
            balanceAfter: newRemaining,
            reason: `${stallName}消费${ruleApplied !== 'none' ? '（' + (ruleApplied === 'minimum' ? '起步价' : '封顶价') + '）' : ''}`,
            relatedBillId: billId,
            createdAt: unifiedDateTime,
          }
          newQuotaRecords.unshift(qr)
        }

        // 9. 更新账户
        const newUsed = round2(state.quota.usedQuota + subsidyAmount)
        const newQuota: QuotaAccount = {
          ...state.quota,
          usedQuota: newUsed,
          remainingQuota: newRemaining,
          lastUpdated: unifiedDateTime,
        }

        const newBills = [bill, ...state.bills]

        set({
          bills: newBills,
          quotaRecords: newQuotaRecords,
          quota: newQuota,
          stats: get().getHomeStats(),
        })

        console.log('[MealStore] 新增消费成功', {
          billId,
          originalAmount,
          subsidyAmount,
          personalAmount: finalPersonalAmount,
          newRemaining,
        })

        return { success: true, bill }
      },
    }),
    {
      name: 'meal-store',
      storage: createJSONStorage(() => taroStorage),
      partialize: state => ({
        quota: state.quota,
        bills: state.bills,
        quotaRecords: state.quotaRecords,
        stats: state.stats,
        monthlySettlements: state.monthlySettlements,
        alertConfig: state.alertConfig,
      }),
      onRehydrateStorage: () => state => {
        console.log('[MealStore] 持久化数据已恢复')
        // 恢复后重新计算 stats，确保首页展示正确
        if (state) {
          state.stats = state.getHomeStats()
        }
      },
    }
  )
)

export default useMealStore
