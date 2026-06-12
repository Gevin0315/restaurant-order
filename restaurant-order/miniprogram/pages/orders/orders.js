const api = require('../../utils/api')
const { isCutoff } = require('../../utils/time')

Page({
  data: {
    orders: []
  },
  onShow() {
    this._loadOrders()
  },
  async _loadOrders() {
    const res = await api.getOrders({})
    if (res.code === 0) {
      this.setData({ orders: res.data })
    }
  },
  onOrderTap(e) {
    const order = e.detail.order
    const today = this._formatDate(new Date())
    const canModify = order.date === today && order.status === 'pending'

    wx.showActionSheet({
      itemList: canModify ? ['查看详情', '修改订单', '取消订单'] : ['查看详情'],
      success: (res) => {
        if (res.tapIndex === 0) {
          this._showDetail(order)
        } else if (res.tapIndex === 1 && canModify) {
          this._modifyOrder(order)
        } else if (res.tapIndex === 2 && canModify) {
          this._cancelOrder(order)
        }
      }
    })
  },
  async _showDetail(order) {
    const items = order.items.map(i => i.dish_name).join('、')
    const statusMap = { pending: '待确认', confirmed: '已确认', delivered: '已送达', cancelled: '已取消' }
    let addressName = '未知地址'
    const addrRes = await api.adminCall('listAddresses', {})
    if (addrRes.code === 0) {
      const addr = addrRes.data.find(a => a._id === order.address_id)
      if (addr) addressName = addr.name
    }
    wx.showModal({
      title: `#${order.order_no || '?'} 订单详情`,
      content: `配送地址：${addressName}\n菜品：${items}\n份数：x${order.portions}\n合计：¥${order.total}\n状态：${statusMap[order.status] || order.status}`,
      showCancel: false
    })
  },
  _modifyOrder(order) {
    const app = getApp()
    app.globalData.editOrder = order
    wx.switchTab({ url: '/pages/home/home' })
  },
  async _cancelOrder(order) {
    const confirm = await new Promise(resolve => {
      wx.showModal({
        title: '确认取消',
        content: `取消 ${order.date} 的订单？`,
        success: res => resolve(res.confirm)
      })
    })
    if (!confirm) return

    wx.showLoading({ title: '取消中...' })
    const res = await api.cancelOrder(order._id)
    wx.hideLoading()

    if (res.code === 0) {
      wx.showToast({ title: '已取消', icon: 'success' })
      this._loadOrders()
    } else {
      wx.showToast({ title: res.msg || '取消失败', icon: 'none' })
    }
  },
  _formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
})
