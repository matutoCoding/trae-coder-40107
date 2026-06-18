import type { PricingRules, EmployeeLevel, LevelConfig } from '@/types'
import { levelConfigs } from '@/data/mockLevels'

// 计算实际消费金额（应用起步价和封顶价规则）
export function calculateActualAmount(
  originalAmount: number,
  rules: PricingRules
): {
  actualAmount: number
  ruleApplied: 'none' | 'minimum' | 'maximum' | 'both'
  ruleNote: string
} {
  let actualAmount = originalAmount
  let ruleApplied: 'none' | 'minimum' | 'maximum' | 'both' = 'none'
  let ruleNote = ''

  if (originalAmount < rules.minimumPrice) {
    actualAmount = rules.minimumPrice
    ruleApplied = 'minimum'
    ruleNote = `低于起步价¥${rules.minimumPrice.toFixed(2)}，按起步价计费`
  } else if (originalAmount > rules.maximumPrice) {
    actualAmount = rules.maximumPrice
    ruleApplied = 'maximum'
    ruleNote = `超过封顶价¥${rules.maximumPrice.toFixed(2)}，超出部分由个人承担`
  } else {
    ruleNote = '在正常价格区间内'
  }

  return { actualAmount, ruleApplied, ruleNote }
}

// 计算餐补补贴金额和个人支付金额
export function calculateSubsidy(
  actualAmount: number,
  remainingQuota: number
): {
  subsidyAmount: number
  personalAmount: number
  paymentMethod: 'quota' | 'mixed' | 'personal'
} {
  if (remainingQuota >= actualAmount) {
    return {
      subsidyAmount: actualAmount,
      personalAmount: 0,
      paymentMethod: 'quota',
    }
  } else if (remainingQuota > 0) {
    return {
      subsidyAmount: remainingQuota,
      personalAmount: actualAmount - remainingQuota,
      paymentMethod: 'mixed',
    }
  } else {
    return {
      subsidyAmount: 0,
      personalAmount: actualAmount,
      paymentMethod: 'personal',
    }
  }
}

// 计算升降级额度结转
export function calculateCarryOver(
  currentRemaining: number,
  oldLevel: EmployeeLevel,
  newLevel: EmployeeLevel,
  isUpgrade: boolean,
  upgradeRatio: number,
  downgradeRatio: number,
  clearOnDowngrade: boolean
): {
  carryOverAmount: number
  ratio: number
  clearedAmount: number
} {
  if (!isUpgrade && clearOnDowngrade) {
    return {
      carryOverAmount: 0,
      ratio: 0,
      clearedAmount: currentRemaining,
    }
  }

  const ratio = isUpgrade ? upgradeRatio : downgradeRatio
  const carryOverAmount = Math.round(currentRemaining * ratio * 100) / 100
  const clearedAmount = Math.round((currentRemaining - carryOverAmount) * 100) / 100

  return { carryOverAmount, ratio, clearedAmount }
}

// 获取等级配置
export function getLevelConfig(level: EmployeeLevel): LevelConfig | undefined {
  return levelConfigs.find(item => item.level === level)
}

// 获取等级名称
export function getLevelName(level: EmployeeLevel): string {
  const config = getLevelConfig(level)
  return config?.name || '未知等级'
}

// 获取等级颜色
export function getLevelColor(level: EmployeeLevel): string {
  const config = getLevelConfig(level)
  return config?.color || '#86909c'
}

// 格式化金额（保留两位小数）
export function formatAmount(amount: number): string {
  return amount.toFixed(2)
}

// 格式化金额带符号
export function formatAmountWithSign(amount: number): string {
  const sign = amount >= 0 ? '+' : ''
  return `${sign}${amount.toFixed(2)}`
}

// 格式化金额带人民币符号
export function formatMoney(amount: number): string {
  return `¥${amount.toFixed(2)}`
}

// 百分比格式化
export function formatPercent(ratio: number): string {
  return `${Math.round(ratio * 100)}%`
}
