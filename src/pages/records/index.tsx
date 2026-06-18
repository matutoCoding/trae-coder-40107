import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView, Input } from '@tarojs/components'
import Taro, { navigateTo } from '@tarojs/taro'
import useMealStore from '@/store/useMealStore'
import RecordItem from '@/components/RecordItem'
import { formatMoney } from '@/utils/calculator'
import { formatDate, formatMonthDay } from '@/utils/format'
import styles from './index.module.scss'

type TabType = 'quota' | 'level'
type PeriodFilter = 'all' | 'current' | 'settlement' | 'grant' | 'consume'

const RecordsPage: React.FC = () => {
  const { quotaRecords, levelChangeRecords, levelChangeRules, getCycleQuotaStats, quota } = useMealStore()

  const handleRecordClick = (record) => {
    if (record.type === 'settlement' && record.relatedSettlementId) {
      navigateTo({
        url: `/pages/settlement-detail/index?id=${record.relatedSettlementId}`,
      })
    } else if (record.type === 'consume' && record.relatedBillId) {
      navigateTo({
        url: `/pages/bill-detail/index?id=${record.relatedBillId}`,
      })
    }
  }
  const [activeTab, setActiveTab] = useState<TabType>('quota')
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all')
  const [searchText, setSearchText] = useState('')

  const sortedQuotaRecords = useMemo(() => {
    return [...quotaRecords].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )
  }, [quotaRecords])

  const cycleStartMs = useMemo(() => new Date(quota.cycleStart).getTime(), [quota.cycleStart])
  const cycleEndMs = useMemo(() => new Date(quota.cycleEnd).getTime() + 86400000 - 1, [quota.cycleEnd])

  const filteredQuotaRecords = useMemo(() => {
    let list = sortedQuotaRecords
    if (periodFilter !== 'all') {
      if (periodFilter === 'current') {
        list = list.filter(r => {
          const t = new Date(r.createdAt).getTime()
          return t >= cycleStartMs && t <= cycleEndMs
        })
      } else {
        list = list.filter(r => r.type === periodFilter)
      }
    }
    if (searchText.trim()) {
      const kw = searchText.trim().toLowerCase()
      list = list.filter(r => {
        return (
          r.title?.toLowerCase().includes(kw) ||
          r.description?.toLowerCase().includes(kw) ||
          r.type?.toLowerCase().includes(kw) ||
          String(r.amount).includes(kw)
        )
      })
    }
    return list
  }, [sortedQuotaRecords, periodFilter, searchText, cycleStartMs, cycleEndMs])

  const sortedLevelRecords = useMemo(() => {
    return [...levelChangeRecords].sort(
      (a, b) => new Date(b.effectiveDate).getTime() - new Date(a.effectiveDate).getTime()
    )
  }, [levelChangeRecords])

  const filteredLevelRecords = useMemo(() => {
    if (!searchText.trim()) return sortedLevelRecords
    const kw = searchText.trim().toLowerCase()
    return sortedLevelRecords.filter(r =>
      r.fromLevelName?.toLowerCase().includes(kw) ||
      r.toLevelName?.toLowerCase().includes(kw) ||
      r.reason?.toLowerCase().includes(kw)
    )
  }, [sortedLevelRecords, searchText])

  const cycleStats = useMemo(() => getCycleQuotaStats(), [getCycleQuotaStats])
  const { grantTotal, consumeTotal, carryOverTotal, adjustTotal } = cycleStats

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab)
    setPeriodFilter('all')
  }

  const periodFilters: { key: PeriodFilter; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'current', label: '本周期' },
    { key: 'settlement', label: '结算' },
    { key: 'grant', label: '发放' },
    { key: 'consume', label: '消费' },
  ]

  return (
    <ScrollView
      className={styles.recordsPage}
      scrollY
      refresherEnabled
      onRefresherRefresh={() => {
        setTimeout(() => Taro.stopPullDownRefresh(), 1000)
      }}
    >
      <View className={styles.tabBar}>
        <View className={styles.tabInner}>
          <View
            className={`${styles.tabItem} ${activeTab === 'quota' ? styles.active : ''}`}
            onClick={() => handleTabChange('quota')}
          >
            <Text>额度记录</Text>
          </View>
          <View
            className={`${styles.tabItem} ${activeTab === 'level' ? styles.active : ''}`}
            onClick={() => handleTabChange('level')}
          >
            <Text>等级变更</Text>
          </View>
        </View>
      </View>

      {activeTab === 'quota' && (
        <>
          <View className={styles.infoBanner}>
            <Text className={styles.infoIcon}>💡</Text>
            <View className={styles.infoContent}>
              <Text>每月1日自动发放当月餐补额度，等级变更时额度按规则结转。</Text>
            </View>
          </View>

          <View className={styles.searchRow}>
            <View className={styles.searchBox}>
              <Text className={styles.searchIcon}>🔍</Text>
              <Input
                className={styles.searchInput}
                placeholder="搜索类型、金额、描述..."
                value={searchText}
                onInput={(e) => setSearchText(e.detail.value)}
              />
              {searchText && (
                <Text className={styles.searchClear} onClick={() => setSearchText('')}>×</Text>
              )}
            </View>
          </View>

          <ScrollView className={styles.filterScroll} scrollX>
            <View className={styles.filterList}>
              {periodFilters.map(f => (
                <View
                  key={f.key}
                  className={periodFilter === f.key ? styles.filterActive : styles.filter}
                  onClick={() => setPeriodFilter(f.key)}
                >
                  <Text>{f.label}</Text>
                </View>
              ))}
            </View>
          </ScrollView>

          <View className={styles.overviewCard}>
            <View className={styles.overviewHeader}>
              <Text className={styles.overviewTitle}>本周期概览</Text>
              <Text className={styles.overviewRange}>
                {formatMonthDay(quota.cycleStart)} - {formatMonthDay(quota.cycleEnd)}
              </Text>
            </View>
            <View className={styles.overviewGrid}>
              <View className={styles.overviewItem}>
                <Text className={styles.overviewValue} style={{ color: '#00B42A' }}>
                  +{formatMoney(grantTotal)}
                </Text>
                <Text className={styles.overviewLabel}>发放</Text>
              </View>
              <View className={styles.overviewItem}>
                <Text className={styles.overviewValue} style={{ color: '#F53F3F' }}>
                  -{formatMoney(consumeTotal)}
                </Text>
                <Text className={styles.overviewLabel}>消费</Text>
              </View>
              <View className={styles.overviewItem}>
                <Text className={styles.overviewValue} style={{ color: carryOverTotal >= 0 ? '#00B42A' : '#F53F3F' }}>
                  {carryOverTotal >= 0 ? '+' : ''}{formatMoney(carryOverTotal)}
                </Text>
                <Text className={styles.overviewLabel}>结转</Text>
              </View>
              {adjustTotal !== 0 && (
                <View className={styles.overviewItem}>
                  <Text className={styles.overviewValue} style={{ color: adjustTotal >= 0 ? '#165DFF' : '#F53F3F' }}>
                    {adjustTotal >= 0 ? '+' : ''}{formatMoney(adjustTotal)}
                  </Text>
                  <Text className={styles.overviewLabel}>调整</Text>
                </View>
              )}
            </View>
          </View>

          <View className={styles.sectionHeader}>
            <Text>全部记录</Text>
            <Text className={styles.summaryInfo}>
              共 {filteredQuotaRecords.length} 条
              {(periodFilter !== 'all' || searchText) && ` / ${sortedQuotaRecords.length}`}
            </Text>
          </View>

          <View className={styles.recordList}>
            {filteredQuotaRecords.length > 0 ? (
              <View className={styles.recordSection}>
                {filteredQuotaRecords.map(record => (
                  <View
                    key={record.id}
                    className={(record.type === 'settlement' || record.type === 'consume') && styles.clickable}
                    onClick={() => handleRecordClick(record)}
                  >
                    <RecordItem type="quota" record={record} />
                  </View>
                ))}
              </View>
            ) : (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>📝</Text>
                <Text className={styles.emptyText}>暂无额度变更记录</Text>
              </View>
            )}
          </View>
        </>
      )}

      {activeTab === 'level' && (
        <>
          <View className={styles.infoBanner}>
            <Text className={styles.infoIcon}>📜</Text>
            <View className={styles.infoContent}>
              <Text>
                升级：剩余额度按{Math.round(levelChangeRules.upgradeCarryOverRatio * 100)}%结转
                {levelChangeRules.clearOnDowngrade ? '；降级：剩余额度清零' : `；降级：剩余额度按${Math.round(levelChangeRules.downgradeCarryOverRatio * 100)}%结转`}
              </Text>
            </View>
          </View>

          <View className={styles.searchRow}>
            <View className={styles.searchBox}>
              <Text className={styles.searchIcon}>🔍</Text>
              <Input
                className={styles.searchInput}
                placeholder="搜索等级、变更原因..."
                value={searchText}
                onInput={(e) => setSearchText(e.detail.value)}
              />
              {searchText && (
                <Text className={styles.searchClear} onClick={() => setSearchText('')}>×</Text>
              )}
            </View>
          </View>

          <View className={styles.sectionHeader}>
            <Text>全部变更</Text>
            <Text className={styles.summaryInfo}>
              共 {filteredLevelRecords.length} 次
              {searchText && ` / ${sortedLevelRecords.length}`}
            </Text>
          </View>

          <View className={styles.recordList}>
            {filteredLevelRecords.length > 0 ? (
              <View className={styles.recordSection}>
                {filteredLevelRecords.map(record => (
                  <RecordItem key={record.id} type="level" levelRecord={record} />
                ))}
              </View>
            ) : (
              <View className={styles.emptyState}>
                <Text className={styles.emptyIcon}>🏆</Text>
                <Text className={styles.emptyText}>暂无等级变更记录</Text>
              </View>
            )}
          </View>
        </>
      )}
    </ScrollView>
  )
}

export default RecordsPage
