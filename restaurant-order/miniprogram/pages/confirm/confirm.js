const api = require('../../utils/api')

Page({
  data: {
    order: {},
    addresses: [],
    addressNames: [],
    addressIndex: 0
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
    this._loadAddresses()
  },
  async _loadAddresses() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0 && res.data.length > 0) {
      const addresses = res.data
      const addressNames = addresses.map(a => a.name)
      let addressIndex = addresses.findIndex(a => a._id === this.data.order.address_id)
      if (addressIndex < 0) addressIndex = 0
      this.setData({ addresses, addressNames, addressIndex })
    }
  },
  onAddressTap() {
    if (this.data.addressNames.length === 0) {
      wx.showToast({ title: '暂无配送地址，请联系管理员添加', icon: 'none' })
    }
  },
  onAddressChange(e) {
    const idx = e.detail.value
    const addr = this.data.addresses[idx]
    const order = this.data.order
    order.address_id = addr._id
    order.address_name = addr.name
    this.setData({ addressIndex: idx, order })
  },
  async onConfirm() {
    wx.showLoading({ title: '提交中...' })
    const order = this.data.order
    let res

    if (order.editOrderId) {
      res = await api.updateOrder({
        orderId: order.editOrderId,
        items: order.items,
        portions: order.portions
      })
    } else {
      res = await api.createOrder({
        date: order.date,
        address_id: order.address_id,
        items: order.items,
        portions: order.portions
      })
    }
    wx.hideLoading()

    if (res.code === 0) {
      getApp().globalData.pendingOrder = null
      if (order.editOrderId) {
        wx.showToast({ title: '修改成功', icon: 'success' })
        setTimeout(() => {
          wx.switchTab({ url: '/pages/orders/orders' })
        }, 1500)
      } else {
        wx.showModal({
          title: '下单成功',
          content: '您的取餐号：' + res.data.orderNo,
          showCancel: false,
          success: () => {
            wx.switchTab({ url: '/pages/orders/orders' })
          }
        })
      }
    } else {
      wx.showToast({ title: res.msg || '操作失败', icon: 'none' })
    }
  }
})
