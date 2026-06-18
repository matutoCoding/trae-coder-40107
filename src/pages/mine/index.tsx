import React from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import useMealStore from '@/store/useMealStore'
import LevelBadge from '@/components/LevelBadge'
import { formatMoney } from '@/utils/calculator'
import styles from './index.module.scss'

const MinePage: React.FC = () => {
  const { user, quota, levelConfigs } = useMealStore()

  const currentLevelConfig = levelConfigs.find(l => l.level === user.level)

  const navigateTo = (url: string) => {
    Taro.navigateTo({ url })
  }

  const showTip = (title: string) => {
    Taro.showToast({ title, icon: 'none' })
  }

  const menuItems = [
    {
      icon: '🏆',
      iconClass: styles.orange,
      title: '等级说明',
      desc: '查看各等级权益及升降级规则',
      action: () => navigateTo('/pages/level-info/index'),
    },
    {
      icon: '⚖️',
      iconClass: styles.blue,
      title: '计费规则',
      desc: '起步价、封顶价等计费说明',
      action: () => navigateTo('/pages/pricing-rules/index'),
    },
    {
      icon: '📋',
      iconClass: styles.green,
      title: '我的账单',
      desc: `本月已消费 ${formatMoney(quota.usedQuota)}`,
      action: () => Taro.switchTab({ url: '/pages/bills/index' }),
    },
    {
      icon: '📝',
      iconClass: styles.purple,
      title: '变更记录',
      desc: '额度及等级变更历史',
      action: () => Taro.switchTab({ url: '/pages/records/index' }),
    },
  ]

  const settingsItems = [
    {
      icon: '🔔',
      iconClass: styles.orange,
      title: '消息通知',
      desc: '额度发放、消费提醒',
      action: () => showTip('消息通知功能'),
    },
    {
      icon: '❓',
      iconClass: styles.blue,
      title: '帮助中心',
      desc: '常见问题解答',
      action: () => showTip('帮助中心'),
    },
    {
      icon: '⚙️',
      iconClass: styles.gray,
      title: '设置',
      desc: '账户与安全设置',
      action: () => showTip('设置功能'),
    },
  ]

  return (
    <ScrollView className={styles.minePage} scrollY>
      <View className={styles.headerBg}>
        <View className={styles.userCard}>
          <View className={styles.avatar}>
            <Text>{user.name.charAt(0)}</Text>
          </View>
          <View className={styles.userInfo}>
            <View className={styles.userName}>
              <Text>{user.name}</Text>
              <LevelBadge level={user.level} size="sm" />
            </View>
            <Text className={styles.userMeta}>{user.department}</Text>
            <Text className={styles.userMeta}>工号：{user.employeeNo}</Text>
            <View className={styles.levelInfo}>
              <Text className={styles.levelText}>月额度</Text>
              <Text className={styles.levelBadge}>¥{currentLevelConfig?.monthlyQuota || 0}</Text>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.quoteCard}>
        <Text className={styles.quoteText}>
          "健康饮食，高效工作。当前等级享有 {currentLevelConfig?.privileges?.length || 0} 项专属权益。"
        </Text>
      </View>

      <Text className={styles.sectionTitle}>常用功能</Text>
      <View className={styles.menuSection}>
        {menuItems.map((item, index) => (
          <View
            key={`menu-${index}`}
            className={styles.menuItem}
            onClick={item.action}
          >
            <View className={`${styles.menuIcon} ${item.iconClass}`}>
              <Text>{item.icon}</Text>
            </View>
            <View className={styles.menuContent}>
              <Text className={styles.menuTitle}>{item.title}</Text>
              <Text className={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>

      <Text className={styles.sectionTitle}>设置与帮助</Text>
      <View className={styles.menuSection}>
        {settingsItems.map((item, index) => (
          <View
            key={`setting-${index}`}
            className={styles.menuItem}
            onClick={item.action}
          >
            <View className={`${styles.menuIcon} ${item.iconClass}`}>
              <Text>{item.icon}</Text>
            </View>
            <View className={styles.menuContent}>
              <Text className={styles.menuTitle}>{item.title}</Text>
              <Text className={styles.menuDesc}>{item.desc}</Text>
            </View>
            <Text className={styles.menuArrow}>›</Text>
          </View>
        ))}
      </View>

      <View className={styles.versionInfo}>
        <Text>企业食堂餐补管理 v1.0.0</Text>
      </View>
    </ScrollView>
  )
}

export default MinePage
