const api = require('../../../utils/api')

Page({
  data: {
    selectedDate: '',
    allDishes: [],
    menuItems: [],
    availableDishes: []
  },
  onLoad() {
    const today = this._formatDate(new Date())
    this.setData({ selectedDate: today })
    this._loadAllDishes()
    this._loadMenu(today)
  },
  async _loadAllDishes() {
    const res = await api.adminCall('listDishes', {})
    if (res.code === 0) {
      this.setData({ allDishes: res.data.filter(d => d.active) })
      this._updateAvailable()
    }
  },
  async _loadMenu(date) {
    const res = await api.adminCall('getDailyMenu', { date })
    if (res.code === 0) {
      const items = res.data.map(m => {
        const dish = this.data.allDishes.find(d => d._id === m.dish_id) || {}
        return { ...m, dish_name: dish.name || '未知', dish_type: dish.type || '' }
      })
      this.setData({ menuItems: items })
      this._updateAvailable()
    }
  },
  _updateAvailable() {
    const menuDishIds = this.data.menuItems.map(m => m.dish_id)
    const available = this.data.allDishes.filter(d => !menuDishIds.includes(d._id))
    this.setData({ availableDishes: available })
  },
  onDateChange(e) {
    this.setData({ selectedDate: e.detail.value })
    this._loadMenu(e.detail.value)
  },
  addToMenu(e) {
    const dish = e.currentTarget.dataset.dish
    const items = [...this.data.menuItems, {
      dish_id: dish._id,
      dish_name: dish.name,
      dish_type: dish.type,
      stock: 50,
      sold: 0
    }]
    this.setData({ menuItems: items })
    this._updateAvailable()
  },
  removeFromMenu(e) {
    const idx = e.currentTarget.dataset.index
    const items = this.data.menuItems.filter((_, i) => i !== idx)
    this.setData({ menuItems: items })
    this._updateAvailable()
  },
  onStockInput(e) {
    const idx = e.currentTarget.dataset.index
    const items = [...this.data.menuItems]
    items[idx].stock = parseInt(e.detail.value) || 0
    this.setData({ menuItems: items })
  },
  async copyYesterday() {
    const d = new Date(this.data.selectedDate)
    d.setDate(d.getDate() - 1)
    const yesterday = this._formatDate(d)
    await api.adminCall('copyMenu', { fromDate: yesterday, toDate: this.data.selectedDate })
    this._loadMenu(this.data.selectedDate)
    wx.showToast({ title: '已复制', icon: 'success' })
  },
  async saveMenu() {
    const dishes = this.data.menuItems.map(m => ({
      dish_id: m.dish_id,
      stock: m.stock
    }))
    await api.adminCall('setDailyMenu', { date: this.data.selectedDate, dishes })
    wx.showToast({ title: '保存成功', icon: 'success' })
  },
  _formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
})
