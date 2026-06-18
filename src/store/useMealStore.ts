import { create } from 'zustand'
import type {
  EmployeeInfo,
  QuotaAccount,
  BillRecord,
  QuotaRecord,
  LevelChangeRecord,
  HomeStats,
  StallSettlement,
} from '@/types'
import { currentUser, userQuota, homeStats } from '@/data/mockUser'
import { billList, stallSettlements } from '@/data/mockBills'
import { quotaRecords, levelChangeRecords } from '@/data/mockRecords'
import { levelConfigs, pricingRules, levelChangeRules } from '@/data/mockLevels'

interface MealState {
  user: EmployeeInfo
  quota: QuotaAccount
  stats: HomeStats
  bills: BillRecord[]
  quotaRecords: QuotaRecord[]
  levelChangeRecords: LevelChangeRecord[]
  stallSettlements: StallSettlement[]
  levelConfigs: typeof levelConfigs
  pricingRules: typeof pricingRules
  levelChangeRules: typeof levelChangeRules

  getBillById: (id: string) => BillRecord | undefined
  refreshData: () => void
}

const useMealStore = create<MealState>((set, get) => ({
  user: currentUser,
  quota: userQuota,
  stats: homeStats,
  bills: billList,
  quotaRecords,
  levelChangeRecords,
  stallSettlements,
  levelConfigs,
  pricingRules,
  levelChangeRules,

  getBillById: (id: string) => {
    return get().bills.find(bill => bill.id === id)
  },

  refreshData: () => {
    console.log('[MealStore] 刷新数据')
  },
}))

export default useMealStore
