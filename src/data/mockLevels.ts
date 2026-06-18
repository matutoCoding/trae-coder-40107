import type { LevelConfig, PricingRules, LevelChangeRules } from '@/types'

// 等级配置
export const levelConfigs: LevelConfig[] = [
  {
    level: 'normal',
    name: '普通员工',
    monthlyQuota: 300,
    color: '#86909c',
    description: '新入职员工及基础员工',
    privileges: [
      '每月餐补额度 300 元',
      '支持档口消费结算',
      '消费账单查询',
    ],
  },
  {
    level: 'bronze',
    name: '青铜员工',
    monthlyQuota: 500,
    color: '#d68e51',
    description: '入职满1年或基层管理',
    privileges: [
      '每月餐补额度 500 元',
      '支持档口消费结算',
      '消费账单查询',
      '等级变更额度按80%结转',
    ],
  },
  {
    level: 'silver',
    name: '白银员工',
    monthlyQuota: 800,
    color: '#c0c4cc',
    description: '入职满3年或中层管理',
    privileges: [
      '每月餐补额度 800 元',
      '支持档口消费结算',
      '消费账单查询',
      '等级变更额度按90%结转',
      '优先体验新档口',
    ],
  },
  {
    level: 'gold',
    name: '黄金员工',
    monthlyQuota: 1200,
    color: '#ffb400',
    description: '核心员工或高层管理',
    privileges: [
      '每月餐补额度 1200 元',
      '支持档口消费结算',
      '消费账单查询',
      '等级变更额度全额结转',
      '优先体验新档口',
      '专属就餐通道',
    ],
  },
]

// 计费规则
export const pricingRules: PricingRules = {
  minimumPrice: 5,
  maximumPrice: 30,
  minimumPriceNote: '单次消费低于5元时，按5元起步价计算餐补',
  maximumPriceNote: '单次消费超过30元时，超出部分由个人承担',
  effectiveDate: '2024-01-01',
  updateTime: '2024-01-01 00:00:00',
}

// 升降级规则
export const levelChangeRules: LevelChangeRules = {
  upgradeCarryOverRatio: 1,
  downgradeCarryOverRatio: 0.5,
  clearOnDowngrade: false,
  description:
    '升级时剩余额度全额结转至新等级；降级时剩余额度按50%结转，剩余部分清零。每月1日统一发放当月额度。',
}

// 档口列表
export const stallList = [
  { id: 's1', name: '中餐一厅', type: '中餐' },
  { id: 's2', name: '中餐二厅', type: '中餐' },
  { id: 's3', name: '西餐档口', type: '西餐' },
  { id: 's4', name: '面食档口', type: '面食' },
  { id: 's5', name: '快餐档口', type: '快餐' },
  { id: 's6', name: '轻食沙拉', type: '轻食' },
]
