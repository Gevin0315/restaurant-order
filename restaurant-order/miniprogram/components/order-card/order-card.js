Component({
  properties: {
    order: { type: Object, value: {} }
  },
  observers: {
    'order.status': function(status) {
      const map = { pending: '待确认', confirmed: '已确认', delivered: '已送达', cancelled: '已取消' }
      this.setData({ statusText: map[status] || status })
    }
  },
  methods: {
    onTap() {
      this.triggerEvent('ordertap', { order: this.data.order })
    }
  }
})
