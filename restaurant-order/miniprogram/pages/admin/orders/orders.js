const api = require('../../../utils/api')

Page({
  data: {
    selectedDate: '',
    dateTabs: [],
    addresses: [],
    addressNames: ['全部地址'],
    addrIndex: 0,
    orders: [],
    groupedOrders: [],
    stats: null,
    dishStatsList: []
  },
  async onLoad() {
    const today = this._formatDate(new Date())
    const dateTabs = []
    const weekDays = ['日', '一', '二', '三', '四', '五', '六']
    for (let i = 0; i < 7; i++) {
      const d = new Date()
      d.setDate(d.getDate() - i)
      dateTabs.push({
        date: this._formatDate(d),
        label: i === 0 ? '今天' : weekDays[d.getDay()]
      })
    }
    this.setData({ selectedDate: today, dateTabs })
    await this._loadAddresses()
    this._loadOrders(today)
  },
  async _loadAddresses() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0) {
      const addresses = res.data
      const addressNames = ['全部地址'].concat(addresses.map(a => a.name))
      this.setData({ addresses, addressNames })
    }
  },
  async _loadOrders(date, addressId) {
    const params = { date, isAdmin: true }
    if (addressId) params.address_id = addressId

    const res = await api.getOrders(params)
    if (res.code === 0) {
      this.setData({ orders: res.data })
      this._groupByAddress(res.data)
      this._loadStats(date)
    }
  },
  _groupByAddress(orders) {
    const map = {}
    orders.forEach(o => {
      const addr = this.data.addresses.find(a => a._id === o.address_id)
      const name = addr ? addr.name : '未知地址'
      if (!map[name]) map[name] = []
      map[name].push(o)
    })
    const grouped = Object.keys(map).map(addressName => ({
      addressName,
      orders: map[addressName]
    }))
    this.setData({ groupedOrders: grouped })
  },
  async _loadStats(date) {
    const res = await api.adminCall('getStats', { date })
    if (res.code === 0) {
      const stats = res.data
      const dishStatsList = Object.keys(stats.dishCount).map(name => ({
        name,
        count: stats.dishCount[name]
      }))
      this.setData({ stats, dishStatsList })
    }
  },
  onDateChange(e) {
    this.setData({ selectedDate: e.detail.value, addrIndex: 0 })
    this._loadOrders(e.detail.value)
  },
  onDateTab(e) {
    const date = e.currentTarget.dataset.date
    this.setData({ selectedDate: date, addrIndex: 0 })
    this._loadOrders(date)
  },
  onAddrChange(e) {
    const idx = e.detail.value
    this.setData({ addrIndex: idx })
    const addrId = idx === 0 ? null : this.data.addresses[idx - 1]._id
    this._loadOrders(this.data.selectedDate, addrId)
  },
  async confirmOrder(e) {
    const id = e.currentTarget.dataset.id
    await api.adminCall('confirmOrder', { orderId: id })
    wx.showToast({ title: '已确认', icon: 'success' })
    this._loadOrders(this.data.selectedDate)
  },
  async markDelivered(e) {
    const id = e.currentTarget.dataset.id
    await api.adminCall('markDelivered', { orderId: id })
    this._loadOrders(this.data.selectedDate)
  },
  _formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
})
