import React, { useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import { useRouter } from '@tarojs/taro'
import useMealStore from '@/store/useMealStore'
import { formatMoney } from '@/utils/calculator'
import { formatDateTime } from '@/utils/format'
import styles from './index.module.scss'

const BillDetailPage: React.FC = () => {
  const router = useRouter()
  const billId = router.params.id
  const { getBillById, pricingRules } = useMealStore()

  const bill = useMemo(() => {
    return billId ? getBillById(billId) : undefined
  }, [billId, getBillById])

  if (!bill) {
    return (
      <View className={styles.detailPage}>
        <View className={styles.emptyState}>
          <Text>账单不存在</Text>
        </View>
      </View>
    )
  }

  return (
    <ScrollView className={styles.detailPage} scrollY>
      <View className={styles.amountSection}>
        <Text className={styles.amountLabel}>餐补抵扣</Text>
        <View className={styles.amountValue}>
          <Text className={styles.unit}>¥</Text>
          {bill.subsidyAmount.toFixed(2)}
        </View>
        <Text className={styles.amountSub}>{bill.stallName} · {formatDateTime(bill.consumeTime)}</Text>
        <View className={styles.statusTag}>
          <Text>{bill.status === 'success' ? '支付成功' : bill.status === 'refunded' ? '已退款' : '已作废'}</Text>
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.cardTitle}>消费明细</Text>
        <View className={styles.itemList}>
          {bill.items.map(item => (
            <View key={item.id} className={styles.itemRow}>
              <View className={styles.itemInfo}>
                <Text className={styles.itemName}>{item.name}</Text>
                <Text className={styles.itemSpec}>¥{item.price.toFixed(2)} × {item.quantity}</Text>
              </View>
              <Text className={styles.itemAmount}>¥{item.amount.toFixed(2)}</Text>
            </View>
          ))}
        </View>

        {bill.pricingRuleApplied !== 'none' && bill.pricingRuleNote && (
          <View className={styles.ruleNotice}>
            <Text className={styles.ruleIcon}>
              {bill.pricingRuleApplied === 'minimum' ? '⚠️' : 'ℹ️'}
            </Text>
            <Text className={styles.ruleText}>{bill.pricingRuleNote}</Text>
          </View>
        )}
      </View>

      <View className={styles.card}>
        <Text className={styles.cardTitle}>费用计算</Text>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>菜品原价</Text>
          <Text className={styles.summaryValue}>¥{bill.originalAmount.toFixed(2)}</Text>
        </View>
        {bill.pricingRuleApplied === 'minimum' && (
          <View className={styles.summaryRow}>
            <Text className={styles.summaryLabel}>起步价补差价</Text>
            <Text className={styles.summaryValue}>+¥{(pricingRules.minimumPrice - bill.originalAmount).toFixed(2)}</Text>
          </View>
        )}
        {bill.pricingRuleApplied === 'maximum' && (
          <View className={styles.summaryRow}>
            <Text className={styles.summaryLabel}>超封顶价（个人付）</Text>
            <Text className={styles.summaryValue}>+¥{(bill.originalAmount - pricingRules.maximumPrice).toFixed(2)}</Text>
          </View>
        )}
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>实际计算金额</Text>
          <Text className={styles.summaryValue}>¥{bill.actualAmount.toFixed(2)}</Text>
        </View>
        <View className={styles.summaryRow}>
          <Text className={styles.summaryLabel}>餐补补贴</Text>
          <Text className={styles.summaryValue}>-¥{bill.subsidyAmount.toFixed(2)}</Text>
        </View>
        <View className={styles.totalRow}>
          <Text className={styles.totalLabel}>个人支付</Text>
          <Text className={styles.totalValue}>¥{bill.personalAmount.toFixed(2)}</Text>
        </View>
      </View>

      <View className={styles.card}>
        <Text className={styles.cardTitle}>账单信息</Text>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>账单编号</Text>
          <Text className={styles.infoValue}>{bill.billNo}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>档口名称</Text>
          <Text className={styles.infoValue}>{bill.stallName}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>消费时间</Text>
          <Text className={styles.infoValue}>{formatDateTime(bill.consumeTime)}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>支付方式</Text>
          <Text className={styles.infoValue}>
            {bill.paymentMethod === 'quota' ? '全额餐补' : bill.paymentMethod === 'mixed' ? '混合支付' : '个人支付'}
          </Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>计费规则</Text>
          <Text className={styles.infoValue}>
            {bill.pricingRuleApplied === 'none' ? '正常计价' :
              bill.pricingRuleApplied === 'minimum' ? '起步价规则' :
              bill.pricingRuleApplied === 'maximum' ? '封顶价规则' : '无'}
          </Text>
        </View>
        {bill.remark && (
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>备注</Text>
            <Text className={styles.infoValue}>{bill.remark}</Text>
          </View>
        )}
      </View>

      <View className={styles.footerTip}>
        <Text>如有疑问，请联系食堂管理处</Text>
      </View>
    </ScrollView>
  )
}

export default BillDetailPage
