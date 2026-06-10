const api = require('../../utils/api')
const { calcTotal } = require('../../utils/price')
const { isCutoff } = require('../../utils/time')

Page({
  data: {
    today: '',
    cutoff: false,
    vegList: [],
    meatList: [],
    selectedVeg: null,
    selectedMeatIds: {},
    selectedMeatCount: 0,
    portions: 1,
    totalPrice: 0,
    canOrder: false,
    addresses: [],
    addressNames: [],
    addressIndex: 0,
    currentAddress: {}
  },

  onLoad() {
    const today = this._formatDate(new Date())
    this.setData({ today, cutoff: isCutoff() })
    this._loadMenu(today)
    this._loadAddresses()
  },

  onShow() {
    this.setData({ cutoff: isCutoff() })
  },

  async _loadMenu(date) {
    const res = await api.getMenu(date)
    if (res.code === 0) {
      this.setData({
        vegList: res.data.veg,
        meatList: res.data.meat
      })
    }
  },

  async _loadAddresses() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0 && res.data.length > 0) {
      const addresses = res.data
      const addressNames = addresses.map(a => a.name)
      this.setData({
        addresses,
        addressNames,
        currentAddress: addresses[0],
        addressIndex: 0
      })
    }
  },

  onAddressChange(e) {
    const idx = e.detail.value
    this.setData({
      addressIndex: idx,
      currentAddress: this.data.addresses[idx]
    })
  },

  onToggleVeg(e) {
    const dish = e.detail.dish
    if (this.data.selectedVeg && this.data.selectedVeg._id === dish._id) {
      this.setData({ selectedVeg: null })
    } else {
      this.setData({ selectedVeg: dish })
    }
    this._updateState()
  },

  onToggleMeat(e) {
    const dish = e.detail.dish
    const ids = { ...this.data.selectedMeatIds }
    if (ids[dish._id]) {
      delete ids[dish._id]
    } else {
      if (this.data.selectedMeatCount >= 2) return
      ids[dish._id] = true
    }
    this.setData({
      selectedMeatIds: ids,
      selectedMeatCount: Object.keys(ids).length
    })
    this._updateState()
  },

  _updateState() {
    const hasVeg = !!this.data.selectedVeg
    const meatCount = this.data.selectedMeatCount
    const canOrder = hasVeg && meatCount >= 1 && meatCount <= 2
    const totalPrice = canOrder ? calcTotal(meatCount, this.data.portions) : 0
    this.setData({ canOrder, totalPrice })
  },

  increasePortion() {
    const portions = this.data.portions + 1
    this.setData({ portions })
    this._updateState()
  },

  decreasePortion() {
    if (this.data.portions <= 1) return
    const portions = this.data.portions - 1
    this.setData({ portions })
    this._updateState()
  },

  goConfirm() {
    if (!this.data.canOrder || this.data.cutoff) return
    if (!this.data.currentAddress._id) {
      wx.showToast({ title: '请选择配送地址', icon: 'none' })
      return
    }

    const items = []
    if (this.data.selectedVeg) {
      items.push({
        dish_id: this.data.selectedVeg._id,
        dish_name: this.data.selectedVeg.name,
        type: 'veg',
        price: 0
      })
    }
    Object.keys(this.data.selectedMeatIds).forEach(id => {
      const dish = this.data.meatList.find(m => m._id === id)
      if (dish) {
        items.push({
          dish_id: dish._id,
          dish_name: dish.name,
          type: 'meat',
          price: this.data.selectedMeatCount === 1 ? 14 : 8
        })
      }
    })

    const app = getApp()
    app.globalData.pendingOrder = {
      date: this.data.today,
      address_id: this.data.currentAddress._id,
      address_name: this.data.currentAddress.name,
      items,
      portions: this.data.portions,
      total: this.data.totalPrice
    }
    wx.navigateTo({ url: '/pages/confirm/confirm' })
  },

  _formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
})
