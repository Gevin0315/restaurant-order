const api = require('../../utils/api')

Page({
  data: {
    order: {}
  },
  onLoad() {
    const app = getApp()
    const order = app.globalData.pendingOrder
    if (!order) {
      wx.navigateBack()
      return
    }
    const meatCount = order.items.filter(i => i.type === 'meat').length
    order.unit_price = meatCount === 1 ? 14 : 16
    this.setData({ order })
  },
  async onConfirm() {
    wx.showLoading({ title: '下单中...' })
    const order = this.data.order
    const res = await api.createOrder({
      date: order.date,
      address_id: order.address_id,
      items: order.items,
      portions: order.portions
    })
    wx.hideLoading()

    if (res.code === 0) {
      wx.showToast({ title: '下单成功', icon: 'success' })
      getApp().globalData.pendingOrder = null
      setTimeout(() => {
        wx.switchTab({ url: '/pages/orders/orders' })
      }, 1500)
    } else {
      wx.showToast({ title: res.msg || '下单失败', icon: 'none' })
    }
  }
})
