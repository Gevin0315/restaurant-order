const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { date, address_id, items, portions } = event

  const meatItems = items.filter(i => i.type === 'meat')
  const vegItems = items.filter(i => i.type === 'veg')
  if (vegItems.length !== 1 || meatItems.length < 1 || meatItems.length > 2) {
    return { code: -1, msg: '请选择1个素菜和1~2个荤菜' }
  }

  const unitPrice = meatItems.length === 1 ? 14 : 16
  const total = unitPrice * portions

  const transaction = await db.startTransaction()
  try {
    for (const item of items) {
      const { data: menuData } = await transaction.collection('ro_daily_menu')
        .where({ date, dish_id: item.dish_id })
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

    const { total: orderCount } = await transaction.collection('ro_orders')
      .where({ date, status: _.neq('cancelled') })
      .count()
    const orderNo = String(orderCount + 1).padStart(3, '0')

    const orderResult = await transaction.collection('ro_orders').add({
      data: {
        _openid: OPENID,
        date,
        address_id,
        items,
        portions,
        total,
        unit_price: unitPrice,
        order_no: orderNo,
        status: 'pending',
        created_at: db.serverDate(),
        updated_at: db.serverDate()
      }
    })

    await transaction.commit()
    return { code: 0, data: { orderId: orderResult._id, orderNo, total } }
  } catch (err) {
    await transaction.rollback()
    return { code: -1, msg: '下单失败，请重试' }
  }
}
