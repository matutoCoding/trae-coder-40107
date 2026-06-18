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
  levelConfigs: typeof levelConfigs
  pricingRules: typeof pricingRules
  levelChangeRules: typeof levelChangeRules
  stallList: typeof stallList
  stallDishes: StallWithDishes[]

  getBillById: (id: string) => BillRecord | undefined

  getStallSettlements: () => StallSettlement[]

  getCycleQuotaStats: () => {
    grantTotal: number
    consumeTotal: number
    carryOverTotal: number
    adjustTotal: number
    recordsInCycle: QuotaRecord[]
  }

  getHomeStats: () => HomeStats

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
      levelConfigs,
      pricingRules,
      levelChangeRules,
      stallList,
      stallDishes,

      getBillById: (id: string) => {
        return get().bills.find(bill => bill.id === id)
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

        const grantTotal = round2(
          recordsInCycle.filter(r => r.type === 'grant').reduce((s, r) => s + r.amount, 0)
        )
        const consumeTotal = round2(
          Math.abs(recordsInCycle.filter(r => r.type === 'consume').reduce((s, r) => s + r.amount, 0))
        )
        const carryOverTotal = round2(
          recordsInCycle.filter(r => r.type === 'carry_over').reduce((s, r) => s + r.amount, 0)
        )
        const adjustTotal = round2(
          recordsInCycle.filter(r => r.type === 'adjust').reduce((s, r) => s + r.amount, 0)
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

      // 新增消费
      addConsume: ({ stallId, stallName, items }) => {
        const nowStr = dayjs().format('YYYY-MM-DD HH:mm:ss')
        const now = new Date().getTime()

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

        const state = get()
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
          consumeTime: nowStr,
          items: consumeItems,
          originalAmount,
          actualAmount,
          subsidyAmount,
          personalAmount: finalPersonalAmount,
          pricingRuleApplied: ruleApplied,
          pricingRuleNote: finalRuleNote || undefined,
          paymentMethod: finalPaymentMethod,
          status: 'success',
          createdAt: nowStr,
        }

        // 8. 创建额度记录（只有有餐补抵扣时才记录）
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
            createdAt: nowStr,
          }
          newQuotaRecords.unshift(qr)
        }

        // 9. 更新账户
        const newUsed = round2(state.quota.usedQuota + subsidyAmount)
        const newQuota: QuotaAccount = {
          ...state.quota,
          usedQuota: newUsed,
          remainingQuota: newRemaining,
          lastUpdated: nowStr,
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
