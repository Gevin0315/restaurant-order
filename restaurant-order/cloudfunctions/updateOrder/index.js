const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { orderId, items, portions } = event

  const now = new Date()
  if (now.getHours() > 11 || (now.getHours() === 11 && now.getMinutes() >= 20)) {
    return { code: -1, msg: '已截单，无法修改' }
  }

  const { data: orderData } = await db.collection('ro_orders').doc(orderId).get()
  const order = orderData
  if (order._openid !== OPENID) return { code: -1, msg: '无权操作' }
  if (order.status === 'cancelled' || order.status === 'delivered') {
    return { code: -1, msg: '订单状态不允许修改' }
  }

  const meatItems = items.filter(i => i.type === 'meat')
  const vegItems = items.filter(i => i.type === 'veg')
  if (vegItems.length !== 1 || meatItems.length < 1 || meatItems.length > 2) {
    return { code: -1, msg: '请选择1个素菜和1~2个荤菜' }
  }

  const unitPrice = meatItems.length === 1 ? 14 : 16
  const total = unitPrice * portions

  const transaction = await db.startTransaction()
  try {
    for (const item of order.items) {
      await transaction.collection('ro_daily_menu')
        .where({ date: order.date, dish_id: item.dish_id })
        .update({ data: { sold: _.inc(-order.portions) } })
    }

    for (const item of items) {
      const { data: menuData } = await transaction.collection('ro_daily_menu')
        .where({ date: order.date, dish_id: item.dish_id })
        .get()

      if (menuData.length === 0) {
        await transaction.rollback()
        return { code: -1, msg: `${item.dish_name} 不在今日菜单` }
      }

      const menu = menuData[0]
      if ((menu.stock - (menu.sold || 0)) < portions) {
        await transaction.rollback()
        return { code: -1, msg: `${item.dish_name} 库存不足` }
      }

      await transaction.collection('ro_daily_menu')
        .doc(menu._id)
        .update({ data: { sold: _.inc(portions) } })
    }

    await transaction.collection('ro_orders').doc(orderId).update({
      data: {
        items,
        portions,
        total,
        unit_price: unitPrice,
        updated_at: db.serverDate()
      }
    })

    await transaction.commit()
    return { code: 0, data: { total } }
  } catch (err) {
    await transaction.rollback()
    return { code: -1, msg: '修改失败，请重试' }
  }
}
