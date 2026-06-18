import React, { useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import useMealStore from '@/store/useMealStore'
import LevelBadge from '@/components/LevelBadge'
import StatCard from '@/components/StatCard'
import BillItem from '@/components/BillItem'
import { formatMoney } from '@/utils/calculator'
import { formatDate } from '@/utils/format'
import styles from './index.module.scss'

const HomePage: React.FC = () => {
  const { user, quota, stats, bills, alertConfig, isQuotaBelowThreshold } = useMealStore()

  const progress = useMemo(() => {
    if (quota.monthlyQuota <= 0) return 0
    return Math.min(100, Math.round((quota.usedQuota / quota.monthlyQuota) * 100))
  }, [quota])

  const quotaLow = useMemo(() => isQuotaBelowThreshold(), [isQuotaBelowThreshold, quota, bills])

  const recentBills = useMemo(() => {
    return bills.slice(0, 3)
  }, [bills])

  useDidShow(() => {
    console.log('[HomePage] 页面显示')
  })

  const handlePullDownRefresh = () => {
    console.log('[HomePage] 下拉刷新')
    setTimeout(() => {
      Taro.stopPullDownRefresh()
    }, 1000)
  }

  const navigateTo = (url: string) => {
    Taro.navigateTo({ url })
  }

  const switchTab = (url: string) => {
    Taro.switchTab({ url })
  }

  return (
    <ScrollView
      className={styles.homePage}
      scrollY
      refresherEnabled
      onRefresherRefresh={handlePullDownRefresh}
    >
      <View className={styles.headerBg}>
        <View className={styles.userInfo}>
          <View className={styles.avatar}>
            <Text>{user.name.charAt(0)}</Text>
          </View>
          <View className={styles.userDetail}>
            <View className={styles.userName}>
              <Text>{user.name}</Text>
              <LevelBadge level={user.level} size="sm" name={user.levelName} />
            </View>
            <Text className={styles.userDept}>{user.department} · {user.employeeNo}</Text>
          </View>
        </View>
      </View>

      {quotaLow && (
        <View className={styles.quotaAlert}>
          <Text className={styles.quotaAlertIcon}>⚠️</Text>
          <View className={styles.quotaAlertContent}>
            <Text className={styles.quotaAlertTitle}>额度预警</Text>
            <Text className={styles.quotaAlertDesc}>
              剩余额度 ¥{quota.remainingQuota.toFixed(2)}，已低于预警阈值 ¥{alertConfig.threshold.toFixed(2)}
            </Text>
          </View>
        </View>
      )}

      <View className={styles.quotaCard}>
        <View className={styles.quotaHeader}>
          <Text className={styles.quotaLabel}>本月剩余额度</Text>
          <Text className={styles.quotaCycle}>
            {formatDate(quota.cycleStart)} - {formatDate(quota.cycleEnd)}
          </Text>
        </View>
        <View className={styles.quotaAmount}>
          ¥{quota.remainingQuota.toFixed(2)}
          <Text className={styles.unit}>元</Text>
        </View>
        <View className={styles.quotaProgress}>
          <View className={styles.progressBar}>
            <View className={styles.progressFill} style={{ width: `${progress}%` }} />
          </View>
          <View className={styles.progressInfo}>
            <Text>已用 {progress}%</Text>
            <Text className={styles.used}>
              已用 {formatMoney(quota.usedQuota)} / {formatMoney(quota.monthlyQuota)}
            </Text>
          </View>
        </View>
      </View>

      <View className={styles.quickActions}>
        <View className={styles.actionItem} onClick={() => switchTab('/pages/bills/index')}>
          <View className={styles.actionIcon}>
            <Text>📋</Text>
          </View>
          <Text className={styles.actionText}>账单查询</Text>
        </View>
        <View className={styles.actionItem} onClick={() => navigateTo('/pages/level-info/index')}>
          <View className={`${styles.actionIcon} ${styles.blue}`}>
            <Text>🏆</Text>
          </View>
          <Text className={styles.actionText}>等级说明</Text>
        </View>
        <View className={styles.actionItem} onClick={() => navigateTo('/pages/pricing-rules/index')}>
          <View className={`${styles.actionIcon} ${styles.orange}`}>
            <Text>⚖️</Text>
          </View>
          <Text className={styles.actionText}>计费规则</Text>
        </View>
        <View className={styles.actionItem} onClick={() => switchTab('/pages/records/index')}>
          <View className={`${styles.actionIcon} ${styles.green}`}>
            <Text>📝</Text>
          </View>
          <Text className={styles.actionText}>变更记录</Text>
        </View>
      </View>

      <View className={styles.statsGrid}>
        <StatCard
          label="今日消费"
          value={stats.todayConsume.toFixed(2)}
          unit="元"
          icon="🍽️"
          iconBg="primary"
          description={`今日用餐 ${stats.todayCount} 次`}
        />
        <StatCard
          label="本月消费"
          value={stats.monthConsume.toFixed(2)}
          unit="元"
          icon="📊"
          iconBg="success"
          description={`本月用餐 ${stats.monthCount} 次`}
        />
      </View>

      <View className={styles.sectionHeader}>
        <Text className={styles.sectionTitle}>最近账单</Text>
        <Text className={styles.sectionMore} onClick={() => switchTab('/pages/bills/index')}>
          查看全部 →
        </Text>
      </View>

      <View className={styles.billList}>
        {recentBills.length > 0 ? (
          recentBills.map(bill => (
            <BillItem key={bill.id} bill={bill} />
          ))
        ) : (
          <View className={styles.emptyTips}>
            <Text>暂无消费记录</Text>
          </View>
        )}
      </View>
    </ScrollView>
  )
}

export default HomePage
