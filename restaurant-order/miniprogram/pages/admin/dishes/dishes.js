const api = require('../../../utils/api')

Page({
  data: {
    dishes: [],
    newName: '',
    typeIndex: 0,
    typeNames: ['素菜', '荤菜'],
    types: ['veg', 'meat']
  },
  onShow() {
    this._loadDishes()
  },
  async _loadDishes() {
    const res = await api.adminCall('listDishes', {})
    if (res.code === 0) this.setData({ dishes: res.data })
  },
  onNameInput(e) { this.setData({ newName: e.detail.value }) },
  onTypeChange(e) { this.setData({ typeIndex: Number(e.currentTarget.dataset.index) }) },
  async addDish() {
    const name = this.data.newName.trim()
    if (!name) return wx.showToast({ title: '请输入菜名', icon: 'none' })
    const type = this.data.types[this.data.typeIndex]
    await api.adminCall('addDish', { name, type })
    this.setData({ newName: '' })
    this._loadDishes()
  },
  async onToggleActive(e) {
    const { id, dish } = e.currentTarget.dataset
    await api.adminCall('updateDish', {
      dishId: id, name: dish.name, type: dish.type,
      active: e.detail.value, sort_order: dish.sort_order
    })
    this._loadDishes()
  },
  async deleteDish(e) {
    const id = e.currentTarget.dataset.id
    const ok = await new Promise(r => wx.showModal({ title: '确认删除？', success: res => r(res.confirm) }))
    if (!ok) return
    await api.adminCall('deleteDish', { dishId: id })
    this._loadDishes()
  },
  goMenu() {
    wx.navigateTo({ url: '/pages/admin/menu/menu' })
  },
  goAddresses() {
    wx.navigateTo({ url: '/pages/admin/addresses/addresses' })
  },
  goOrders() {
    wx.navigateTo({ url: '/pages/admin/orders/orders' })
  }
})
