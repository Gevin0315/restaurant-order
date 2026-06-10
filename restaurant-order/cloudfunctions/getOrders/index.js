const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { date, address_id, isAdmin } = event

  if (isAdmin && address_id) {
    const { data } = await db.collection('orders')
      .where({ date, address_id, status: db.command.neq('cancelled') })
      .orderBy('created_at', 'desc')
      .get()
    return { code: 0, data }
  }

  if (isAdmin && date) {
    const { data } = await db.collection('orders')
      .where({ date, status: db.command.neq('cancelled') })
      .orderBy('created_at', 'desc')
      .get()
    return { code: 0, data }
  }

  const { data } = await db.collection('orders')
    .where({ _openid: OPENID })
    .orderBy('created_at', 'desc')
    .limit(50)
    .get()
  return { code: 0, data }
}
