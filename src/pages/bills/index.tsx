import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import useMealStore from '@/store/useMealStore'
import BillItem from '@/components/BillItem'
import { formatMoney } from '@/utils/calculator'
import { formatDate, formatMonthDay, getMonthRange } from '@/utils/format'
import type { BillRecord } from '@/types'
import styles from './index.module.scss'

type TabType = 'consume' | 'settlement'
type FilterType = 'all' | 'minimum' | 'maximum'

const BillsPage: React.FC = () => {
  const { bills, stallSettlements, quota } = useMealStore()
  const [activeTab, setActiveTab] = useState<TabType>('consume')
  const [filterType, setFilterType] = useState<FilterType>('all')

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

  const monthTotal = useMemo(() => {
    return bills.reduce((sum, bill) => sum + bill.subsidyAmount, 0)
  }, [bills])

  const monthCount = bills.length
  const personalTotal = useMemo(() => {
    return bills.reduce((sum, bill) => sum + bill.personalAmount, 0)
  }, [bills])

  const handleFilterChange = (type: FilterType) => {
    setFilterType(type)
  }

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab)
  }

  const { start, end } = getMonthRange()

  return (
    <ScrollView
      className={styles.billsPage}
      scrollY
      refresherEnabled
      onRefresherRefresh={() => {
        setTimeout(() => Taro.stopPullDownRefresh(), 1000)
      }}
    >
      <View className={styles.statsSection}>
        <Text className={styles.statsTitle}>本月消费总额</Text>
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
          onClick={() => handleTabChange('consume')}
        >
          <Text>消费明细</Text>
        </View>
        <View
          className={`${styles.tabItem} ${activeTab === 'settlement' ? styles.active : ''}`}
          onClick={() => handleTabChange('settlement')}
        >
          <Text>档口分账</Text>
        </View>
      </View>

      {activeTab === 'consume' && (
        <>
          <View className={styles.filterBar}>
            <View className={styles.filterLeft}>
              <View className={styles.dateSelector}>
                <Text>{formatMonthDay(start)} - {formatMonthDay(end)}</Text>
              </View>
            </View>
          </View>

          <View className={styles.filterTags}>
            <View
              className={`${styles.filterTag} ${filterType === 'all' ? styles.active : ''}`}
              onClick={() => handleFilterChange('all')}
            >
              <Text>全部</Text>
            </View>
            <View
              className={`${styles.filterTag} ${filterType === 'minimum' ? styles.active : ''}`}
              onClick={() => handleFilterChange('minimum')}
            >
              <Text>起步价</Text>
            </View>
            <View
              className={`${styles.filterTag} ${filterType === 'maximum' ? styles.active : ''}`}
              onClick={() => handleFilterChange('maximum')}
            >
              <Text>封顶价</Text>
            </View>
          </View>

          <View style={{ paddingTop: '16rpx' }}>
            {Object.keys(groupedBills).length > 0 ? (
              Object.entries(groupedBills).map(([date, dayBills]) => (
                <View key={date}>
                  <View className={styles.sectionTitle}>
                    <Text>{formatMonthDay(date)}</Text>
                    <Text className={styles.sectionDate}>
                      共{dayBills.length}笔 · ¥{dayBills.reduce((s, b) => s + b.subsidyAmount, 0).toFixed(2)}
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

      {activeTab === 'settlement' && (
        <View style={{ paddingTop: '32rpx' }}>
          {stallSettlements.map(stall => (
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
          ))}
        </View>
      )}
    </ScrollView>
  )
}

export default BillsPage
