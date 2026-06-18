import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import styles from './index.module.scss'

interface StatCardProps {
  label: string
  value: string | number
  unit?: string
  icon?: string
  iconBg?: 'primary' | 'success' | 'warning' | 'error'
  valueColor?: 'default' | 'primary' | 'success' | 'warning' | 'error'
  description?: string
  trend?: number
  onClick?: () => void
}

const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  unit,
  icon,
  iconBg = 'primary',
  valueColor = 'default',
  description,
  trend,
  onClick,
}) => {
  const iconBgClass = {
    primary: styles.primaryBg,
    success: styles.successBg,
    warning: styles.warningBg,
    error: styles.errorBg,
  }[iconBg]

  const valueColorClass = {
    default: '',
    primary: styles.primary,
    success: styles.success,
    warning: styles.warning,
    error: styles.error,
  }[valueColor]

  return (
    <View className={styles.statCard} onClick={onClick}>
      <View className={styles.statHeader}>
        {icon && (
        <View className={classnames(styles.statIcon, iconBgClass)}>
          <Text>{icon}</Text>
        </View>
        )}
        <Text className={styles.statLabel}>{label}</Text>
      </View>
      <View className={classnames(styles.statValue, valueColorClass)}>
        {value}
        {unit && <Text className={styles.statUnit}>{unit}</Text>}
        {trend !== undefined && (
          <Text className={classnames(styles.statTrend, trend >= 0 ? styles.up : styles.down)}>
            {trend >= 0 ? '↑' : '↓'}
            {Math.abs(trend)}%
          </Text>
        )}
      </View>
      {description && <Text className={styles.statDesc}>{description}</Text>}
    </View>
  )
}

export default StatCard
