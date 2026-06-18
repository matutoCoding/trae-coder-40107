import React, { useState } from 'react'
import { View, Text, ScrollView, Switch, Input } from '@tarojs/components'
import Taro from '@tarojs/taro'
import useMealStore from '@/store/useMealStore'
import LevelBadge from '@/components/LevelBadge'
import { formatMoney } from '@/utils/calculator'
import styles from './index.module.scss'

const MinePage: React.FC = () => {
  const { user, quota, levelConfigs, alertConfig, updateAlertConfig } = useMealStore()

  const [editing, setEditing] = useState(false)
  const [thresholdInput, setThresholdInput] = useState(String(alertConfig.threshold))
  const [largeInput, setLargeInput] = useState(String(alertConfig.largeOrderThreshold))

  const currentLevelConfig = levelConfigs.find(l => l.level === user.level)

  const navigateTo = (url: string) => {
    Taro.navigateTo({ url })
  }

  const showTip = (title: string) => {
    Taro.showToast({ title, icon: 'none' })
  }

  const handleToggleAlert = (checked: boolean) => {
    updateAlertConfig({ enabled: checked })
  }

  const handleToggleLarge = (checked: boolean) => {
    updateAlertConfig({ warnOnLargeOrder: checked })
  }

  const handleSaveThreshold = () => {
    const threshold = Math.max(0, parseFloat(thresholdInput) || 0)
    const largeThreshold = Math.max(0, parseFloat(largeInput) || 0)
    updateAlertConfig({ threshold, largeOrderThreshold: largeThreshold })
    setEditing(false)
    showTip('已保存预警设置')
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

      <Text className={styles.sectionTitle}>额度预警</Text>
      <View className={styles.menuSection}>
        <View className={styles.menuItem}>
          <View className={`${styles.menuIcon} ${styles.orange}`}>
            <Text>⚠️</Text>
          </View>
          <View className={styles.menuContent}>
            <Text className={styles.menuTitle}>额度不足提醒</Text>
            <Text className={styles.menuDesc}>剩余额度低于阈值时提醒</Text>
          </View>
          <Switch
            checked={alertConfig.enabled}
            onChange={(e) => handleToggleAlert(e.detail.value)}
            color="#0FC6C2"
          />
        </View>

        {alertConfig.enabled && (
          <View className={styles.alertConfig}>
            {!editing ? (
              <View className={styles.alertRow} onClick={() => {
                setThresholdInput(String(alertConfig.threshold))
                setLargeInput(String(alertConfig.largeOrderThreshold))
                setEditing(true)
              }}>
                <View className={styles.menuContent}>
                  <Text className={styles.menuTitle}>预警阈值</Text>
                  <Text className={styles.menuDesc}>¥{alertConfig.threshold.toFixed(2)}，点击修改</Text>
                </View>
                <Text className={styles.menuArrow}>›</Text>
              </View>
            ) : (
              <>
                <View className={styles.alertRow}>
                  <View className={styles.menuContent}>
                    <Text className={styles.menuTitle}>预警阈值（元）</Text>
                    <Text className={styles.menuDesc}>低于此金额时触发预警</Text>
                  </View>
                  <View className={styles.inputWrap}>
                    <Input
                      className={styles.alertInput}
                      type="digit"
                      value={thresholdInput}
                      onInput={(e) => setThresholdInput(e.detail.value)}
                    />
                  </View>
                </View>
                <View className={styles.alertRow}>
                  <View className={styles.menuContent}>
                    <Text className={styles.menuTitle}>大额消费阈值（元）</Text>
                    <Text className={styles.menuDesc}>超过时提示个人支付金额</Text>
                  </View>
                  <View className={styles.inputWrap}>
                    <Input
                      className={styles.alertInput}
                      type="digit"
                      value={largeInput}
                      onInput={(e) => setLargeInput(e.detail.value)}
                    />
                  </View>
                </View>
                <View className={styles.alertRow}>
                  <View className={styles.menuContent}>
                    <Text className={styles.menuTitle}>大额消费提醒</Text>
                    <Text className={styles.menuDesc}>下单前提示个人支付预估</Text>
                  </View>
                  <Switch
                    checked={alertConfig.warnOnLargeOrder}
                    onChange={(e) => handleToggleLarge(e.detail.value)}
                    color="#0FC6C2"
                  />
                </View>
                <View className={styles.alertActions}>
                  <View className={styles.alertCancelBtn} onClick={() => setEditing(false)}>
                    <Text>取消</Text>
                  </View>
                  <View className={styles.alertSaveBtn} onClick={handleSaveThreshold}>
                    <Text>保存</Text>
                  </View>
                </View>
              </>
            )}
          </View>
        )}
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
