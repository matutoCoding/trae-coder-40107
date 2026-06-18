import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView, Button } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import classnames from 'classnames'
import useMealStore from '@/store/useMealStore'
import BillItem from '@/components/BillItem'
import { formatMoney, calculateActualAmount, calculateSubsidy } from '@/utils/calculator'
import { formatDate, formatMonthDay } from '@/utils/format'
import type { BillRecord, DailyConsumeStat } from '@/types'
import styles from './index.module.scss'

type TabType = 'consume' | 'settlement'
type FilterType = 'all' | 'minimum' | 'maximum'
type ViewType = 'list' | 'calendar'

interface SelectedDish {
  dishId: string
  dishName: string
  price: number
  quantity: number
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}

const BillsPage: React.FC = () => {
  const {
    bills,
    quota,
    stallDishes,
    pricingRules,
    alertConfig,
    getStallSettlements,
    addConsume,
    getDailyStats,
    getBillsByDate,
    getDailySummaries,
    getCycleQuotaStats,
    createMonthlySettlement,
    hasCurrentCycleSettlement,
    isQuotaBelowThreshold,
  } = useMealStore()

  const [activeTab, setActiveTab] = useState<TabType>('consume')
  const [filterType, setFilterType] = useState<FilterType>('all')
  const [showSheet, setShowSheet] = useState(false)
  const [activeStallId, setActiveStallId] = useState(stallDishes[0]?.id || '')
  const [selectedMap, setSelectedMap] = useState<Record<string, SelectedDish>>({})
  const [submitting, setSubmitting] = useState(false)
  const [viewType, setViewType] = useState<ViewType>('list')
  const [selectedDate, setSelectedDate] = useState<string | null>(null)
  const [showSettlementModal, setShowSettlementModal] = useState(false)
  const [settling, setSettling] = useState(false)

  useDidShow(() => {
    // 每次进入页面刷新一下计算型数据
  })

  const activeStall = useMemo(
    () => stallDishes.find(s => s.id === activeStallId),
    [stallDishes, activeStallId]
  )

  const selectedList = useMemo(
    () => Object.values(selectedMap).filter(it => it.quantity > 0),
    [selectedMap]
  )

  const originalAmount = useMemo(() => {
    return round2(selectedList.reduce((s, it) => s + it.price * it.quantity, 0))
  }, [selectedList])

  const pricingPreview = useMemo(() => {
    if (originalAmount <= 0) {
      return {
        actualAmount: 0,
        ruleApplied: 'none' as const,
        ruleNote: '',
        subsidyAmount: 0,
        personalAmount: 0,
        overMax: 0,
      }
    }
    const { actualAmount, ruleApplied, ruleNote } = calculateActualAmount(originalAmount, pricingRules)
    const overMax = Math.max(0, round2(originalAmount - pricingRules.maximumPrice))
    const { subsidyAmount, personalAmount } = calculateSubsidy(actualAmount, quota.remainingQuota)
    const finalPersonal = round2(overMax + personalAmount)
    return {
      actualAmount,
      ruleApplied,
      ruleNote,
      subsidyAmount,
      personalAmount: finalPersonal,
      overMax,
    }
  }, [originalAmount, pricingRules, quota.remainingQuota])

  const filteredBills = useMemo(() => {
    let result = [...bills]

    if (filterType === 'minimum') {
      result = result.filter(bill => bill.pricingRuleApplied === 'minimum')
    } else if (filterType === 'maximum') {
      result = result.filter(bill => bill.pricingRuleApplied === 'maximum')
    }

    return result.sort((a, b) =>
      new Date(b.consumeTime).getTime() - new Date(a.consumeTime).getTime()
    )
  }, [bills, filterType])

  const groupedBills = useMemo(() => {
    const groups: Record<string, BillRecord[]> = {}
    filteredBills.forEach(bill => {
      const date = formatDate(bill.consumeTime)
      if (!groups[date]) {
        groups[date] = []
      }
      groups[date].push(bill)
    })
    return groups
  }, [filteredBills])

  const cycleBills = useMemo(() => {
    const start = new Date(quota.cycleStart).getTime()
    const end = new Date(quota.cycleEnd).getTime() + 24 * 3600 * 1000 - 1
    return bills.filter(b => {
      const t = new Date(b.consumeTime).getTime()
      return t >= start && t <= end && b.status === 'success'
    })
  }, [bills, quota.cycleStart, quota.cycleEnd])

  const monthTotal = useMemo(
    () => cycleBills.reduce((sum, bill) => sum + bill.subsidyAmount, 0),
    [cycleBills]
  )
  const monthCount = cycleBills.length
  const personalTotal = useMemo(
    () => cycleBills.reduce((sum, bill) => sum + bill.personalAmount, 0),
    [cycleBills]
  )

  const stallSettlements = useMemo(() => getStallSettlements(), [getStallSettlements, bills])
  const dailyStats = useMemo(() => getDailyStats(), [getDailyStats, bills])
  const cycleStats = useMemo(() => getCycleQuotaStats(), [getCycleQuotaStats])
  const settled = useMemo(() => hasCurrentCycleSettlement(), [hasCurrentCycleSettlement, bills])

  const selectedDateBills = useMemo(() => {
    if (!selectedDate) return []
    return getBillsByDate(selectedDate)
  }, [selectedDate, getBillsByDate, bills])

  const selectedDateSummaries = useMemo(() => {
    if (!selectedDate) return { stalls: [], periods: [] }
    return getDailySummaries(selectedDate)
  }, [selectedDate, getDailySummaries, bills])

  const quotaLow = useMemo(() => isQuotaBelowThreshold(), [isQuotaBelowThreshold, bills, quota])

  const openSheet = () => {
    setSelectedMap({})
    setActiveStallId(stallDishes[0]?.id || '')
    setShowSheet(true)
  }

  const closeSheet = () => {
    setShowSheet(false)
  }

  const handleQtyChange = (dishId: string, dishName: string, price: number, delta: number) => {
    setSelectedMap(prev => {
      const current = prev[dishId] || { dishId, dishName, price, quantity: 0 }
      const nextQty = Math.max(0, current.quantity + delta)
      if (nextQty <= 0) {
        const next = { ...prev }
        delete next[dishId]
        return next
      }
      return {
        ...prev,
        [dishId]: { ...current, quantity: nextQty },
      }
    })
  }

  const handleSubmit = async () => {
    if (selectedList.length === 0 || !activeStall) {
      Taro.showToast({ title: '请选择菜品', icon: 'none' })
      return
    }
    setSubmitting(true)
    try {
      const items = selectedList.map(it => ({
        dishId: it.dishId,
        dishName: it.dishName,
        price: it.price,
        quantity: it.quantity,
      }))
      const result = addConsume({
        stallId: activeStall.id,
        stallName: activeStall.name,
        items,
      })
      if (result.success) {
        Taro.showToast({ title: '下单成功', icon: 'success' })
        setShowSheet(false)
        setSelectedMap({})
      } else {
        Taro.showToast({ title: result.message || '提交失败', icon: 'none' })
      }
    } catch (e) {
      console.error('[BillsPage] 提交失败', e)
      Taro.showToast({ title: '提交失败，请重试', icon: 'none' })
    } finally {
      setSubmitting(false)
    }
  }

  const handleDateClick = (stat: DailyConsumeStat) => {
    if (stat.billCount > 0) {
      setSelectedDate(stat.date)
    }
  }

  const closeDateDetail = () => {
    setSelectedDate(null)
  }

  const handleSettle = async () => {
    if (settled) {
      Taro.showToast({ title: '当前周期已结算', icon: 'none' })
      return
    }
    setSettling(true)
    try {
      const result = createMonthlySettlement()
      if (result.success) {
        Taro.showToast({ title: '结算成功', icon: 'success' })
        setShowSettlementModal(false)
      } else {
        Taro.showToast({ title: result.message || '结算失败', icon: 'none' })
      }
    } catch (e) {
      console.error('[BillsPage] 结算失败', e)
      Taro.showToast({ title: '结算失败，请重试', icon: 'none' })
    } finally {
      setSettling(false)
    }
  }

  const getWeekday = (dateStr: string): string => {
    const weekdays = ['日', '一', '二', '三', '四', '五', '六']
    const d = new Date(dateStr)
    return weekdays[d.getDay()]
  }

  return (
    <View style={{ minHeight: '100vh', position: 'relative' }}>
      <ScrollView
        className={styles.billsPage}
        scrollY
        refresherEnabled
        onRefresherRefresh={() => {
          setTimeout(() => Taro.stopPullDownRefresh(), 800)
        }}
      >
        <View className={styles.statsSection}>
          <Text className={styles.statsTitle}>本周期消费总额</Text>
          <View className={styles.statsAmount}>
            ¥{monthTotal.toFixed(2)}
            <Text className={styles.unit}>元</Text>
          </View>
          <View className={styles.statsRow}>
            <View className={styles.statItem}>
              <Text className={styles.statItemLabel}>用餐次数</Text>
              <Text className={styles.statItemValue}>{monthCount} 次</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statItemLabel}>个人支付</Text>
              <Text className={styles.statItemValue}>¥{personalTotal.toFixed(2)}</Text>
            </View>
            <View className={styles.statItem}>
              <Text className={styles.statItemLabel}>剩余额度</Text>
              <Text className={styles.statItemValue}>¥{quota.remainingQuota.toFixed(2)}</Text>
            </View>
          </View>
        </View>

        <View className={styles.tabBar}>
          <View
            className={`${styles.tabItem} ${activeTab === 'consume' ? styles.active : ''}`}
            onClick={() => setActiveTab('consume')}
          >
            <Text>消费明细</Text>
          </View>
          <View
            className={`${styles.tabItem} ${activeTab === 'settlement' ? styles.active : ''}`}
            onClick={() => setActiveTab('settlement')}
          >
            <Text>档口分账</Text>
          </View>
        </View>

        {activeTab === 'consume' && (
          <>
            <View className={styles.filterBar}>
              <View className={styles.filterLeft}>
                <View className={styles.dateSelector}>
                  <Text>
                    {formatMonthDay(quota.cycleStart)} - {formatMonthDay(quota.cycleEnd)}
                  </Text>
                </View>
              </View>
              <View className={styles.filterRight}>
                <View className={styles.viewToggle}>
                  <View
                    className={classnames(styles.viewToggleBtn, viewType === 'list' && styles.active)}
                    onClick={() => setViewType('list')}
                  >
                    <Text>📋 列表</Text>
                  </View>
                  <View
                    className={classnames(styles.viewToggleBtn, viewType === 'calendar' && styles.active)}
                    onClick={() => setViewType('calendar')}
                  >
                    <Text>📅 日历</Text>
                  </View>
                </View>
              </View>
            </View>

            {!settled && (
              <View className={styles.settleBar} onClick={() => setShowSettlementModal(true)}>
                <Text className={styles.settleIcon}>💰</Text>
                <Text className={styles.settleText}>月末结算</Text>
                <Text className={styles.settleArrow}>›</Text>
              </View>
            )}

            {settled && (
              <View className={styles.settledBar}>
                <Text className={styles.settleIcon}>✅</Text>
                <Text className={styles.settleText}>本周期已结算</Text>
              </View>
            )}

            {viewType === 'list' && (
              <>
                <View className={styles.filterTags}>
                  <View
                    className={`${styles.filterTag} ${filterType === 'all' ? styles.active : ''}`}
                    onClick={() => setFilterType('all')}
                  >
                    <Text>全部</Text>
                  </View>
                  <View
                    className={`${styles.filterTag} ${filterType === 'minimum' ? styles.active : ''}`}
                    onClick={() => setFilterType('minimum')}
                  >
                    <Text>起步价</Text>
                  </View>
                  <View
                    className={`${styles.filterTag} ${filterType === 'maximum' ? styles.active : ''}`}
                    onClick={() => setFilterType('maximum')}
                  >
                    <Text>封顶价</Text>
                  </View>
                </View>

                <View style={{ paddingTop: '16rpx' }}>
                  {Object.keys(groupedBills).length > 0 ? (
                    Object.entries(groupedBills).map(([date, dayBills]) => (
                      <View key={date}>
                        <View className={styles.sectionTitle}>
                          <Text>{formatMonthDay(date)} 周{getWeekday(date)}</Text>
                          <Text className={styles.sectionDate}>
                            共{dayBills.length}笔 · ¥
                            {dayBills.reduce((s, b) => s + b.subsidyAmount, 0).toFixed(2)}
                          </Text>
                        </View>
                        <View className={styles.billList}>
                          {dayBills.map(bill => (
                            <BillItem key={bill.id} bill={bill} />
                          ))}
                        </View>
                      </View>
                    ))
                  ) : (
                    <View className={styles.emptyState}>
                      <Text className={styles.emptyIcon}>📭</Text>
                      <Text className={styles.emptyText}>暂无消费记录</Text>
                    </View>
                  )}
                </View>
              </>
            )}

            {viewType === 'calendar' && (
              <View className={styles.calendarSection}>
                <View className={styles.calendarHeader}>
                  <Text className={styles.calendarMonth}>
                    {new Date(quota.cycleStart).getMonth() + 1}月消费日历
                  </Text>
                  <View className={styles.calendarLegend}>
                    <View className={styles.legendItem}>
                      <View className={styles.legendDot} />
                      <Text className={styles.legendText}>有消费</Text>
                    </View>
                  </View>
                </View>

                <View className={styles.calendarWeekRow}>
                  {['日', '一', '二', '三', '四', '五', '六'].map(w => (
                    <View key={w} className={styles.calendarWeekDay}>
                      <Text>{w}</Text>
                    </View>
                  ))}
                </View>

                <View className={styles.calendarGrid}>
                  {dailyStats.map(stat => {
                    const day = new Date(stat.date).getDate()
                    const hasBills = stat.billCount > 0
                    const isSelected = selectedDate === stat.date
                    return (
                      <View
                        key={stat.date}
                        className={classnames(
                          styles.calendarDay,
                          hasBills && styles.hasBills,
                          isSelected && styles.selected
                        )}
                        onClick={() => handleDateClick(stat)}
                      >
                        <Text className={styles.calendarDayNum}>{day}</Text>
                        {hasBills && (
                          <View className={styles.calendarDayAmounts}>
                            <View className={styles.calAmtRow}>
                              <View className={styles.calAmtDot} />
                              <Text className={styles.calAmtText}>
                                ¥{stat.subsidyAmount.toFixed(0)}
                              </Text>
                            </View>
                            <View className={styles.calAmtRow}>
                              <View className={classnames(styles.calAmtDot, styles.personal)} />
                              <Text
                                className={classnames(
                                  styles.calAmtText,
                                  stat.personalAmount === 0 && styles.zeroAmt
                                )}
                              >
                                ¥{stat.personalAmount.toFixed(0)}
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    )
                  })}
                </View>

                <View className={styles.calendarSummary}>
                  <View className={styles.calendarSumItem}>
                    <Text className={styles.calendarSumLabel}>总餐补</Text>
                    <Text className={styles.calendarSumValue}>¥{cycleStats.consumeTotal.toFixed(2)}</Text>
                  </View>
                  <View className={styles.calendarSumItem}>
                    <Text className={styles.calendarSumLabel}>总个人</Text>
                    <Text className={styles.calendarSumValue}>¥{personalTotal.toFixed(2)}</Text>
                  </View>
                  <View className={styles.calendarSumItem}>
                    <Text className={styles.calendarSumLabel}>总天数</Text>
                    <Text className={styles.calendarSumValue}>
                      {dailyStats.filter(s => s.billCount > 0).length} 天
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </>
        )}

        {activeTab === 'settlement' && (
          <View style={{ paddingTop: '32rpx' }}>
            {stallSettlements.length > 0 ? (
              stallSettlements.map(stall => (
                <View key={stall.stallId} className={styles.stallSection}>
                  <View className={styles.stallHeader}>
                    <Text className={styles.stallName}>{stall.stallName}</Text>
                    <Text className={styles.stallAmount}>¥{stall.totalAmount.toFixed(2)}</Text>
                  </View>
                  <View className={styles.stallStats}>
                    <View className={styles.stallStat}>
                      <Text className={styles.stallStatValue}>{stall.orderCount}</Text>
                      <Text className={styles.stallStatLabel}>订单数</Text>
                    </View>
                    <View className={styles.stallStat}>
                      <Text className={styles.stallStatValue}>¥{stall.subsidyAmount.toFixed(2)}</Text>
                      <Text className={styles.stallStatLabel}>餐补补贴</Text>
                    </View>
                    <View className={styles.stallStat}>
                      <Text className={styles.stallStatValue}>¥{stall.personalAmount.toFixed(2)}</Text>
                      <Text className={styles.stallStatLabel}>个人支付</Text>
                    </View>
                  </View>
                </View>
              ))
            ) : (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📊</Text>
                <Text className={styles.emptyText}>暂无分账数据</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      <View className={styles.fab} onClick={openSheet}>
        <Text className={styles.fabIcon}>+</Text>
      </View>

      {showSheet && (
        <View className={styles.mask} onClick={closeSheet}>
          <View className={styles.sheet} onClick={e => e.stopPropagation()}>
            <View className={styles.sheetHeader}>
              <Text className={styles.sheetTitle}>新增消费</Text>
              <Text className={styles.sheetClose} onClick={closeSheet}>
                ×
              </Text>
            </View>

            <ScrollView className={styles.sheetBody} scrollY>
              <View className={styles.stallTabs}>
                {stallDishes.map(stall => (
                  <View
                    key={stall.id}
                    className={classnames(
                      styles.stallTab,
                      activeStallId === stall.id && styles.active
                    )}
                    onClick={() => setActiveStallId(stall.id)}
                  >
                    <Text>{stall.name}</Text>
                  </View>
                ))}
              </View>

              <View className={styles.dishList}>
                {activeStall?.dishes?.length > 0 ? (
                  activeStall.dishes.map(dish => {
                    const qty = selectedMap[dish.id]?.quantity || 0
                    return (
                      <View key={dish.id} className={styles.dishItem}>
                        <View className={styles.dishInfo}>
                          <Text className={styles.dishName}>{dish.name}</Text>
                          <Text className={styles.dishPrice}>¥{dish.price.toFixed(2)}</Text>
                        </View>
                        <View className={styles.qtyControl}>
                          {qty > 0 && (
                            <View
                              className={styles.qtyBtn}
                              onClick={() => handleQtyChange(dish.id, dish.name, dish.price, -1)}
                            >
                              <Text>−</Text>
                            </View>
                          )}
                          {qty > 0 && <Text className={styles.qtyNum}>{qty}</Text>}
                          <View
                            className={classnames(styles.qtyBtn, styles.primary)}
                            onClick={() => handleQtyChange(dish.id, dish.name, dish.price, 1)}
                          >
                            <Text>+</Text>
                          </View>
                        </View>
                      </View>
                    )
                  })
                ) : (
                  <View className={styles.emptyDish}>
                    <Text>该档口暂无菜品</Text>
                  </View>
                )}
              </View>
            </ScrollView>

            <View className={styles.sheetFooter}>
              <View className={styles.summaryRow}>
                <Text className={styles.summaryLabel}>已选 {selectedList.length} 样 / 合计</Text>
                <Text className={styles.summaryValue}>
                  <Text className={styles.highlight}>¥{originalAmount.toFixed(2)}</Text>
                </Text>
              </View>

              {selectedList.length > 0 && (
                <>
                  {pricingPreview.ruleApplied === 'minimum' && (
                    <View className={styles.breakdown}>
                      <View className={styles.breakdownItem}>
                        <Text>⚠️ {pricingPreview.ruleNote}</Text>
                      </View>
                    </View>
                  )}
                  {pricingPreview.ruleApplied === 'maximum' && (
                    <View className={styles.breakdown}>
                      <View className={styles.breakdownItem}>
                        <Text>ℹ️ {pricingPreview.ruleNote}</Text>
                      </View>
                    </View>
                  )}

                  <View className={styles.previewCard}>
                    <View className={styles.previewRow}>
                      <View className={styles.previewLabelWrap}>
                        <View className={classnames(styles.previewDot, styles.primary)} />
                        <Text className={styles.previewLabel}>本次餐补</Text>
                      </View>
                      <Text className={classnames(styles.previewValue, styles.primary)}>
                        -¥{pricingPreview.subsidyAmount.toFixed(2)}
                      </Text>
                    </View>
                    <View className={styles.previewRow}>
                      <View className={styles.previewLabelWrap}>
                        <View className={classnames(styles.previewDot, styles.yellow)} />
                        <Text className={styles.previewLabel}>个人支付</Text>
                      </View>
                      <Text className={classnames(styles.previewValue, styles.yellow)}>
                        ¥{pricingPreview.personalAmount.toFixed(2)}
                      </Text>
                    </View>
                    <View className={styles.previewDivider} />
                    <View className={styles.previewRow}>
                      <View className={styles.previewLabelWrap}>
                        <View className={classnames(styles.previewDot, styles.green)} />
                        <Text className={styles.previewLabel}>下单后余额</Text>
                      </View>
                      <Text className={classnames(
                        styles.previewValue,
                        styles.bold,
                        round2(quota.remainingQuota - pricingPreview.subsidyAmount) < alertConfig.threshold
                          && styles.danger
                      )}>
                        ¥{round2(quota.remainingQuota - pricingPreview.subsidyAmount).toFixed(2)}
                      </Text>
                    </View>
                  </View>

                  {alertConfig.enabled &&
                    round2(quota.remainingQuota - pricingPreview.subsidyAmount) < alertConfig.threshold &&
                    !quotaLow && (
                      <View className={classnames(styles.alertBox, styles.dangerBg)}>
                        <Text className={styles.alertIcon}>🚨</Text>
                        <Text className={styles.alertText}>
                          下单后余额 ¥{round2(quota.remainingQuota - pricingPreview.subsidyAmount).toFixed(2)}
                          将跌破预警阈值 ¥{alertConfig.threshold.toFixed(2)}
                        </Text>
                      </View>
                    )}
                </>
              )}

              {quotaLow && selectedList.length > 0 && (
                <View className={styles.alertBox}>
                  <Text className={styles.alertIcon}>⚠️</Text>
                  <Text className={styles.alertText}>
                    剩余额度仅剩 ¥{quota.remainingQuota.toFixed(2)}，已低于预警阈值 ¥{alertConfig.threshold.toFixed(2)}
                  </Text>
                </View>
              )}

              {alertConfig.warnOnLargeOrder &&
                originalAmount >= alertConfig.largeOrderThreshold &&
                selectedList.length > 0 && (
                  <View className={classnames(styles.alertBox, styles.warn)}>
                    <Text className={styles.alertIcon}>💡</Text>
                    <Text className={styles.alertText}>
                      本笔合计 ¥{originalAmount.toFixed(2)}，个人需支付 ¥{pricingPreview.personalAmount.toFixed(2)}
                      {pricingPreview.overMax > 0 && `（含超封顶 ¥${pricingPreview.overMax.toFixed(2)}）`}
                    </Text>
                  </View>
                )}

              <Button
                className={styles.submitBtn}
                disabled={selectedList.length === 0 || submitting}
                onClick={handleSubmit}
              >
                {submitting ? '提交中...' : '确认下单'}
              </Button>
            </View>
          </View>
        </View>
      )}

      {selectedDate && (
        <View className={styles.mask} onClick={closeDateDetail}>
          <View className={styles.dateDetailSheet} onClick={e => e.stopPropagation()}>
            <View className={styles.sheetHeader}>
              <Text className={styles.sheetTitle}>
                {formatMonthDay(selectedDate)} 消费明细
              </Text>
              <Text className={styles.sheetClose} onClick={closeDateDetail}>
                ×
              </Text>
            </View>

            <ScrollView className={styles.sheetBody}>
              {selectedDateBills.length > 0 ? (
                <>
                  {selectedDateSummaries.periods.length > 0 && (
                    <View className={styles.daySumCard}>
                      <Text className={styles.daySumTitle}>按时段汇总</Text>
                      {selectedDateSummaries.periods.map(p => (
                        <View key={p.period} className={styles.daySumRow}>
                          <View className={styles.daySumLeft}>
                            <Text className={styles.daySumName}>{p.periodName}</Text>
                            <Text className={styles.daySumCount}>{p.billCount} 笔</Text>
                          </View>
                          <View className={styles.daySumRight}>
                            <Text className={styles.daySumSubsidy}>
                              补¥{p.subsidyAmount.toFixed(2)}
                            </Text>
                            {p.personalAmount > 0 && (
                              <Text className={styles.daySumPersonal}>
                                自¥{p.personalAmount.toFixed(2)}
                              </Text>
                            )}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  {selectedDateSummaries.stalls.length > 0 && (
                    <View className={styles.daySumCard}>
                      <Text className={styles.daySumTitle}>按档口汇总</Text>
                      {selectedDateSummaries.stalls.map(s => (
                        <View key={s.stallId} className={styles.daySumRow}>
                          <View className={styles.daySumLeft}>
                            <Text className={styles.daySumName}>{s.stallName}</Text>
                            <Text className={styles.daySumCount}>{s.billCount} 笔</Text>
                          </View>
                          <View className={styles.daySumRight}>
                            <Text className={styles.daySumSubsidy}>
                              补¥{s.subsidyAmount.toFixed(2)}
                            </Text>
                            {s.personalAmount > 0 && (
                              <Text className={styles.daySumPersonal}>
                                自¥{s.personalAmount.toFixed(2)}
                              </Text>
                            )}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}

                  <View className={styles.daySumCard}>
                    <Text className={styles.daySumTitle}>账单列表</Text>
                  </View>
                  <View className={styles.billList}>
                    {selectedDateBills.map(bill => (
                      <BillItem key={bill.id} bill={bill} />
                    ))}
                  </View>
                </>
              ) : (
                <View className={styles.emptyState}>
                  <Text className={styles.emptyIcon}>📭</Text>
                  <Text className={styles.emptyText}>当日暂无消费记录</Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      )}

      {showSettlementModal && (
        <View className={styles.mask} onClick={() => setShowSettlementModal(false)}>
          <View className={styles.modal} onClick={e => e.stopPropagation()}>
            <View className={styles.modalHeader}>
              <Text className={styles.modalTitle}>月末结算确认</Text>
            </View>

            <View className={styles.modalBody}>
              <Text className={styles.modalPeriod}>
                结算周期：{formatDate(quota.cycleStart)} 至 {formatDate(quota.cycleEnd)}
              </Text>

              <View className={styles.modalItem}>
                <Text className={styles.modalLabel}>额度发放</Text>
                <Text className={styles.modalValue} style={{ color: '#00B42A' }}>
                  +¥{cycleStats.grantTotal.toFixed(2)}
                </Text>
              </View>
              <View className={styles.modalItem}>
                <Text className={styles.modalLabel}>餐补消费</Text>
                <Text className={styles.modalValue} style={{ color: '#F53F3F' }}>
                  -¥{cycleStats.consumeTotal.toFixed(2)}
                </Text>
              </View>
              <View className={styles.modalItem}>
                <Text className={styles.modalLabel}>结转金额</Text>
                <Text className={styles.modalValue} style={{ color: cycleStats.carryOverTotal >= 0 ? '#00B42A' : '#F53F3F' }}>
                  {cycleStats.carryOverTotal >= 0 ? '+' : ''}¥{cycleStats.carryOverTotal.toFixed(2)}
                </Text>
              </View>
              <View className={styles.modalItem}>
                <Text className={styles.modalLabel}>额度调整</Text>
                <Text className={styles.modalValue} style={{ color: cycleStats.adjustTotal >= 0 ? '#00B42A' : '#F53F3F' }}>
                  {cycleStats.adjustTotal >= 0 ? '+' : ''}¥{cycleStats.adjustTotal.toFixed(2)}
                </Text>
              </View>
              <View className={styles.modalItem}>
                <Text className={styles.modalLabel}>个人支付合计</Text>
                <Text className={styles.modalValue}>¥{personalTotal.toFixed(2)}</Text>
              </View>
              <View className={styles.modalItem}>
                <Text className={styles.modalLabel}>账单笔数</Text>
                <Text className={styles.modalValue}>{monthCount} 笔</Text>
              </View>

              <View className={styles.modalDivider} />

              <View className={styles.modalItem}>
                <Text className={styles.modalLabel}>剩余额度</Text>
                <Text className={styles.modalValue} style={{ color: '#0FC6C2', fontSize: '40rpx', fontWeight: 'bold' }}>
                  ¥{quota.remainingQuota.toFixed(2)}
                </Text>
              </View>

              <Text className={styles.modalTip}>
                确认结算后将生成结算记录，记录页可查。结算后仍可继续消费。
              </Text>
            </View>

            <View className={styles.modalFooter}>
              <View className={styles.modalCancel} onClick={() => setShowSettlementModal(false)}>
                <Text>取消</Text>
              </View>
              <View
                className={classnames(styles.modalConfirm, settling && styles.disabled)}
                onClick={!settling ? handleSettle : undefined}
              >
                <Text>{settling ? '结算中...' : '确认结算'}</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default BillsPage
