import React from 'react'
import { View } from '@tarojs/components'
import classnames from 'classnames'
import type { EmployeeLevel } from '@/types'
import { getLevelName } from '@/utils/calculator'
import styles from './index.module.scss'

interface LevelBadgeProps {
  level: EmployeeLevel
  size?: 'sm' | 'md' | 'lg'
  showName?: boolean
  name?: string
}

const LevelBadge: React.FC<LevelBadgeProps> = ({
  level,
  size = 'md',
  showName = true,
  name,
}) => {
  const levelClass = {
    normal: styles.levelNormal,
    bronze: styles.levelBronze,
    silver: styles.levelSilver,
    gold: styles.levelGold,
  }[level]

  const sizeClass = {
    sm: styles.sizeSm,
    md: '',
    lg: styles.sizeLg,
  }[size]

  const displayName = name || getLevelName(level)

  return (
    <View className={classnames(styles.levelBadge, levelClass, sizeClass)}>
      {showName && displayName}
    </View>
  )
}

export default LevelBadge
