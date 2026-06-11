const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { date } = event

  const { data: menuItems } = await db.collection('ro_daily_menu')
    .where({ date })
    .get()

  if (menuItems.length === 0) {
    return { code: 0, data: { meat: [], veg: [] } }
  }

  const dishIds = menuItems.map(m => m.dish_id)
  const { data: dishes } = await db.collection('ro_dishes')
    .where({ _id: db.command.in(dishIds) })
    .get()

  const dishMap = {}
  dishes.forEach(d => { dishMap[d._id] = d })

  const meat = []
  const veg = []

  menuItems.forEach(m => {
    const dish = dishMap[m.dish_id]
    if (!dish || !dish.active) return
    const item = {
      ...dish,
      menu_id: m._id,
      stock: m.stock,
      sold: m.sold || 0
    }
    if (dish.type === 'meat') meat.push(item)
    else veg.push(item)
  })

  meat.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
  veg.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))

  return { code: 0, data: { meat, veg } }
}
