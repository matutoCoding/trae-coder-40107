import React, { useMemo, useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import useMealStore, { getMealPeriod } from '@/store/useMealStore'
import BillItem from '@/components/BillItem'
import { formatDate, formatMonthDay } from '@/utils/format'
import styles from './index.module.scss'
import { DailyPeriodSummary, DailyStallSummary } from '@/types'

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

type ReconcileMode = 'stall' | 'date' | 'period'

const SettlementDetailPage: React.FC = () => {
  const router = useRouter()
  const settlementId = router.params.id
  const { getSettlementDetails } = useMealStore()

  const [reconcileMode, setReconcileMode] = useState<ReconcileMode>('stall')
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const data = useMemo(() => {
    return settlementId ? getSettlementDetails(settlementId) : undefined
  }, [settlementId, getSettlementDetails])

  const toggleExpand = (key: string) => {
    setExpanded(prev => ({ ...prev, [key]: !prev[key] }))
  }

  if (!data) {
    return (
      <View className={styles.page}>
        <View className={styles.empty}>
          <Text className={styles.emptyIcon}>📭</Text>
          <Text className={styles.emptyText}>结算记录不存在</Text>
        </View>
      </View>
    )
  }

  const { settlement, bills, stallSettlements } = data

  const dateGroups = useMemo(() => {
    const map = new Map<string, { date: string; bills: typeof bills; subsidyAmount: number; personalAmount: number; totalAmount: number }>()
    bills.forEach(b => {
      const d = b.consumeTime.slice(0, 10)
      let g = map.get(d)
      if (!g) {
        g = { date: d, bills: [], subsidyAmount: 0, personalAmount: 0, totalAmount: 0 }
        map.set(d, g)
      }
      g.bills.push(b)
      g.subsidyAmount = round2(g.subsidyAmount + b.subsidyAmount)
      g.personalAmount = round2(g.personalAmount + b.personalAmount)
      g.totalAmount = round2(g.totalAmount + b.totalAmount)
    })
    return Array.from(map.values()).sort((a, b) => a.date.localeCompare(b.date))
  }, [bills])

  const periodGroups = useMemo(() => {
    const map = new Map<string, DailyPeriodSummary & { bills: typeof bills }>()
    bills.forEach(b => {
      const p = getMealPeriod(b.consumeTime)
      let g = map.get(p.period)
      if (!g) {
        g = { period: p.period, periodName: p.periodName, billCount: 0, subsidyAmount: 0, personalAmount: 0, bills: [] }
        map.set(p.period, g)
      }
      g.bills.push(b)
      g.billCount++
      g.subsidyAmount = round2(g.subsidyAmount + b.subsidyAmount)
      g.personalAmount = round2(g.personalAmount + b.personalAmount)
    })
    const order: DailyPeriodSummary["period"][] = ['breakfast', 'lunch', 'dinner', 'other']
    return order.map(k => map.get(k)).filter(Boolean) as (DailyPeriodSummary & { bills: typeof bills })[]
  }, [bills])

  const handleCopySummary = () => {
    const lines: string[] = []
    lines.push(`【${settlement.period} 餐补结算单】`)
    lines.push(`周期：${settlement.cycleStart.slice(0, 10)} 至 ${settlement.cycleEnd.slice(0, 10)}`)
    lines.push('')
    lines.push('—— 汇总 ——')
    lines.push(`额度发放：+¥${settlement.grantTotal.toFixed(2)}`)
    lines.push(`结转金额：${settlement.carryOverTotal >= 0 ? '+' : ''}¥${settlement.carryOverTotal.toFixed(2)}`)
    if (settlement.adjustTotal !== 0) {
      lines.push(`额度调整：${settlement.adjustTotal >= 0 ? '+' : ''}¥${settlement.adjustTotal.toFixed(2)}`)
    }
    lines.push(`餐补消费：-¥${settlement.consumeTotal.toFixed(2)}`)
    lines.push(`个人支付：¥${settlement.personalTotal.toFixed(2)}`)
    lines.push(`账单笔数：${settlement.billCount} 笔`)
    lines.push(`剩余额度：¥${settlement.remainingQuota.toFixed(2)}`)
    lines.push('')
    lines.push('—— 档口分账 ——')
    stallSettlements.forEach(s => {
      lines.push(`${s.stallName}：订单${s.orderCount}笔 合计¥${s.totalAmount.toFixed(2)}（补¥${s.subsidyAmount.toFixed(2)} / 自¥${s.personalAmount.toFixed(2)}）`)
    })
    lines.push('')
    lines.push(`确认人：${settlement.operator || '系统'} | 确认时间：${settlement.confirmedAt.slice(0, 10)}`)
    const text = lines.join('\n')
    Taro.setClipboardData({
      data: text,
      success: () => Taro.showToast({ title: '摘要已复制', icon: 'success' }),
    })
  }

  return (
    <ScrollView className={styles.page} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerBadge}>月度结算</Text>
        <Text className={styles.headerPeriod}>{settlement.period}</Text>
        <Text className={styles.headerRange}>
          {formatDate(settlement.cycleStart)} - {formatDate(settlement.cycleEnd)}
        </Text>
        <View className={styles.remaining}>
          <Text className={styles.remainingLabel}>结算后剩余额度</Text>
          <View className={styles.remainingValue}>
            <Text className={styles.unit}>¥</Text>
            {settlement.remainingQuota.toFixed(2)}
          </View>
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.cardTitle}>结算汇总</Text>

        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>额度发放</Text>
          <Text className={styles.summaryValue} style={{ color: '#00B42A' }}>
            +¥{settlement.grantTotal.toFixed(2)}
          </Text>
        </View>

        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>结转金额</Text>
          <Text
            className={styles.summaryValue}
            style={{ color: settlement.carryOverTotal >= 0 ? '#00B42A' : '#F53F3F' }}
          >
            {settlement.carryOverTotal >= 0 ? '+' : ''}¥{settlement.carryOverTotal.toFixed(2)}
          </Text>
        </View>

        {settlement.adjustTotal !== 0 && (
          <View className={styles.summaryRow}>
            <Text className={styles.summaryLabel}>额度调整</Text>
            <Text
              className={styles.summaryValue}
              style={{ color: settlement.adjustTotal >= 0 ? '#00B42A' : '#F53F3F' }}
            >
              {settlement.adjustTotal >= 0 ? '+' : ''}¥{settlement.adjustTotal.toFixed(2)}
            </Text>
          </View>
        )}

        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>餐补消费</Text>
          <Text className={styles.summaryValue} style={{ color: '#F53F3F' }}>
            -¥{settlement.consumeTotal.toFixed(2)}
          </Text>
        </View>

        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>个人支付合计</Text>
          <Text className={styles.summaryValue}>¥{settlement.personalTotal.toFixed(2)}</Text>
        </View>

        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>账单笔数</Text>
          <Text className={styles.summaryValue}>{settlement.billCount} 笔</Text>
        </View>

        <View className={styles.divider} />

        <View className={styles.totalRow}>
          <Text className={styles.totalLabel}>剩余额度</Text>
          <Text className={styles.totalValue}>¥{settlement.remainingQuota.toFixed(2)}</Text>
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.cardTitle}>档口汇总</Text>
        {stallSettlements.length > 0 ? (
          stallSettlements.map(stall => (
            <View key={stall.stallId} className={styles.stallCard}>
              <View className={styles.stallHeader}>
                <Text className={styles.stallName}>{stall.stallName}</Text>
                <Text className={styles.stallTotal}>¥{stall.totalAmount.toFixed(2)}</Text>
              </View>
              <View className={styles.stallStats}>
                <View className={styles.stallStat}>
                  <Text className={styles.stallStatVal}>{stall.orderCount}</Text>
                  <Text className={styles.stallStatLabel}>订单</Text>
                </View>
                <View className={styles.stallStat}>
                  <Text className={styles.stallStatVal} style={{ color: '#0FC6C2' }}>
                    ¥{stall.subsidyAmount.toFixed(2)}
                  </Text>
                  <Text className={styles.stallStatLabel}>餐补</Text>
                </View>
                <View className={styles.stallStat}>
                  <Text className={styles.stallStatVal} style={{ color: '#F7BA1E' }}>
                    ¥{stall.personalAmount.toFixed(2)}
                  </Text>
                  <Text className={styles.stallStatLabel}>个人</Text>
                </View>
              </View>
            </View>
          ))
        ) : (
          <View className={styles.emptySmall}>
            <Text>暂无档口数据</Text>
          </View>
        )}
      </View>

      <View className={styles.card}>
        <View className={styles.cardHeader}>
          <Text className={styles.cardTitle}>对账视图</Text>
          <View className={styles.reconcileActions}>
            <View className={styles.copyBtn} onClick={handleCopySummary}>
              <Text>📋 复制摘要</Text>
            </View>
          </View>
        </View>

        <View className={styles.tabBar}>
          {[
            { key: 'stall', label: '按档口' },
            { key: 'date', label: '按日期' },
            { key: 'period', label: '按时段' },
          ].map(tab => (
            <View
              key={tab.key}
              className={reconcileMode === tab.key ? styles.tabActive : styles.tab}
              onClick={() => setReconcileMode(tab.key as ReconcileMode)}
            >
              <Text>{tab.label}</Text>
            </View>
          ))}
        </View>

        {reconcileMode === 'stall' && stallSettlements.length > 0 && (
          <View className={styles.reconcileList}>
            {stallSettlements.map(s => {
              const key = `stall-${s.stallId}`
              const stallBills = bills.filter(b => b.stallId === s.stallId)
              const isOpen = expanded[key]
              return (
                <View key={s.stallId} className={styles.reconcileItem}>
                  <View className={styles.reconcileHead} onClick={() => toggleExpand(key)}>
                    <View className={styles.reconcileLeft}>
                      <Text className={styles.reconcileName}>{s.stallName}</Text>
                      <Text className={styles.reconcileCount}>{s.orderCount} 笔</Text>
                    </View>
                    <View className={styles.reconcileRight}>
                      <Text className={styles.reconcileSub}>补¥{s.subsidyAmount.toFixed(2)}</Text>
                      {s.personalAmount > 0 && (
                        <Text className={styles.reconcilePer}>自¥{s.personalAmount.toFixed(2)}</Text>
                      )}
                      <Text className={styles.reconcileArrow}>{isOpen ? '▲' : '▼'}</Text>
                    </View>
                  </View>
                  <View className={styles.reconcileRow}>
                    <Text className={styles.reconcileRowLabel}>合计</Text>
                    <Text className={styles.reconcileRowValue}>¥{s.totalAmount.toFixed(2)}</Text>
                  </View>
                  {isOpen && stallBills.length > 0 && (
                    <View className={styles.reconcileBills}>
                      {stallBills.map(b => (
                        <BillItem key={b.id} bill={b} />
                      ))}
                    </View>
                  )}
                </View>
              )
            })}
          </View>
        )}

        {reconcileMode === 'date' && dateGroups.length > 0 && (
          <View className={styles.reconcileList}>
            {dateGroups.map(g => {
              const key = `date-${g.date}`
              const isOpen = expanded[key]
              return (
                <View key={g.date} className={styles.reconcileItem}>
                  <View className={styles.reconcileHead} onClick={() => toggleExpand(key)}>
                    <View className={styles.reconcileLeft}>
                      <Text className={styles.reconcileName}>{formatMonthDay(g.date)}</Text>
                      <Text className={styles.reconcileCount}>{g.bills.length} 笔</Text>
                    </View>
                    <View className={styles.reconcileRight}>
                      <Text className={styles.reconcileSub}>补¥{g.subsidyAmount.toFixed(2)}</Text>
                      {g.personalAmount > 0 && (
                        <Text className={styles.reconcilePer}>自¥{g.personalAmount.toFixed(2)}</Text>
                      )}
                      <Text className={styles.reconcileArrow}>{isOpen ? '▲' : '▼'}</Text>
                    </View>
                  </View>
                  <View className={styles.reconcileRow}>
                    <Text className={styles.reconcileRowLabel}>合计</Text>
                    <Text className={styles.reconcileRowValue}>¥{g.totalAmount.toFixed(2)}</Text>
                  </View>
                  {isOpen && g.bills.length > 0 && (
                    <View className={styles.reconcileBills}>
                      {g.bills.map(b => (
                        <BillItem key={b.id} bill={b} />
                      ))}
                    </View>
                  )}
                </View>
              )
            })}
          </View>
        )}

        {reconcileMode === 'period' && periodGroups.length > 0 && (
          <View className={styles.reconcileList}>
            {periodGroups.map(p => {
              const key = `period-${p.period}`
              const isOpen = expanded[key]
              const total = round2(p.subsidyAmount + p.personalAmount)
              return (
                <View key={p.period} className={styles.reconcileItem}>
                  <View className={styles.reconcileHead} onClick={() => toggleExpand(key)}>
                    <View className={styles.reconcileLeft}>
                      <Text className={styles.reconcileName}>{p.periodName}</Text>
                      <Text className={styles.reconcileCount}>{p.billCount} 笔</Text>
                    </View>
                    <View className={styles.reconcileRight}>
                      <Text className={styles.reconcileSub}>补¥{p.subsidyAmount.toFixed(2)}</Text>
                      {p.personalAmount > 0 && (
                        <Text className={styles.reconcilePer}>自¥{p.personalAmount.toFixed(2)}</Text>
                      )}
                      <Text className={styles.reconcileArrow}>{isOpen ? '▲' : '▼'}</Text>
                    </View>
                  </View>
                  <View className={styles.reconcileRow}>
                    <Text className={styles.reconcileRowLabel}>合计</Text>
                    <Text className={styles.reconcileRowValue}>¥{total.toFixed(2)}</Text>
                  </View>
                  {isOpen && p.bills.length > 0 && (
                    <View className={styles.reconcileBills}>
                      {p.bills.map(b => (
                        <BillItem key={b.id} bill={b} />
                      ))}
                    </View>
                  )}
                </View>
              )
            })}
          </View>
        )}
      </View>

      <View className={styles.card}>
        <View className={styles.cardHeader}>
          <Text className={styles.cardTitle}>账单明细</Text>
          <Text className={styles.cardSub}>共 {bills.length} 笔</Text>
        </View>
        {bills.length > 0 ? (
          <View className={styles.billList}>
            {bills.map(bill => (
              <BillItem key={bill.id} bill={bill} />
            ))}
          </View>
        ) : (
          <View className={styles.emptySmall}>
            <Text>暂无账单</Text>
          </View>
        )}
      </View>

      <View className={styles.meta}>
        <Text className={styles.metaText}>确认人：{settlement.operator || '系统'}</Text>
        <Text className={styles.metaText}>确认时间：{formatDate(settlement.confirmedAt)}</Text>
      </View>
    </ScrollView>
  )
}

export default SettlementDetailPage
