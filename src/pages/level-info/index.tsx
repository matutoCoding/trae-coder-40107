import React from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import useMealStore from '@/store/useMealStore'
import styles from './index.module.scss'
import classnames from 'classnames'

const LevelInfoPage: React.FC = () => {
  const { user, levelConfigs, levelChangeRules } = useMealStore()

  return (
    <ScrollView className={styles.levelPage} scrollY>
      <View className={styles.header}>
        <Text className={styles.headerTitle}>员工等级说明</Text>
        <Text className={styles.headerDesc}>
          不同等级享有不同的餐补额度和权益，等级越高，福利越丰富
        </Text>
      </View>

      {levelConfigs
        .slice()
        .reverse()
        .map(config => (
          <View
            key={config.level}
            className={classnames(
              styles.levelCard,
              styles[config.level],
              user.level === config.level && styles.highlight
            )}
          >
            {user.level === config.level && (
              <View className={styles.currentTag}>
                <Text>当前等级</Text>
              </View>
            )}
            <View className={styles.levelHeader}>
              <View className={styles.levelBadge}>
                <Text>
                  {config.level === 'gold' ? '金' :
                    config.level === 'silver' ? '银' :
                    config.level === 'bronze' ? '铜' : '普'}
                </Text>
              </View>
              <View className={styles.levelInfo}>
                <Text className={styles.levelName}>{config.name}</Text>
                <Text className={styles.levelQuota}>¥{config.monthlyQuota} / 月</Text>
              </View>
            </View>
            <Text className={styles.levelDesc}>{config.description}</Text>
            <Text className={styles.privilegeTitle}>等级权益</Text>
            <View className={styles.privilegeList}>
              {config.privileges.map((p, idx) => (
                <View key={idx} className={styles.privilegeItem}>
                  <Text className={styles.privilegeIcon}>✓</Text>
                  <Text>{p}</Text>
                </View>
              ))}
            </View>
          </View>
        ))}

      <View className={styles.rulesCard}>
        <Text className={styles.rulesTitle}>升降级规则</Text>
        <View className={styles.ruleItem}>
          <Text className={styles.ruleQuestion}>如何升级？</Text>
          <Text className={styles.ruleAnswer}>
            根据员工入职年限和岗位级别自动调整等级。入职满1年可晋升青铜，满3年可晋升白银，核心员工或管理层可晋升黄金。
          </Text>
        </View>
        <View className={styles.ruleItem}>
          <Text className={styles.ruleQuestion}>升级后额度如何处理？</Text>
          <Text className={styles.ruleAnswer}>
            升级时剩余额度按{Math.round(levelChangeRules.upgradeCarryOverRatio * 100)}%结转至新等级账户，
            并发放新等级的当月全额餐补。
          </Text>
        </View>
        <View className={styles.ruleItem}>
          <Text className={styles.ruleQuestion}>降级后额度如何处理？</Text>
          <Text className={styles.ruleAnswer}>
            {levelChangeRules.clearOnDowngrade
              ? '降级时剩余额度全部清零，按新等级重新发放当月额度。'
              : `降级时剩余额度按${Math.round(levelChangeRules.downgradeCarryOverRatio * 100)}%结转至新等级账户，剩余部分清零。`}
          </Text>
        </View>
        <View className={styles.ruleItem}>
          <Text className={styles.ruleQuestion}>额度何时发放？</Text>
          <Text className={styles.ruleAnswer}>
            每月1日0点自动发放当月餐补额度，当月有效，过期清零。
          </Text>
        </View>
      </View>
    </ScrollView>
  )
}

export default LevelInfoPage
