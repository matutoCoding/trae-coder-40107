import React, { useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { useRouter } from '@tarojs/taro'
import useMealStore from '@/store/useMealStore'
import BillItem from '@/components/BillItem'
import { formatDate, formatMonthDay } from '@/utils/format'
import styles from './index.module.scss'

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

const SettlementDetailPage: React.FC = () => {
  const router = useRouter()
  const settlementId = router.params.id
  const { getSettlementDetails } = useMealStore()

  const data = useMemo(() => {
    return settlementId ? getSettlementDetails(settlementId) : undefined
  }, [settlementId, getSettlementDetails])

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
