const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { orderId } = event

  const now = new Date()
  if (now.getHours() > 11 || (now.getHours() === 11 && now.getMinutes() >= 20)) {
    return { code: -1, msg: '已截单，无法取消' }
  }

  const { data: order } = await db.collection('ro_orders').doc(orderId).get()
  if (order._openid !== OPENID) return { code: -1, msg: '无权操作' }
  if (order.status === 'cancelled') return { code: -1, msg: '订单已取消' }

  const transaction = await db.startTransaction()
  try {
    for (const item of order.items) {
      await transaction.collection('ro_daily_menu')
        .where({ date: order.date, dish_id: item.dish_id })
        .update({ data: { sold: _.inc(-order.portions) } })
    }

    await transaction.collection('ro_orders').doc(orderId).update({
      data: { status: 'cancelled', updated_at: db.serverDate() }
    })

    await transaction.commit()
    return { code: 0 }
  } catch (err) {
    await transaction.rollback()
    return { code: -1, msg: '取消失败，请重试' }
  }
}
