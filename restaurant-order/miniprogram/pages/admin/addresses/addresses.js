const api = require('../../../utils/api')

Page({
  data: {
    addresses: [],
    newName: '',
    newAddr: ''
  },
  onShow() { this._load() },
  async _load() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0) this.setData({ addresses: res.data })
  },
  onNameInput(e) { this.setData({ newName: e.detail.value }) },
  onAddrInput(e) { this.setData({ newAddr: e.detail.value }) },
  async addAddress() {
    const name = this.data.newName.trim()
    const address = this.data.newAddr.trim()
    if (!name || !address) return wx.showToast({ title: '请填写完整', icon: 'none' })
    await api.adminCall('addAddress', { name, address })
    this.setData({ newName: '', newAddr: '' })
    this._load()
  },
  async deleteAddress(e) {
    const id = e.currentTarget.dataset.id
    const ok = await new Promise(r => wx.showModal({ title: '确认删除？', success: res => r(res.confirm) }))
    if (!ok) return
    await api.adminCall('deleteAddress', { addressId: id })
    this._load()
  }
})
