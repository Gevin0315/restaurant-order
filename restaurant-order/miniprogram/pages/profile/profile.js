const api = require('../../utils/api')

Page({
  data: {
    userInfo: {},
    isAdmin: false,
    addresses: [],
    defaultAddressName: '',
    tapCount: 0
  },
  onShow() {
    this._loadUserInfo()
    this._loadAddresses()
    this._checkAdmin()
  },
  async _loadUserInfo() {
    const res = await api.adminCall('getOpenid', {})
    console.log('openid:', res.openid)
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
    const defaultRes = await api.adminCall('getDefaultAddress', {})
    if (defaultRes.code === 0 && defaultRes.data) {
      this.setData({ defaultAddressName: defaultRes.data.addressName })
      getApp().globalData.defaultAddress = defaultRes.data
    }
  },
  setDefaultAddress() {
    if (!this.data.addresses.length) {
      wx.showToast({ title: '暂无配送地址，请联系管理员添加', icon: 'none' })
      return
    }
    const names = this.data.addresses.map(a => a.name)
    wx.showActionSheet({
      itemList: names,
      success: async (res) => {
        const addr = this.data.addresses[res.tapIndex]
        this.setData({ defaultAddressName: addr.name })
        await api.adminCall('setDefaultAddress', { addressId: addr._id, addressName: addr.name })
        getApp().globalData.defaultAddress = { addressId: addr._id, addressName: addr.name }
        wx.showToast({ title: '已设置', icon: 'success' })
      }
    })
  },
  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/dishes/dishes' })
  },
  async onAvatarTap() {
    const count = this.data.tapCount + 1
    this.setData({ tapCount: count })
    if (count >= 5) {
      this.setData({ tapCount: 0 })
      const res = await api.adminCall('initAdmin', {})
      if (res.code === 0) {
        wx.showToast({ title: '管理员设置成功', icon: 'success' })
        this._checkAdmin()
      }
    }
  }
})
