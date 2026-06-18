export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/bills/index',
    'pages/records/index',
    'pages/mine/index',
    'pages/bill-detail/index',
    'pages/level-info/index',
    'pages/pricing-rules/index',
    'pages/settlement-detail/index',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#ffffff',
    navigationBarTitleText: '食堂餐补',
    navigationBarTextStyle: 'black',
    backgroundColor: '#f7f8fa',
  },
  tabBar: {
    color: '#86909c',
    selectedColor: '#0fc6c2',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页',
      },
      {
        pagePath: 'pages/bills/index',
        text: '账单',
      },
      {
        pagePath: 'pages/records/index',
        text: '记录',
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的',
      },
    ],
  },
})
