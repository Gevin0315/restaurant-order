const api = require('../../utils/api')

Page({
  data: {
    userInfo: {},
    isAdmin: false,
    addresses: [],
    defaultAddressName: ''
  },
  onShow() {
    this._loadUserInfo()
    this._loadAddresses()
    this._checkAdmin()
  },
  async _loadUserInfo() {
    this.setData({
      userInfo: {
        avatarUrl: '/images/default-avatar.png',
        nickName: '用户'
      }
    })
  },
  async _checkAdmin() {
    const res = await api.adminCall('listDishes', {})
    if (res.code !== -1 || res.msg !== '无管理员权限') {
      this.setData({ isAdmin: true })
      getApp().globalData.isAdmin = true
    }
  },
  async _loadAddresses() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0) {
      this.setData({ addresses: res.data })
    }
  },
  setDefaultAddress() {
    const names = this.data.addresses.map(a => a.name)
    wx.showActionSheet({
      itemList: names,
      success: (res) => {
        const addr = this.data.addresses[res.tapIndex]
        this.setData({ defaultAddressName: addr.name })
        wx.setStorageSync('defaultAddressId', addr._id)
        wx.setStorageSync('defaultAddressName', addr.name)
      }
    })
  },
  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/dishes/dishes' })
  }
})
