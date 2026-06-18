import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import Taro from '@tarojs/taro'
import type { BillRecord } from '@/types'
import { formatMoney } from '@/utils/calculator'
import { formatTime } from '@/utils/format'
import styles from './index.module.scss'

interface BillItemProps {
  bill: BillRecord
  onClick?: (bill: BillRecord) => void
}

const BillItem: React.FC<BillItemProps> = ({ bill, onClick }) => {
  const itemNames = bill.items.map(item => item.name).join('、')

  const handleClick = () => {
    if (onClick) {
      onClick(bill)
    } else {
      Taro.navigateTo({
        url: `/pages/bill-detail/index?id=${bill.id}`,
      })
    }
  }

  const getPaymentTagText = () => {
    switch (bill.paymentMethod) {
      case 'quota':
        return '全额餐补'
      case 'mixed':
        return '混合支付'
      case 'personal':
        return '个人支付'
      default:
        return ''
    }
  }

  return (
    <View className={styles.billItem} onClick={handleClick}>
      <View className={styles.billHeader}>
        <Text className={styles.stallName}>{bill.stallName}</Text>
        <Text className={styles.billAmount}>-{formatMoney(bill.subsidyAmount)}</Text>
      </View>
      <View className={styles.billBody}>
        <View className={styles.billInfo}>
          <Text className={styles.billItems}>{itemNames}</Text>
          <View className={styles.billMeta}>
            {bill.pricingRuleApplied !== 'none' && (
              <Text
                className={classnames(styles.ruleTag, styles[bill.pricingRuleApplied])}
              >
                {bill.pricingRuleApplied === 'minimum' ? '起步价' : '封顶价'}
              </Text>
            )}
            <Text className={classnames(styles.paymentTag, bill.paymentMethod !== 'quota' && bill.paymentMethod)}>
              {getPaymentTagText()}
            </Text>
            <Text className={styles.metaItem}>
              原价{formatMoney(bill.originalAmount)}
            </Text>
          </View>
        </View>
        <Text className={styles.billTime}>{formatTime(bill.consumeTime)}</Text>
      </View>
    </View>
  )
}

export default BillItem
