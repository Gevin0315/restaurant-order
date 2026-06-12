const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

async function checkAdmin(openid) {
  const { data } = await db.collection('ro_users')
    .where({ _openid: openid, is_admin: true })
    .get()
  return data.length > 0
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  if (event.action === 'getOpenid') {
    return { code: 0, openid: OPENID }
  }
  if (event.action === 'initAdmin') {
    const { data } = await db.collection('ro_users').where({ _openid: OPENID }).get()
    if (data.length === 0) {
      await db.collection('ro_users').add({ data: { _openid: OPENID, is_admin: true } })
    } else {
      await db.collection('ro_users').doc(data[0]._id).update({ data: { is_admin: true } })
    }
    return { code: 0, msg: '管理员设置成功' }
  }
  if (event.action === 'setDefaultAddress') {
    const { data } = await db.collection('ro_users').where({ _openid: OPENID }).get()
    if (data.length === 0) {
      await db.collection('ro_users').add({ data: { _openid: OPENID, default_address_id: event.addressId, default_address_name: event.addressName } })
    } else {
      await db.collection('ro_users').doc(data[0]._id).update({ data: { default_address_id: event.addressId, default_address_name: event.addressName } })
    }
    return { code: 0 }
  }
  if (event.action === 'getDefaultAddress') {
    const { data } = await db.collection('ro_users').where({ _openid: OPENID }).get()
    if (data.length > 0 && data[0].default_address_id) {
      return { code: 0, data: { addressId: data[0].default_address_id, addressName: data[0].default_address_name } }
    }
    return { code: 0, data: null }
  }
  if (!(await checkAdmin(OPENID))) {
    return { code: -1, msg: '无管理员权限' }
  }

  const { action } = event

  switch (action) {
    case 'addDish':
      return await db.collection('ro_dishes').add({
        data: {
          name: event.name,
          type: event.type,
          active: true,
          sort_order: event.sort_order || 0
        }
      }).then(r => ({ code: 0, data: { _id: r._id } }))

    case 'updateDish':
      return await db.collection('ro_dishes').doc(event.dishId).update({
        data: { name: event.name, type: event.type, active: event.active, sort_order: event.sort_order }
      }).then(() => ({ code: 0 }))

    case 'deleteDish':
      return await db.collection('ro_dishes').doc(event.dishId).remove()
        .then(() => ({ code: 0 }))

    case 'listDishes':
      return await db.collection('ro_dishes')
        .orderBy('sort_order', 'asc')
        .get()
        .then(r => ({ code: 0, data: r.data }))

    case 'setDailyMenu': {
      const { date, dishes } = event
      const { data: old } = await db.collection('ro_daily_menu').where({ date }).get()
      for (const o of old) {
        await db.collection('ro_daily_menu').doc(o._id).remove()
      }
      for (const d of dishes) {
        await db.collection('ro_daily_menu').add({
          data: { date, dish_id: d.dish_id, stock: d.stock, sold: 0 }
        })
      }
      return { code: 0 }
    }

    case 'getDailyMenu': {
      const { data } = await db.collection('ro_daily_menu')
        .where({ date: event.date })
        .get()
      return { code: 0, data }
    }

    case 'copyMenu': {
      const { fromDate, toDate } = event
      const { data: source } = await db.collection('ro_daily_menu')
        .where({ date: fromDate })
        .get()
      for (const s of source) {
        await db.collection('ro_daily_menu').add({
          data: { date: toDate, dish_id: s.dish_id, stock: s.stock, sold: 0 }
        })
      }
      return { code: 0 }
    }

    case 'updateStock': {
      const { menuId, stock } = event
      return await db.collection('ro_daily_menu').doc(menuId)
        .update({ data: { stock } })
        .then(() => ({ code: 0 }))
    }

    case 'addAddress':
      return await db.collection('ro_addresses').add({
        data: { name: event.name, address: event.address, active: true }
      }).then(r => ({ code: 0, data: { _id: r._id } }))

    case 'updateAddress':
      return await db.collection('ro_addresses').doc(event.addressId).update({
        data: { name: event.name, address: event.address, active: event.active }
      }).then(() => ({ code: 0 }))

    case 'deleteAddress':
      return await db.collection('ro_addresses').doc(event.addressId).remove()
        .then(() => ({ code: 0 }))

    case 'listAddresses':
      return await db.collection('ro_addresses')
        .where({ active: true })
        .get()
        .then(r => ({ code: 0, data: r.data }))

    case 'confirmOrder':
      return await db.collection('ro_orders').doc(event.orderId)
        .update({ data: { status: 'confirmed', updated_at: db.serverDate() } })
        .then(() => ({ code: 0 }))

    case 'markDelivered':
      return await db.collection('ro_orders').doc(event.orderId)
        .update({ data: { status: 'delivered', updated_at: db.serverDate() } })
        .then(() => ({ code: 0 }))

    case 'getStats': {
      const { date: statsDate } = event
      const { data: orders } = await db.collection('ro_orders')
        .where({ date: statsDate, status: db.command.neq('cancelled') })
        .get()

      const totalOrders = orders.length
      const totalAmount = orders.reduce((sum, o) => sum + (o.total || 0), 0)
      const dishCount = {}
      orders.forEach(o => {
        o.items.forEach(item => {
          dishCount[item.dish_name] = (dishCount[item.dish_name] || 0) + o.portions
        })
      })

      return { code: 0, data: { totalOrders, totalAmount, dishCount } }
    }

    default:
      return { code: -1, msg: '未知操作' }
  }
}
