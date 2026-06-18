import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import type { QuotaRecord, LevelChangeRecord } from '@/types'
import { formatAmountWithSign, formatMoney } from '@/utils/calculator'
import { formatDateTime, formatDate } from '@/utils/format'
import LevelBadge from '../LevelBadge'
import styles from './index.module.scss'

interface RecordItemProps {
  type: 'quota' | 'level'
  record?: QuotaRecord
  levelRecord?: LevelChangeRecord
}

const RecordItem: React.FC<RecordItemProps> = ({ type, record, levelRecord }) => {
  if (type === 'quota' && record) {
    const isPositive = record.amount >= 0

    const iconClass = {
      grant: styles.iconGrant,
      consume: styles.iconConsume,
      adjust: styles.iconAdjust,
      carry_over: styles.iconCarryOver,
      refund: styles.iconRefund,
      settlement: styles.iconSettlement,
    }[record.type] || styles.iconAdjust

    const iconMap = {
      grant: '+',
      consume: '−',
      adjust: '±',
      carry_over: '↻',
      refund: '↩',
      settlement: '✓',
    } as Record<string, string>

    return (
      <View className={styles.recordItem}>
        <View className={classnames(styles.recordIcon, iconClass)}>
          <Text>{iconMap[record.type]}</Text>
        </View>
        <View className={styles.recordContent}>
          <View className={styles.recordHeader}>
            <Text className={styles.recordTitle}>{record.typeName}</Text>
            <Text className={classnames(styles.recordAmount, isPositive ? styles.positive : styles.negative)}>
              {formatAmountWithSign(record.amount)}
            </Text>
          </View>
          <Text className={styles.recordDesc}>{record.reason}</Text>
          <View className={styles.recordMeta}>
            <Text className={styles.recordTime}>{formatDateTime(record.createdAt)}</Text>
            <Text className={styles.recordBalance}>余额：{formatMoney(record.balanceAfter)}</Text>
          </View>
        </View>
      </View>
    )
  }

  if (type === 'level' && levelRecord) {
    const isUpgrade = levelRecord.changeType === 'upgrade'
    const iconClass = isUpgrade ? styles.iconUpgrade : styles.iconDowngrade

    return (
      <View className={styles.recordItem}>
        <View className={classnames(styles.recordIcon, iconClass)}>
          <Text>{isUpgrade ? '↑' : '↓'}</Text>
        </View>
        <View className={styles.recordContent}>
          <View className={styles.recordHeader}>
            <Text className={styles.recordTitle}>
              {isUpgrade ? '等级晋升' : '等级下调'}
            </Text>
            <Text className={classnames(styles.recordAmount, isUpgrade ? styles.positive : styles.negative)}>
              {isUpgrade ? '+' : '−'}{Math.round(levelRecord.carryOverRatio * 100)}%
            </Text>
          </View>
          <View className={styles.levelChange}>
            <LevelBadge level={levelRecord.oldLevel} size="sm" name={levelRecord.oldLevelName} />
            <Text className={styles.levelArrow}>→</Text>
            <LevelBadge level={levelRecord.newLevel} size="sm" name={levelRecord.newLevelName} />
          </View>
          <Text className={styles.recordDesc} style={{ marginTop: '12rpx' }}>
            {levelRecord.changeReason}
          </Text>
          <View className={styles.recordMeta}>
            <Text className={styles.recordTime}>
              生效日期：{formatDate(levelRecord.effectiveDate)}
            </Text>
            <Text className={styles.recordBalance}>
              结转：{formatMoney(levelRecord.carryOverAmount)}
            </Text>
          </View>
        </View>
      </View>
    )
  }

  return null
}

export default RecordItem
