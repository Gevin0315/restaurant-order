App({
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: 'your-cloud-env-here',
        traceUser: true
      })
    }
  },
  globalData: {
    userInfo: null,
    isAdmin: false
  }
})
