function callFunction(name, data = {}) {
  return new Promise((resolve, reject) => {
    wx.cloud.callFunction({
      name,
      data,
      success: res => resolve(res.result),
      fail: err => reject(err)
    })
  })
}

function getMenu(date) {
  return callFunction('getMenu', { date })
}

function createOrder(orderData) {
  return callFunction('createOrder', orderData)
}

function updateOrder(orderData) {
  return callFunction('updateOrder', orderData)
}

function cancelOrder(orderId) {
  return callFunction('cancelOrder', { orderId })
}

function getOrders(params) {
  return callFunction('getOrders', params)
}

function adminCall(action, data) {
  return callFunction('admin', { action, ...data })
}

module.exports = {
  callFunction, getMenu, createOrder, updateOrder,
  cancelOrder, getOrders, adminCall
}
