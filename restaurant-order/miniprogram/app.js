App({
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: 'YOUR_CLOUD_ENV_ID',
        traceUser: true
      })
    }
  },
  globalData: {
    userInfo: null,
    isAdmin: false
  }
})
