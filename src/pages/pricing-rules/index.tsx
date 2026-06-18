import React from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import useMealStore from '@/store/useMealStore'
import { formatDate } from '@/utils/format'
import styles from './index.module.scss'

const PricingRulesPage: React.FC = () => {
  const { pricingRules } = useMealStore()

  return (
    <ScrollView className={styles.pricingPage} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>计费规则说明</Text>
        <Text className={styles.headerDesc}>
          为保障食堂资源公平合理分配，设置起步价与封顶价规则
        </Text>
      </View>

      <View className={styles.flowCard}>
        <Text className={styles.flowTitle}>计费流程</Text>
        <View className={styles.flowSteps}>
          <View className={styles.flowStep}>
            <View className={styles.stepIcon}>1</View>
            <Text className={styles.stepText}>选购餐品</Text>
          </View>
          <View className={styles.flowStep}>
            <View className={styles.stepIcon}>2</View>
            <Text className={styles.stepText}>计算原价</Text>
          </View>
          <View className={styles.flowStep}>
            <View className={styles.stepIcon}>3</View>
            <Text className={styles.stepText}>规则校验</Text>
          </View>
          <View className={styles.flowStep}>
            <View className={styles.stepIcon}>4</View>
            <Text className={styles.stepText}>餐补抵扣</Text>
          </View>
          <View className={styles.flowStep}>
            <View className={styles.stepIcon}>5</View>
            <Text className={styles.stepText}>完成支付</Text>
          </View>
        </View>
      </View>

      <View className={styles.ruleCard}>
        <View className={styles.ruleTitle}>
          <View className={`${styles.icon} ${styles.warning}`}>
            <Text>⬇</Text>
          </View>
          <Text>起步价规则</Text>
        </View>
        <View className={`${styles.ruleAmount} ${styles.warning}`}>
          <Text className={styles.unit}>¥</Text>
          {pricingRules.minimumPrice.toFixed(2)}
        </View>
        <Text className={styles.ruleDesc}>{pricingRules.minimumPriceNote}</Text>
        <View className={styles.exampleBox}>
          <Text className={styles.exampleTitle}>示例说明</Text>
          <View className={styles.exampleItem}>
            <Text>消费 ¥4.50，低于起步价</Text>
          </View>
          <View className={styles.exampleItem}>
            <Text>→ 按起步价 </Text>
            <Text className={styles.highlight}>¥{pricingRules.minimumPrice.toFixed(2)}</Text>
            <Text> 计算餐补</Text>
          </View>
          <View className={styles.exampleItem}>
            <Text>→ 其中 </Text>
            <Text className={styles.highlight}>¥0.50</Text>
            <Text> 为起步价补差价</Text>
          </View>
        </View>
      </View>

      <View className={styles.ruleCard}>
        <View className={styles.ruleTitle}>
          <View className={`${styles.icon} ${styles.error}`}>
            <Text>⬆</Text>
          </View>
          <Text>封顶价规则</Text>
        </View>
        <View className={`${styles.ruleAmount} ${styles.error}`}>
          <Text className={styles.unit}>¥</Text>
          {pricingRules.maximumPrice.toFixed(2)}
        </View>
        <Text className={styles.ruleDesc}>{pricingRules.maximumPriceNote}</Text>
        <View className={styles.exampleBox}>
          <Text className={styles.exampleTitle}>示例说明</Text>
          <View className={styles.exampleItem}>
            <Text>消费 ¥35.00，超过封顶价</Text>
          </View>
          <View className={styles.exampleItem}>
            <Text>→ 餐补按封顶价 </Text>
            <Text className={styles.highlight}>¥{pricingRules.maximumPrice.toFixed(2)}</Text>
            <Text> 支付</Text>
          </View>
          <View className={styles.exampleItem}>
            <Text>→ 超出 </Text>
            <Text className={styles.highlight}>¥{(35 - pricingRules.maximumPrice).toFixed(2)}</Text>
            <Text> 由个人承担</Text>
          </View>
        </View>
      </View>

      <View className={styles.infoCard}>
        <Text className={styles.infoCardTitle}>常见问题</Text>
        <View className={styles.infoItem}>
          <Text className={styles.infoIcon}>💰</Text>
          <View className={styles.infoContent}>
            <Text className={styles.infoQ}>餐补额度不够用怎么办？</Text>
            <Text className={styles.infoA}>
              超出餐补额度的部分需由个人支付，支持微信、支付宝、员工卡等多种支付方式。
            </Text>
          </View>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoIcon}>📅</Text>
          <View className={styles.infoContent}>
            <Text className={styles.infoQ}>当月额度没用完怎么办？</Text>
            <Text className={styles.infoA}>
              餐补额度当月有效，当月未使用完的额度将在月底清零，不累积到下月。
            </Text>
          </View>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoIcon}>🍽️</Text>
          <View className={styles.infoContent}>
            <Text className={styles.infoQ}>为什么要设置起步价和封顶价？</Text>
            <Text className={styles.infoA}>
              为保障食堂资源公平合理分配，避免小额消费造成的运营成本浪费，同时控制餐补支出在合理范围内。
            </Text>
          </View>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.infoIcon}>🏪</Text>
          <View className={styles.infoContent}>
            <Text className={styles.infoQ}>所有档口都适用同样规则吗？</Text>
            <Text className={styles.infoA}>
              是的，起步价和封顶价规则适用于所有食堂档口，具体菜品价格由各档口自行制定。
            </Text>
          </View>
        </View>
      </View>

      <View className={styles.effectiveDate}>
        <Text>规则生效日期：{formatDate(pricingRules.effectiveDate)}</Text>
      </View>
    </ScrollView>
  )
}

export default PricingRulesPage
