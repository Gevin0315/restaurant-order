# 餐厅点餐小程序实现计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建一个基于微信云开发的餐厅点餐小程序，支持按天菜单管理、用户点餐、订单管理、配送地址管理。

**Architecture:** 微信小程序原生前端 + 微信云开发后端（云函数 + 云数据库）。用户端4个页面（点餐/确认/订单/个人中心），管理端4个页面（菜品/菜单/订单/地址）。订单通过云函数创建和管理，库存实时扣减。

**Tech Stack:** 微信小程序原生（WXML/WXSS/JS）、微信云开发（云函数Node.js、云数据库JSON）

---

## 文件结构

```
restaurant-order/
├── project.config.json           # 小程序项目配置
├── miniprogram/
│   ├── app.js                    # 应用入口，初始化云
│   ├── app.json                  # 页面路由、tabBar配置
│   ├── app.wxss                  # 全局样式
│   ├── utils/
│   │   ├── api.js                # 云函数调用封装
│   │   ├── price.js              # 价格计算
│   │   └── time.js               # 截单时间判断
│   ├── components/
│   │   ├── dish-item/            # 菜品列表项组件
│   │   │   ├── dish-item.js
│   │   │   ├── dish-item.json
│   │   │   ├── dish-item.wxml
│   │   │   └── dish-item.wxss
│   │   └── order-card/           # 订单卡片组件
│   │       ├── order-card.js
│   │       ├── order-card.json
│   │       ├── order-card.wxml
│   │       └── order-card.wxss
│   └── pages/
│       ├── home/                 # 首页/点餐页
│       │   ├── home.js
│       │   ├── home.json
│       │   ├── home.wxml
│       │   └── home.wxss
│       ├── confirm/              # 订单确认页
│       │   ├── confirm.js
│       │   ├── confirm.json
│       │   ├── confirm.wxml
│       │   └── confirm.wxss
│       ├── orders/               # 我的订单页
│       │   ├── orders.js
│       │   ├── orders.json
│       │   ├── orders.wxml
│       │   └── orders.wxss
│       ├── profile/              # 个人中心
│       │   ├── profile.js
│       │   ├── profile.json
│       │   ├── profile.wxml
│       │   └── profile.wxss
│       └── admin/
│           ├── dishes/           # 菜品管理
│           │   ├── dishes.js
│           │   ├── dishes.json
│           │   ├── dishes.wxml
│           │   └── dishes.wxss
│           ├── menu/             # 每日菜单管理
│           │   ├── menu.js
│           │   ├── menu.json
│           │   ├── menu.wxml
│           │   └── menu.wxss
│           ├── orders/           # 订单管理
│           │   ├── orders.js
│           │   ├── orders.json
│           │   ├── orders.wxml
│           │   └── orders.wxss
│           └── addresses/        # 配送地址管理
│               ├── addresses.js
│               ├── addresses.json
│               ├── addresses.wxml
│               └── addresses.wxss
└── cloudfunctions/
    ├── getMenu/                  # 获取每日菜单
    │   ├── index.js
    │   └── package.json
    ├── createOrder/              # 创建订单
    │   ├── index.js
    │   └── package.json
    ├── updateOrder/              # 修改订单
    │   ├── index.js
    │   └── package.json
    ├── cancelOrder/              # 取消订单
    │   ├── index.js
    │   └── package.json
    ├── getOrders/                # 查询订单
    │   ├── index.js
    │   └── package.json
    └── admin/                    # 管理端云函数
        ├── index.js
        └── package.json
```

---

## Task 1: 项目初始化与云开发配置

**Files:**
- Create: `restaurant-order/project.config.json`
- Create: `restaurant-order/miniprogram/app.js`
- Create: `restaurant-order/miniprogram/app.json`
- Create: `restaurant-order/miniprogram/app.wxss`

- [ ] **Step 1: 创建项目目录和配置文件**

```json
// project.config.json
{
  "miniprogramRoot": "miniprogram/",
  "cloudfunctionRoot": "cloudfunctions/",
  "setting": {
    "urlCheck": true,
    "es6": true,
    "enhance": true,
    "postcss": true,
    "preloadBackgroundData": false,
    "minified": true,
    "newFeature": true,
    "autoAudits": false,
    "checkInvalidKey": true,
    "checkSiteMap": true,
    "uploadWithSourceMap": true,
    "compileHotReLoad": false,
    "useMultiFrameRuntime": true,
    "useApiHook": true,
    "babelSetting": {
      "ignore": [],
      "disablePlugins": [],
      "outputPath": ""
    }
  },
  "appid": "YOUR_APPID",
  "projectname": "restaurant-order",
  "cloudfunctionTemplateRoot": "",
  "condition": {}
}
```

- [ ] **Step 2: 创建 app.js — 初始化云开发**

```javascript
// miniprogram/app.js
App({
  onLaunch() {
    if (wx.cloud) {
      wx.cloud.init({
        env: 'YOUR_CLOUD_ENV_ID',
        traceUser: true
      })
    }
  },
  globalData: {
    userInfo: null,
    isAdmin: false
  }
})
```

- [ ] **Step 3: 创建 app.json — 页面路由和 tabBar**

```json
{
  "pages": [
    "pages/home/home",
    "pages/confirm/confirm",
    "pages/orders/orders",
    "pages/profile/profile",
    "pages/admin/dishes/dishes",
    "pages/admin/menu/menu",
    "pages/admin/orders/orders",
    "pages/admin/addresses/addresses"
  ],
  "window": {
    "backgroundTextStyle": "light",
    "navigationBarBackgroundColor": "#FF6B35",
    "navigationBarTitleText": "点餐",
    "navigationBarTextStyle": "white"
  },
  "tabBar": {
    "color": "#999999",
    "selectedColor": "#FF6B35",
    "list": [
      {
        "pagePath": "pages/home/home",
        "text": "点餐",
        "iconPath": "images/order.png",
        "selectedIconPath": "images/order-active.png"
      },
      {
        "pagePath": "pages/orders/orders",
        "text": "订单",
        "iconPath": "images/list.png",
        "selectedIconPath": "images/list-active.png"
      },
      {
        "pagePath": "pages/profile/profile",
        "text": "我的",
        "iconPath": "images/user.png",
        "selectedIconPath": "images/user-active.png"
      }
    ]
  },
  "sitemapLocation": "sitemap.json",
  "style": "v2"
}
```

- [ ] **Step 4: 创建全局样式**

```css
/* miniprogram/app.wxss */
page {
  background-color: #f5f5f5;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  font-size: 28rpx;
  color: #333;
}

.container {
  padding: 20rpx;
}

.btn-primary {
  background-color: #FF6B35;
  color: #fff;
  border-radius: 12rpx;
  padding: 20rpx 40rpx;
  text-align: center;
  font-size: 32rpx;
}

.btn-primary.disabled {
  background-color: #ccc;
}

.btn-danger {
  background-color: #e74c3c;
  color: #fff;
  border-radius: 12rpx;
  padding: 16rpx 32rpx;
  text-align: center;
  font-size: 28rpx;
}
```

- [ ] **Step 5: 用微信开发者工具打开项目，确认能正常加载**

在微信开发者工具中导入 `restaurant-order/` 目录，确认无报错，页面能正常显示。

- [ ] **Step 6: Commit**

```bash
git add restaurant-order/
git commit -m "feat: init mini program project with cloud dev setup"
```

---

## Task 2: 工具函数与公共组件

**Files:**
- Create: `restaurant-order/miniprogram/utils/api.js`
- Create: `restaurant-order/miniprogram/utils/price.js`
- Create: `restaurant-order/miniprogram/utils/time.js`
- Create: `restaurant-order/miniprogram/components/dish-item/` (4 files)
- Create: `restaurant-order/miniprogram/components/order-card/` (4 files)

- [ ] **Step 1: 创建价格计算工具**

```javascript
// miniprogram/utils/price.js

/**
 * 计算单份价格
 * @param {number} meatCount - 荤菜数量（1或2）
 * @returns {number} 单份价格
 */
function calcUnitPrice(meatCount) {
  if (meatCount === 1) return 14
  if (meatCount === 2) return 16
  return 0
}

/**
 * 计算总价
 * @param {number} meatCount - 荤菜数量
 * @param {number} portions - 份数
 * @returns {number} 总价
 */
function calcTotal(meatCount, portions) {
  return calcUnitPrice(meatCount) * portions
}

module.exports = { calcUnitPrice, calcTotal }
```

- [ ] **Step 2: 创建截单时间工具**

```javascript
// miniprogram/utils/time.js

const CUTOFF_HOUR = 11
const CUTOFF_MINUTE = 20

/**
 * 判断当前是否已截单
 * @returns {boolean}
 */
function isCutoff() {
  const now = new Date()
  return now.getHours() > CUTOFF_HOUR ||
    (now.getHours() === CUTOFF_HOUR && now.getMinutes() >= CUTOFF_MINUTE)
}

/**
 * 获取截单时间描述
 * @returns {string}
 */
function getCutoffText() {
  return `每天 ${CUTOFF_HOUR}:${String(CUTOFF_MINUTE).padStart(2, '0')} 截单`
}

module.exports = { isCutoff, getCutoffText }
```

- [ ] **Step 3: 创建云函数调用封装**

```javascript
// miniprogram/utils/api.js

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

// 用户端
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

// 管理端
function adminCall(action, data) {
  return callFunction('admin', { action, ...data })
}

module.exports = {
  callFunction,
  getMenu,
  createOrder,
  updateOrder,
  cancelOrder,
  getOrders,
  adminCall
}
```

- [ ] **Step 4: 创建菜品列表项组件**

```javascript
// miniprogram/components/dish-item/dish-item.js
Component({
  properties: {
    dish: { type: Object, value: {} },
    selected: { type: Boolean, value: false },
    disabled: { type: Boolean, value: false }
  },
  methods: {
    onTap() {
      if (!this.data.disabled) {
        this.triggerEvent('toggle', { dish: this.data.dish })
      }
    }
  }
})
```

```html
<!-- miniprogram/components/dish-item/dish-item.wxml -->
<view class="dish-item {{selected ? 'selected' : ''}} {{disabled ? 'disabled' : ''}}" bindtap="onTap">
  <view class="dish-info">
    <text class="dish-name">{{dish.name}}</text>
    <text class="dish-price" wx:if="{{dish.type === 'meat'}}">¥14/¥16</text>
    <text class="dish-price free" wx:else>免费</text>
  </view>
  <view class="dish-check" wx:if="{{selected}}">✓</view>
  <view class="dish-stock" wx:if="{{dish.stock !== undefined}}">
    余{{dish.stock - dish.sold}}
  </view>
</view>
```

```json
{ "component": true }
```

```css
/* miniprogram/components/dish-item/dish-item.wxss */
.dish-item {
  display: flex;
  align-items: center;
  padding: 24rpx;
  background: #fff;
  border-radius: 12rpx;
  margin-bottom: 16rpx;
}
.dish-item.selected { border: 2rpx solid #FF6B35; }
.dish-item.disabled { opacity: 0.5; }
.dish-info { flex: 1; }
.dish-name { font-size: 30rpx; }
.dish-price { font-size: 24rpx; color: #999; margin-left: 16rpx; }
.dish-price.free { color: #27ae60; }
.dish-check { color: #FF6B35; font-size: 36rpx; font-weight: bold; }
.dish-stock { font-size: 22rpx; color: #999; margin-left: 16rpx; }
```

- [ ] **Step 5: 创建订单卡片组件**

```javascript
// miniprogram/components/order-card/order-card.js
Component({
  properties: {
    order: { type: Object, value: {} }
  },
  methods: {
    onTap() {
      this.triggerEvent('tap', { order: this.data.order })
    }
  }
})
```

```html
<!-- miniprogram/components/order-card/order-card.wxml -->
<view class="order-card" bindtap="onTap">
  <view class="order-header">
    <text class="order-date">{{order.date}}</text>
    <text class="order-status {{order.status}}">{{statusText}}</text>
  </view>
  <view class="order-items">
    <text wx:for="{{order.items}}" wx:key="dish_id">{{item.dish_name}} </text>
  </view>
  <view class="order-footer">
    <text class="order-portion">x{{order.portions}}</text>
    <text class="order-total">¥{{order.total}}</text>
  </view>
</view>
```

```javascript
// 在 Component 的 methods 之前加 computed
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
      this.triggerEvent('tap', { order: this.data.order })
    }
  }
})
```

```json
{ "component": true }
```

```css
/* miniprogram/components/order-card/order-card.wxss */
.order-card {
  background: #fff;
  border-radius: 12rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
}
.order-header { display: flex; justify-content: space-between; margin-bottom: 12rpx; }
.order-date { font-size: 28rpx; color: #666; }
.order-status { font-size: 24rpx; padding: 4rpx 12rpx; border-radius: 8rpx; }
.order-status.pending { background: #fff3cd; color: #856404; }
.order-status.confirmed { background: #d4edda; color: #155724; }
.order-status.delivered { background: #d1ecf1; color: #0c5460; }
.order-status.cancelled { background: #f8d7da; color: #721c24; }
.order-items { font-size: 26rpx; color: #333; margin-bottom: 12rpx; }
.order-footer { display: flex; justify-content: space-between; }
.order-portion { font-size: 24rpx; color: #999; }
.order-total { font-size: 30rpx; color: #FF6B35; font-weight: bold; }
```

- [ ] **Step 6: Commit**

```bash
git add restaurant-order/miniprogram/utils/ restaurant-order/miniprogram/components/
git commit -m "feat: add utils (price, time, api) and shared components"
```

---

## Task 3: 云函数 — 数据操作层

**Files:**
- Create: `restaurant-order/cloudfunctions/getMenu/`
- Create: `restaurant-order/cloudfunctions/createOrder/`
- Create: `restaurant-order/cloudfunctions/updateOrder/`
- Create: `restaurant-order/cloudfunctions/cancelOrder/`
- Create: `restaurant-order/cloudfunctions/getOrders/`
- Create: `restaurant-order/cloudfunctions/admin/`

- [ ] **Step 1: 创建 getMenu 云函数**

```javascript
// cloudfunctions/getMenu/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { date } = event

  // 获取当日菜单（关联菜品信息）
  const { data: menuItems } = await db.collection('daily_menu')
    .where({ date })
    .get()

  if (menuItems.length === 0) {
    return { code: 0, data: { meat: [], veg: [] } }
  }

  // 获取菜品详情
  const dishIds = menuItems.map(m => m.dish_id)
  const { data: dishes } = await db.collection('dishes')
    .where({ _id: db.command.in(dishIds) })
    .get()

  // 合并菜单和菜品信息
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

  // 按 sort_order 排序
  meat.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))
  veg.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))

  return { code: 0, data: { meat, veg } }
}
```

```json
// cloudfunctions/getMenu/package.json
{
  "name": "getMenu",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 2: 创建 createOrder 云函数**

```javascript
// cloudfunctions/createOrder/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { date, address_id, items, portions } = event

  // 校验：荤菜1~2个，素菜恰好1个
  const meatItems = items.filter(i => i.type === 'meat')
  const vegItems = items.filter(i => i.type === 'veg')
  if (vegItems.length !== 1 || meatItems.length < 1 || meatItems.length > 2) {
    return { code: -1, msg: '请选择1个素菜和1~2个荤菜' }
  }

  // 计算价格
  const unitPrice = meatItems.length === 1 ? 14 : 16
  const total = unitPrice * portions

  // 检查库存并扣减（事务）
  const transaction = await db.startTransaction()
  try {
    for (const item of items) {
      const { data: menuData } = await transaction.collection('daily_menu')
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

      await transaction.collection('daily_menu')
        .doc(menu._id)
        .update({ data: { sold: _.inc(portions) } })
    }

    // 创建订单
    const orderResult = await transaction.collection('orders').add({
      data: {
        _openid: OPENID,
        date,
        address_id,
        items,
        portions,
        total,
        unit_price: unitPrice,
        status: 'confirmed',
        created_at: db.serverDate(),
        updated_at: db.serverDate()
      }
    })

    await transaction.commit()
    return { code: 0, data: { orderId: orderResult._id, total } }
  } catch (err) {
    await transaction.rollback()
    return { code: -1, msg: '下单失败，请重试' }
  }
}
```

```json
// cloudfunctions/createOrder/package.json
{
  "name": "createOrder",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "wx-server-sdk": "~2.6.3"
  }
}
```

- [ ] **Step 3: 创建 updateOrder 云函数**

```javascript
// cloudfunctions/updateOrder/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { orderId, items, portions } = event

  // 检查截单时间
  const now = new Date()
  if (now.getHours() > 11 || (now.getHours() === 11 && now.getMinutes() >= 20)) {
    return { code: -1, msg: '已截单，无法修改' }
  }

  // 获取原订单
  const { data: orderData } = await db.collection('orders').doc(orderId).get()
  const order = orderData
  if (order._openid !== OPENID) return { code: -1, msg: '无权操作' }
  if (order.status === 'cancelled' || order.status === 'delivered') {
    return { code: -1, msg: '订单状态不允许修改' }
  }

  // 校验新选菜
  const meatItems = items.filter(i => i.type === 'meat')
  const vegItems = items.filter(i => i.type === 'veg')
  if (vegItems.length !== 1 || meatItems.length < 1 || meatItems.length > 2) {
    return { code: -1, msg: '请选择1个素菜和1~2个荤菜' }
  }

  const unitPrice = meatItems.length === 1 ? 14 : 16
  const total = unitPrice * portions

  const transaction = await db.startTransaction()
  try {
    // 释放原订单库存
    for (const item of order.items) {
      await transaction.collection('daily_menu')
        .where({ date: order.date, dish_id: item.dish_id })
        .update({ data: { sold: _.inc(-order.portions) } })
    }

    // 扣减新库存
    for (const item of items) {
      const { data: menuData } = await transaction.collection('daily_menu')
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

      await transaction.collection('daily_menu')
        .doc(menu._id)
        .update({ data: { sold: _.inc(portions) } })
    }

    // 更新订单
    await transaction.collection('orders').doc(orderId).update({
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
```

- [ ] **Step 4: 创建 cancelOrder 云函数**

```javascript
// cloudfunctions/cancelOrder/index.js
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

  const { data: order } = await db.collection('orders').doc(orderId).get()
  if (order._openid !== OPENID) return { code: -1, msg: '无权操作' }
  if (order.status === 'cancelled') return { code: -1, msg: '订单已取消' }

  const transaction = await db.startTransaction()
  try {
    // 释放库存
    for (const item of order.items) {
      await transaction.collection('daily_menu')
        .where({ date: order.date, dish_id: item.dish_id })
        .update({ data: { sold: _.inc(-order.portions) } })
    }

    await transaction.collection('orders').doc(orderId).update({
      data: { status: 'cancelled', updated_at: db.serverDate() }
    })

    await transaction.commit()
    return { code: 0 }
  } catch (err) {
    await transaction.rollback()
    return { code: -1, msg: '取消失败，请重试' }
  }
}
```

- [ ] **Step 5: 创建 getOrders 云函数**

```javascript
// cloudfunctions/getOrders/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  const { date, address_id, isAdmin } = event

  if (isAdmin && address_id) {
    // 管理员按地址查订单
    const { data } = await db.collection('orders')
      .where({ date, address_id, status: db.command.neq('cancelled') })
      .orderBy('created_at', 'desc')
      .get()
    return { code: 0, data }
  }

  if (isAdmin && date) {
    // 管理员查某天所有订单
    const { data } = await db.collection('orders')
      .where({ date, status: db.command.neq('cancelled') })
      .orderBy('created_at', 'desc')
      .get()
    return { code: 0, data }
  }

  // 普通用户查自己的订单
  const { data } = await db.collection('orders')
    .where({ _openid: OPENID })
    .orderBy('created_at', 'desc')
    .limit(50)
    .get()
  return { code: 0, data }
}
```

- [ ] **Step 6: 创建管理端统一云函数**

```javascript
// cloudfunctions/admin/index.js
const cloud = require('wx-server-sdk')
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()
const _ = db.command

async function checkAdmin(openid) {
  const { data } = await db.collection('users')
    .where({ _openid: openid, is_admin: true })
    .get()
  return data.length > 0
}

exports.main = async (event) => {
  const { OPENID } = cloud.getWXContext()
  if (!(await checkAdmin(OPENID))) {
    return { code: -1, msg: '无管理员权限' }
  }

  const { action } = event

  switch (action) {
    // 菜品管理
    case 'addDish':
      return await db.collection('dishes').add({
        data: {
          name: event.name,
          type: event.type,
          active: true,
          sort_order: event.sort_order || 0
        }
      }).then(r => ({ code: 0, data: { _id: r._id } }))

    case 'updateDish':
      return await db.collection('dishes').doc(event.dishId).update({
        data: { name: event.name, type: event.type, active: event.active, sort_order: event.sort_order }
      }).then(() => ({ code: 0 }))

    case 'deleteDish':
      return await db.collection('dishes').doc(event.dishId).remove()
        .then(() => ({ code: 0 }))

    case 'listDishes':
      return await db.collection('dishes')
        .orderBy('sort_order', 'asc')
        .get()
        .then(r => ({ code: 0, data: r.data }))

    // 每日菜单管理
    case 'setDailyMenu': {
      const { date, dishes } = event // dishes: [{dish_id, stock}]
      // 先删除当天旧菜单
      const { data: old } = await db.collection('daily_menu').where({ date }).get()
      for (const o of old) {
        await db.collection('daily_menu').doc(o._id).remove()
      }
      // 写入新菜单
      for (const d of dishes) {
        await db.collection('daily_menu').add({
          data: { date, dish_id: d.dish_id, stock: d.stock, sold: 0 }
        })
      }
      return { code: 0 }
    }

    case 'getDailyMenu': {
      const { data } = await db.collection('daily_menu')
        .where({ date: event.date })
        .get()
      return { code: 0, data }
    }

    case 'copyMenu': {
      const { fromDate, toDate } = event
      const { data: source } = await db.collection('daily_menu')
        .where({ date: fromDate })
        .get()
      for (const s of source) {
        await db.collection('daily_menu').add({
          data: { date: toDate, dish_id: s.dish_id, stock: s.stock, sold: 0 }
        })
      }
      return { code: 0 }
    }

    case 'updateStock': {
      const { menuId, stock } = event
      return await db.collection('daily_menu').doc(menuId)
        .update({ data: { stock } })
        .then(() => ({ code: 0 }))
    }

    // 配送地址管理
    case 'addAddress':
      return await db.collection('addresses').add({
        data: { name: event.name, address: event.address, active: true }
      }).then(r => ({ code: 0, data: { _id: r._id } }))

    case 'updateAddress':
      return await db.collection('addresses').doc(event.addressId).update({
        data: { name: event.name, address: event.address, active: event.active }
      }).then(() => ({ code: 0 }))

    case 'deleteAddress':
      return await db.collection('addresses').doc(event.addressId).remove()
        .then(() => ({ code: 0 }))

    case 'listAddresses':
      return await db.collection('addresses')
        .where({ active: true })
        .get()
        .then(r => ({ code: 0, data: r.data }))

    // 订单管理
    case 'markDelivered':
      return await db.collection('orders').doc(event.orderId)
        .update({ data: { status: 'delivered', updated_at: db.serverDate() } })
        .then(() => ({ code: 0 }))

    case 'getStats': {
      const { date: statsDate } = event
      const { data: orders } = await db.collection('orders')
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
```

- [ ] **Step 7: 在云开发控制台创建数据库集合**

在微信开发者工具的云开发控制台中手动创建以下集合：
- `dishes`
- `daily_menu`
- `orders`
- `addresses`
- `users`

并为每个集合设置数据权限：所有用户可读，仅创建者可读写（orders/users），仅管理员可读写（dishes/daily_menu/addresses）。

- [ ] **Step 8: 上传并部署所有云函数**

在微信开发者工具中，右键每个云函数目录 → "上传并部署：云端安装依赖"。

- [ ] **Step 9: Commit**

```bash
git add restaurant-order/cloudfunctions/
git commit -m "feat: add cloud functions for orders, menu, and admin operations"
```

---

## Task 4: 用户端 — 点餐页（首页）

**Files:**
- Create: `restaurant-order/miniprogram/pages/home/home.js`
- Create: `restaurant-order/miniprogram/pages/home/home.json`
- Create: `restaurant-order/miniprogram/pages/home/home.wxml`
- Create: `restaurant-order/miniprogram/pages/home/home.wxss`

- [ ] **Step 1: 创建点餐页 JSON 配置**

```json
{
  "navigationBarTitleText": "今日点餐",
  "usingComponents": {
    "dish-item": "/components/dish-item/dish-item"
  }
}
```

- [ ] **Step 2: 创建点餐页 WXML**

```html
<!-- miniprogram/pages/home/home.wxml -->
<view class="page-home">
  <!-- 顶部信息栏 -->
  <view class="header">
    <view class="date">{{today}}</view>
    <picker bindchange="onAddressChange" range="{{addressNames}}" value="{{addressIndex}}">
      <view class="address-picker">
        📍 {{currentAddress.name || '选择配送地址'}}
        <text class="arrow">▾</text>
      </view>
    </picker>
  </view>

  <!-- 截单提示 -->
  <view class="cutoff-bar {{cutoff ? 'cutoff-active' : ''}}">
    <text wx:if="{{cutoff}}">今日已截单，明天再来</text>
    <text wx:else>截单时间：11:20</text>
  </view>

  <!-- 素菜区 -->
  <view class="section">
    <view class="section-title">素菜 <text class="section-hint">（选1个，免费）</text></view>
    <dish-item
      wx:for="{{vegList}}"
      wx:key="_id"
      dish="{{item}}"
      selected="{{selectedVeg._id === item._id}}"
      disabled="{{cutoff || item.stock - item.sold <= 0}}"
      bind:toggle="onToggleVeg"
    />
  </view>

  <!-- 荤菜区 -->
  <view class="section">
    <view class="section-title">荤菜 <text class="section-hint">（选1~2个）</text></view>
    <dish-item
      wx:for="{{meatList}}"
      wx:key="_id"
      dish="{{item}}"
      selected="{{selectedMeatIds[item._id]}}"
      disabled="{{cutoff || item.stock - item.sold <= 0 || (selectedMeatCount >= 2 && !selectedMeatIds[item._id])}}"
      bind:toggle="onToggleMeat"
    />
  </view>

  <!-- 底部购物车栏 -->
  <view class="cart-bar" wx:if="{{!cutoff}}">
    <view class="cart-left">
      <view class="portion-control">
        <text class="portion-label">份数</text>
        <view class="portion-btn" bindtap="decreasePortion">-</view>
        <text class="portion-num">{{portions}}</text>
        <view class="portion-btn" bindtap="increasePortion">+</view>
      </view>
      <view class="total-price">¥{{totalPrice}}</view>
    </view>
    <view class="cart-btn {{canOrder ? '' : 'disabled'}}" bindtap="goConfirm">
      去下单
    </view>
  </view>
</view>
```

- [ ] **Step 3: 创建点餐页 JS**

```javascript
// miniprogram/pages/home/home.js
const api = require('../../utils/api')
const { calcTotal } = require('../../utils/price')
const { isCutoff } = require('../../utils/time')

Page({
  data: {
    today: '',
    cutoff: false,
    vegList: [],
    meatList: [],
    selectedVeg: null,
    selectedMeatIds: {},
    selectedMeatCount: 0,
    portions: 1,
    totalPrice: 0,
    canOrder: false,
    addresses: [],
    addressNames: [],
    addressIndex: 0,
    currentAddress: {}
  },

  onLoad() {
    const today = this._formatDate(new Date())
    this.setData({ today, cutoff: isCutoff() })
    this._loadMenu(today)
    this._loadAddresses()
  },

  onShow() {
    // 每次进入刷新截单状态
    this.setData({ cutoff: isCutoff() })
  },

  async _loadMenu(date) {
    const res = await api.getMenu(date)
    if (res.code === 0) {
      this.setData({
        vegList: res.data.veg,
        meatList: res.data.meat
      })
    }
  },

  async _loadAddresses() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0 && res.data.length > 0) {
      const addresses = res.data
      const addressNames = addresses.map(a => a.name)
      this.setData({
        addresses,
        addressNames,
        currentAddress: addresses[0],
        addressIndex: 0
      })
    }
  },

  onAddressChange(e) {
    const idx = e.detail.value
    this.setData({
      addressIndex: idx,
      currentAddress: this.data.addresses[idx]
    })
  },

  onToggleVeg(e) {
    const dish = e.detail.dish
    if (this.data.selectedVeg && this.data.selectedVeg._id === dish._id) {
      this.setData({ selectedVeg: null })
    } else {
      this.setData({ selectedVeg: dish })
    }
    this._updateState()
  },

  onToggleMeat(e) {
    const dish = e.detail.dish
    const ids = { ...this.data.selectedMeatIds }
    if (ids[dish._id]) {
      delete ids[dish._id]
    } else {
      if (this.data.selectedMeatCount >= 2) return
      ids[dish._id] = true
    }
    this.setData({
      selectedMeatIds: ids,
      selectedMeatCount: Object.keys(ids).length
    })
    this._updateState()
  },

  _updateState() {
    const hasVeg = !!this.data.selectedVeg
    const meatCount = this.data.selectedMeatCount
    const canOrder = hasVeg && meatCount >= 1 && meatCount <= 2
    const totalPrice = canOrder ? calcTotal(meatCount, this.data.portions) : 0
    this.setData({ canOrder, totalPrice })
  },

  increasePortion() {
    const portions = this.data.portions + 1
    this.setData({ portions })
    this._updateState()
  },

  decreasePortion() {
    if (this.data.portions <= 1) return
    const portions = this.data.portions - 1
    this.setData({ portions })
    this._updateState()
  },

  goConfirm() {
    if (!this.data.canOrder || this.data.cutoff) return
    if (!this.data.currentAddress._id) {
      wx.showToast({ title: '请选择配送地址', icon: 'none' })
      return
    }

    const items = []
    if (this.data.selectedVeg) {
      items.push({
        dish_id: this.data.selectedVeg._id,
        dish_name: this.data.selectedVeg.name,
        type: 'veg',
        price: 0
      })
    }
    Object.keys(this.data.selectedMeatIds).forEach(id => {
      const dish = this.data.meatList.find(m => m._id === id)
      if (dish) {
        items.push({
          dish_id: dish._id,
          dish_name: dish.name,
          type: 'meat',
          price: this.data.selectedMeatCount === 1 ? 14 : 8
        })
      }
    })

    // 跳转确认页，通过全局变量传递数据
    const app = getApp()
    app.globalData.pendingOrder = {
      date: this.data.today,
      address_id: this.data.currentAddress._id,
      address_name: this.data.currentAddress.name,
      items,
      portions: this.data.portions,
      total: this.data.totalPrice
    }
    wx.navigateTo({ url: '/pages/confirm/confirm' })
  },

  _formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
})
```

- [ ] **Step 4: 创建点餐页样式**

```css
/* miniprogram/pages/home/home.wxss */
.page-home { padding-bottom: 160rpx; }

.header {
  background: #FF6B35;
  color: #fff;
  padding: 24rpx 32rpx;
}
.date { font-size: 32rpx; font-weight: bold; margin-bottom: 8rpx; }
.address-picker { font-size: 28rpx; display: flex; align-items: center; }
.arrow { margin-left: 8rpx; }

.cutoff-bar {
  background: #fff3cd;
  color: #856404;
  text-align: center;
  padding: 16rpx;
  font-size: 26rpx;
}
.cutoff-bar.cutoff-active { background: #f8d7da; color: #721c24; }

.section { padding: 20rpx 24rpx; }
.section-title { font-size: 32rpx; font-weight: bold; margin-bottom: 16rpx; }
.section-hint { font-size: 24rpx; color: #999; font-weight: normal; }

.cart-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 24rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.1);
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
}
.cart-left { display: flex; align-items: center; gap: 24rpx; }
.portion-control { display: flex; align-items: center; gap: 12rpx; }
.portion-label { font-size: 26rpx; color: #666; }
.portion-btn {
  width: 48rpx; height: 48rpx;
  border: 2rpx solid #ddd;
  border-radius: 8rpx;
  display: flex; align-items: center; justify-content: center;
  font-size: 32rpx;
}
.portion-num { font-size: 30rpx; min-width: 40rpx; text-align: center; }
.total-price { font-size: 36rpx; color: #FF6B35; font-weight: bold; }
.cart-btn {
  background: #FF6B35;
  color: #fff;
  padding: 16rpx 48rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
}
.cart-btn.disabled { background: #ccc; }
```

- [ ] **Step 5: 在微信开发者工具中测试点餐页**

- 打开小程序，确认首页正常加载
- 确认素菜/荤菜列表展示
- 测试选菜逻辑：选1素+1荤，确认价格显示14
- 测试选菜逻辑：选1素+2荤，确认价格显示16
- 测试份数增减，确认价格倍增
- 测试选2个以上荤菜时第三个不可选

- [ ] **Step 6: Commit**

```bash
git add restaurant-order/miniprogram/pages/home/
git commit -m "feat: add home page with dish selection and cart bar"
```

---

## Task 5: 用户端 — 订单确认与我的订单

**Files:**
- Create: `restaurant-order/miniprogram/pages/confirm/` (4 files)
- Create: `restaurant-order/miniprogram/pages/orders/` (4 files)

- [ ] **Step 1: 创建订单确认页**

```json
// miniprogram/pages/confirm/confirm.json
{
  "navigationBarTitleText": "确认下单"
}
```

```html
<!-- miniprogram/pages/confirm/confirm.wxml -->
<view class="page-confirm">
  <view class="section">
    <view class="section-title">配送地址</view>
    <view class="address-card">
      <text class="address-name">{{order.address_name}}</text>
    </view>
  </view>

  <view class="section">
    <view class="section-title">菜品明细</view>
    <view class="item-row" wx:for="{{order.items}}" wx:key="dish_id">
      <text class="item-name">{{item.dish_name}}</text>
      <text class="item-tag" wx:if="{{item.type === 'veg'}}">素</text>
      <text class="item-tag meat" wx:else>荤</text>
    </view>
  </view>

  <view class="section">
    <view class="info-row">
      <text>份数</text>
      <text>x{{order.portions}}</text>
    </view>
    <view class="info-row">
      <text>单价</text>
      <text>¥{{order.unit_price}}</text>
    </view>
    <view class="info-row total">
      <text>合计</text>
      <text class="price">¥{{order.total}}</text>
    </view>
  </view>

  <view class="bottom-bar">
    <view class="total-display">¥{{order.total}}</view>
    <view class="confirm-btn" bindtap="onConfirm">确认下单</view>
  </view>
</view>
```

```javascript
// miniprogram/pages/confirm/confirm.js
const api = require('../../utils/api')

Page({
  data: {
    order: {}
  },
  onLoad() {
    const app = getApp()
    const order = app.globalData.pendingOrder
    if (!order) {
      wx.navigateBack()
      return
    }
    // 计算单价
    const meatCount = order.items.filter(i => i.type === 'meat').length
    order.unit_price = meatCount === 1 ? 14 : 16
    this.setData({ order })
  },
  async onConfirm() {
    wx.showLoading({ title: '下单中...' })
    const order = this.data.order
    const res = await api.createOrder({
      date: order.date,
      address_id: order.address_id,
      items: order.items,
      portions: order.portions
    })
    wx.hideLoading()

    if (res.code === 0) {
      wx.showToast({ title: '下单成功', icon: 'success' })
      getApp().globalData.pendingOrder = null
      setTimeout(() => {
        wx.switchTab({ url: '/pages/orders/orders' })
      }, 1500)
    } else {
      wx.showToast({ title: res.msg || '下单失败', icon: 'none' })
    }
  }
})
```

```css
/* miniprogram/pages/confirm/confirm.wxss */
.page-confirm { padding: 20rpx; padding-bottom: 140rpx; }
.section { background: #fff; border-radius: 12rpx; padding: 24rpx; margin-bottom: 20rpx; }
.section-title { font-size: 28rpx; color: #999; margin-bottom: 16rpx; }
.address-card { font-size: 30rpx; }
.address-name { font-weight: bold; }
.item-row { display: flex; align-items: center; padding: 12rpx 0; }
.item-name { font-size: 30rpx; flex: 1; }
.item-tag { font-size: 22rpx; padding: 2rpx 12rpx; border-radius: 6rpx; background: #d4edda; color: #155724; }
.item-tag.meat { background: #fff3cd; color: #856404; }
.info-row { display: flex; justify-content: space-between; padding: 12rpx 0; font-size: 28rpx; }
.info-row.total { border-top: 2rpx solid #f0f0f0; padding-top: 16rpx; margin-top: 8rpx; }
.price { color: #FF6B35; font-size: 34rpx; font-weight: bold; }
.bottom-bar {
  position: fixed; bottom: 0; left: 0; right: 0;
  background: #fff; display: flex; align-items: center; justify-content: space-between;
  padding: 20rpx 24rpx;
  box-shadow: 0 -2rpx 10rpx rgba(0,0,0,0.1);
  padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
}
.total-display { font-size: 40rpx; color: #FF6B35; font-weight: bold; }
.confirm-btn {
  background: #FF6B35; color: #fff;
  padding: 20rpx 64rpx; border-radius: 40rpx; font-size: 32rpx;
}
```

- [ ] **Step 2: 创建我的订单页**

```json
// miniprogram/pages/orders/orders.json
{
  "navigationBarTitleText": "我的订单",
  "usingComponents": {
    "order-card": "/components/order-card/order-card"
  }
}
```

```html
<!-- miniprogram/pages/orders/orders.wxml -->
<view class="page-orders">
  <view wx:if="{{orders.length === 0}}" class="empty">
    <text>暂无订单</text>
  </view>
  <order-card
    wx:for="{{orders}}"
    wx:key="_id"
    order="{{item}}"
    bindtap="onOrderTap"
  />
</view>
```

```javascript
// miniprogram/pages/orders/orders.js
const api = require('../../utils/api')
const { isCutoff } = require('../../utils/time')

Page({
  data: {
    orders: []
  },
  onShow() {
    this._loadOrders()
  },
  async _loadOrders() {
    const res = await api.getOrders({})
    if (res.code === 0) {
      this.setData({ orders: res.data })
    }
  },
  onOrderTap(e) {
    const order = e.detail.order
    const today = this._formatDate(new Date())
    const canModify = order.date === today && order.status !== 'cancelled' && order.status !== 'delivered' && !isCutoff()

    wx.showActionSheet({
      itemList: canModify ? ['查看详情', '修改订单', '取消订单'] : ['查看详情'],
      success: (res) => {
        if (res.tapIndex === 0) {
          // 查看详情 - 暂用弹窗
          this._showDetail(order)
        } else if (res.tapIndex === 1 && canModify) {
          this._modifyOrder(order)
        } else if (res.tapIndex === 2 && canModify) {
          this._cancelOrder(order)
        }
      }
    })
  },
  _showDetail(order) {
    const items = order.items.map(i => i.dish_name).join('、')
    wx.showModal({
      title: `${order.date} 订单`,
      content: `${items}\nx${order.portions}\n合计：¥${order.total}\n状态：${order.status}`,
      showCancel: false
    })
  },
  _modifyOrder(order) {
    // 跳转到首页并传入编辑数据
    const app = getApp()
    app.globalData.editOrder = order
    wx.switchTab({ url: '/pages/home/home' })
  },
  async _cancelOrder(order) {
    const confirm = await new Promise(resolve => {
      wx.showModal({
        title: '确认取消',
        content: `取消 ${order.date} 的订单？`,
        success: res => resolve(res.confirm)
      })
    })
    if (!confirm) return

    wx.showLoading({ title: '取消中...' })
    const res = await api.cancelOrder(order._id)
    wx.hideLoading()

    if (res.code === 0) {
      wx.showToast({ title: '已取消', icon: 'success' })
      this._loadOrders()
    } else {
      wx.showToast({ title: res.msg || '取消失败', icon: 'none' })
    }
  },
  _formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
})
```

```css
/* miniprogram/pages/orders/orders.wxss */
.page-orders { padding: 20rpx; }
.empty { text-align: center; padding: 100rpx; color: #999; font-size: 30rpx; }
```

- [ ] **Step 3: 在微信开发者工具中测试下单流程**

- 选菜后点"去下单"，确认跳转到确认页
- 确认页展示正确信息
- 点"确认下单"，确认创建成功并跳转到订单页
- 在订单页能看到新订单
- 测试取消订单

- [ ] **Step 4: Commit**

```bash
git add restaurant-order/miniprogram/pages/confirm/ restaurant-order/miniprogram/pages/orders/
git commit -m "feat: add order confirmation and my orders pages"
```

---

## Task 6: 用户端 — 个人中心

**Files:**
- Create: `restaurant-order/miniprogram/pages/profile/` (4 files)

- [ ] **Step 1: 创建个人中心页面**

```json
// miniprogram/pages/profile/profile.json
{
  "navigationBarTitleText": "我的"
}
```

```html
<!-- miniprogram/pages/profile/profile.wxml -->
<view class="page-profile">
  <view class="user-card">
    <image class="avatar" src="{{userInfo.avatarUrl || '/images/default-avatar.png'}}" />
    <view class="user-info">
      <text class="nickname">{{userInfo.nickName || '微信用户'}}</text>
    </view>
  </view>

  <view class="menu-list">
    <view class="menu-item" bindtap="setDefaultAddress">
      <text>默认配送地址</text>
      <text class="menu-value">{{defaultAddressName || '未设置'}}</text>
    </view>
    <view class="menu-item" wx:if="{{isAdmin}}" bindtap="goAdmin">
      <text>管理后台</text>
      <text class="menu-arrow">›</text>
    </view>
  </view>
</view>
```

```javascript
// miniprogram/pages/profile/profile.js
const api = require('../../utils/api')

Page({
  data: {
    userInfo: {},
    isAdmin: false,
    addresses: [],
    defaultAddressName: ''
  },
  onShow() {
    this._loadUserInfo()
    this._loadAddresses()
    this._checkAdmin()
  },
  async _loadUserInfo() {
    // 小程序基础库 2.27+ 使用头像昵称填写能力
    // 这里简化处理，使用默认信息
    this.setData({
      userInfo: {
        avatarUrl: '/images/default-avatar.png',
        nickName: '用户'
      }
    })
  },
  async _checkAdmin() {
    const res = await api.adminCall('listDishes', {})
    // 如果能成功调用管理接口，说明是管理员
    if (res.code !== -1 || res.msg !== '无管理员权限') {
      this.setData({ isAdmin: true })
      getApp().globalData.isAdmin = true
    }
  },
  async _loadAddresses() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0) {
      this.setData({ addresses: res.data })
    }
  },
  setDefaultAddress() {
    const names = this.data.addresses.map(a => a.name)
    wx.showActionSheet({
      itemList: names,
      success: (res) => {
        const addr = this.data.addresses[res.tapIndex]
        this.setData({ defaultAddressName: addr.name })
        // 保存到本地存储
        wx.setStorageSync('defaultAddressId', addr._id)
        wx.setStorageSync('defaultAddressName', addr.name)
      }
    })
  },
  goAdmin() {
    wx.navigateTo({ url: '/pages/admin/dishes/dishes' })
  }
})
```

```css
/* miniprogram/pages/profile/profile.wxss */
.page-profile { padding: 20rpx; }
.user-card {
  background: #FF6B35; color: #fff;
  padding: 40rpx; border-radius: 16rpx;
  display: flex; align-items: center; margin-bottom: 24rpx;
}
.avatar { width: 100rpx; height: 100rpx; border-radius: 50%; margin-right: 24rpx; }
.nickname { font-size: 34rpx; font-weight: bold; }
.menu-list { background: #fff; border-radius: 12rpx; overflow: hidden; }
.menu-item {
  display: flex; justify-content: space-between; align-items: center;
  padding: 28rpx 24rpx;
  border-bottom: 2rpx solid #f5f5f5;
  font-size: 30rpx;
}
.menu-value { color: #999; font-size: 26rpx; }
.menu-arrow { color: #ccc; font-size: 36rpx; }
```

- [ ] **Step 2: Commit**

```bash
git add restaurant-order/miniprogram/pages/profile/
git commit -m "feat: add profile page with admin entry"
```

---

## Task 7: 管理端 — 菜品管理与配送地址管理

**Files:**
- Create: `restaurant-order/miniprogram/pages/admin/dishes/` (4 files)
- Create: `restaurant-order/miniprogram/pages/admin/addresses/` (4 files)

- [ ] **Step 1: 创建菜品管理页**

```json
// miniprogram/pages/admin/dishes/dishes.json
{
  "navigationBarTitleText": "菜品管理"
}
```

```html
<!-- miniprogram/pages/admin/dishes/dishes.wxml -->
<view class="page-admin-dishes">
  <view class="add-bar">
    <input class="add-input" placeholder="菜名" value="{{newName}}" bindinput="onNameInput" />
    <picker bindchange="onTypeChange" value="{{typeIndex}}" range="{{typeNames}}">
      <view class="type-picker">{{typeNames[typeIndex]}}</view>
    </picker>
    <view class="add-btn" bindtap="addDish">添加</view>
  </view>

  <view class="dish-list">
    <view class="dish-row" wx:for="{{dishes}}" wx:key="_id">
      <text class="dish-name">{{item.name}}</text>
      <text class="dish-type {{item.type}}">{{item.type === 'meat' ? '荤' : '素'}}</text>
      <switch class="dish-switch" checked="{{item.active}}" bindchange="onToggleActive" data-id="{{item._id}}" data-dish="{{item}}" />
      <view class="dish-del" bindtap="deleteDish" data-id="{{item._id}}">删除</view>
    </view>
  </view>
</view>
```

```javascript
// miniprogram/pages/admin/dishes/dishes.js
const api = require('../../../utils/api')

Page({
  data: {
    dishes: [],
    newName: '',
    typeIndex: 0,
    typeNames: ['素菜', '荤菜'],
    types: ['veg', 'meat']
  },
  onShow() {
    this._loadDishes()
  },
  async _loadDishes() {
    const res = await api.adminCall('listDishes', {})
    if (res.code === 0) this.setData({ dishes: res.data })
  },
  onNameInput(e) { this.setData({ newName: e.detail.value }) },
  onTypeChange(e) { this.setData({ typeIndex: e.detail.value }) },
  async addDish() {
    const name = this.data.newName.trim()
    if (!name) return wx.showToast({ title: '请输入菜名', icon: 'none' })
    const type = this.data.types[this.data.typeIndex]
    await api.adminCall('addDish', { name, type })
    this.setData({ newName: '' })
    this._loadDishes()
  },
  async onToggleActive(e) {
    const { id, dish } = e.currentTarget.dataset
    await api.adminCall('updateDish', {
      dishId: id, name: dish.name, type: dish.type,
      active: e.detail.value, sort_order: dish.sort_order
    })
    this._loadDishes()
  },
  async deleteDish(e) {
    const id = e.currentTarget.dataset.id
    const ok = await new Promise(r => wx.showModal({ title: '确认删除？', success: res => r(res.confirm) }))
    if (!ok) return
    await api.adminCall('deleteDish', { dishId: id })
    this._loadDishes()
  }
})
```

```css
/* miniprogram/pages/admin/dishes/dishes.wxss */
.page-admin-dishes { padding: 20rpx; }
.add-bar { display: flex; gap: 12rpx; margin-bottom: 24rpx; }
.add-input {
  flex: 1; background: #fff; border-radius: 8rpx; padding: 16rpx; font-size: 28rpx;
}
.type-picker {
  background: #fff; border-radius: 8rpx; padding: 16rpx 24rpx; font-size: 28rpx;
}
.add-btn {
  background: #FF6B35; color: #fff; border-radius: 8rpx;
  padding: 16rpx 32rpx; font-size: 28rpx;
}
.dish-row {
  display: flex; align-items: center; padding: 20rpx;
  background: #fff; border-radius: 8rpx; margin-bottom: 12rpx;
}
.dish-name { flex: 1; font-size: 30rpx; }
.dish-type { font-size: 22rpx; padding: 4rpx 12rpx; border-radius: 6rpx; margin-right: 16rpx; }
.dish-type.meat { background: #fff3cd; color: #856404; }
.dish-type.veg { background: #d4edda; color: #155724; }
.dish-switch { transform: scale(0.8); }
.dish-del { color: #e74c3c; font-size: 26rpx; margin-left: 16rpx; }
```

- [ ] **Step 2: 创建配送地址管理页**

```json
// miniprogram/pages/admin/addresses/addresses.json
{
  "navigationBarTitleText": "配送地址管理"
}
```

```html
<!-- miniprogram/pages/admin/addresses/addresses.wxml -->
<view class="page-admin-addresses">
  <view class="add-bar">
    <input class="add-input" placeholder="公司名称" value="{{newName}}" bindinput="onNameInput" />
    <input class="add-input" placeholder="详细地址" value="{{newAddr}}" bindinput="onAddrInput" />
    <view class="add-btn" bindtap="addAddress">添加</view>
  </view>

  <view class="addr-list">
    <view class="addr-row" wx:for="{{addresses}}" wx:key="_id">
      <view class="addr-info">
        <text class="addr-name">{{item.name}}</text>
        <text class="addr-detail">{{item.address}}</text>
      </view>
      <view class="addr-del" bindtap="deleteAddress" data-id="{{item._id}}">删除</view>
    </view>
  </view>
</view>
```

```javascript
// miniprogram/pages/admin/addresses/addresses.js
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
```

```css
/* miniprogram/pages/admin/addresses/addresses.wxss */
.page-admin-addresses { padding: 20rpx; }
.add-bar { display: flex; flex-wrap: wrap; gap: 12rpx; margin-bottom: 24rpx; }
.add-input {
  flex: 1; min-width: 200rpx; background: #fff; border-radius: 8rpx; padding: 16rpx; font-size: 28rpx;
}
.add-btn {
  background: #FF6B35; color: #fff; border-radius: 8rpx;
  padding: 16rpx 32rpx; font-size: 28rpx;
}
.addr-row {
  display: flex; align-items: center; padding: 20rpx;
  background: #fff; border-radius: 8rpx; margin-bottom: 12rpx;
}
.addr-info { flex: 1; }
.addr-name { font-size: 30rpx; font-weight: bold; display: block; }
.addr-detail { font-size: 24rpx; color: #666; display: block; margin-top: 4rpx; }
.addr-del { color: #e74c3c; font-size: 26rpx; }
```

- [ ] **Step 3: Commit**

```bash
git add restaurant-order/miniprogram/pages/admin/dishes/ restaurant-order/miniprogram/pages/admin/addresses/
git commit -m "feat: add admin dish and address management pages"
```

---

## Task 8: 管理端 — 每日菜单管理与订单管理

**Files:**
- Create: `restaurant-order/miniprogram/pages/admin/menu/` (4 files)
- Create: `restaurant-order/miniprogram/pages/admin/orders/` (4 files)

- [ ] **Step 1: 创建每日菜单管理页**

```json
// miniprogram/pages/admin/menu/menu.json
{
  "navigationBarTitleText": "每日菜单"
}
```

```html
<!-- miniprogram/pages/admin/menu/menu.wxml -->
<view class="page-admin-menu">
  <view class="top-bar">
    <picker mode="date" value="{{selectedDate}}" bindchange="onDateChange">
      <view class="date-picker">{{selectedDate}}</view>
    </picker>
    <view class="copy-btn" bindtap="copyYesterday">复制昨天</view>
  </view>

  <view class="section-title">已选菜品</view>
  <view class="menu-list">
    <view class="menu-row" wx:for="{{menuItems}}" wx:key="_id">
      <text class="menu-name">{{item.dish_name}} ({{item.dish_type === 'meat' ? '荤' : '素'}})</text>
      <view class="stock-control">
        <text>库存</text>
        <input class="stock-input" type="number" value="{{item.stock}}" bindinput="onStockInput" data-index="{{index}}" />
      </view>
      <view class="menu-del" bindtap="removeFromMenu" data-index="{{index}}">移除</view>
    </view>
  </view>

  <view class="section-title">可添加菜品</view>
  <view class="available-list">
    <view class="avail-item" wx:for="{{availableDishes}}" wx:key="_id" bindtap="addToMenu" data-dish="{{item}}">
      <text>{{item.name}} ({{item.type === 'meat' ? '荤' : '素'}})</text>
      <text class="add-icon">+</text>
    </view>
  </view>

  <view class="save-btn" bindtap="saveMenu">保存菜单</view>
</view>
```

```javascript
// miniprogram/pages/admin/menu/menu.js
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
      // 关联菜品名称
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
```

```css
/* miniprogram/pages/admin/menu/menu.wxss */
.page-admin-menu { padding: 20rpx; }
.top-bar { display: flex; gap: 16rpx; margin-bottom: 24rpx; }
.date-picker {
  flex: 1; background: #fff; border-radius: 8rpx; padding: 16rpx; font-size: 28rpx;
}
.copy-btn {
  background: #3498db; color: #fff; border-radius: 8rpx; padding: 16rpx 24rpx; font-size: 28rpx;
}
.section-title { font-size: 28rpx; color: #999; margin: 16rpx 0; }
.menu-row {
  display: flex; align-items: center; padding: 16rpx;
  background: #fff; border-radius: 8rpx; margin-bottom: 8rpx; gap: 16rpx;
}
.menu-name { flex: 1; font-size: 28rpx; }
.stock-control { display: flex; align-items: center; gap: 8rpx; font-size: 24rpx; }
.stock-input { width: 80rpx; background: #f5f5f5; border-radius: 6rpx; padding: 8rpx; text-align: center; font-size: 26rpx; }
.menu-del { color: #e74c3c; font-size: 24rpx; }
.avail-item {
  display: flex; justify-content: space-between; padding: 16rpx;
  background: #fff; border-radius: 8rpx; margin-bottom: 8rpx; font-size: 28rpx;
}
.add-icon { color: #FF6B35; font-size: 36rpx; }
.save-btn {
  background: #FF6B35; color: #fff; text-align: center;
  padding: 24rpx; border-radius: 12rpx; margin-top: 32rpx; font-size: 32rpx;
}
```

- [ ] **Step 2: 创建订单管理页**

```json
// miniprogram/pages/admin/orders/orders.json
{
  "navigationBarTitleText": "订单管理"
}
```

```html
<!-- miniprogram/pages/admin/orders/orders.wxml -->
<view class="page-admin-orders">
  <view class="filter-bar">
    <picker mode="date" value="{{selectedDate}}" bindchange="onDateChange">
      <view class="date-picker">{{selectedDate}}</view>
    </picker>
    <picker bindchange="onAddrChange" range="{{addressNames}}" value="{{addrIndex}}">
      <view class="addr-picker">{{addressNames[addrIndex] || '全部地址'}}</view>
    </picker>
  </view>

  <!-- 汇总 -->
  <view class="stats-bar" wx:if="{{stats}}">
    <text>总单数：{{stats.totalOrders}}</text>
    <text>总金额：¥{{stats.totalAmount}}</text>
  </view>

  <!-- 按地址分组展示 -->
  <view class="group" wx:for="{{groupedOrders}}" wx:key="addressName">
    <view class="group-title">{{item.addressName}}</view>
    <view class="order-row" wx:for="{{item.orders}}" wx:for-item="order" wx:key="_id">
      <view class="order-info">
        <text class="order-user">{{order._openid}}</text>
        <text class="order-dishes">
          <text wx:for="{{order.items}}" wx:for-item="dish" wx:key="dish_id">{{dish.dish_name}} </text>
          x{{order.portions}}
        </text>
      </view>
      <view class="order-right">
        <text class="order-amount">¥{{order.total}}</text>
        <view
          class="deliver-btn {{order.status === 'delivered' ? 'done' : ''}}"
          bindtap="markDelivered"
          data-id="{{order._id}}"
          wx:if="{{order.status !== 'delivered'}}"
        >送达</view>
        <text class="delivered-text" wx:else>已送达</text>
      </view>
    </view>
  </view>

  <!-- 菜品销量统计 -->
  <view class="dish-stats" wx:if="{{stats}}">
    <view class="section-title">菜品销量</view>
    <view class="dish-stat-row" wx:for="{{dishStatsList}}" wx:key="name">
      <text>{{item.name}}</text>
      <text>{{item.count}}份</text>
    </view>
  </view>
</view>
```

```javascript
// miniprogram/pages/admin/orders/orders.js
const api = require('../../../utils/api')

Page({
  data: {
    selectedDate: '',
    addresses: [],
    addressNames: ['全部地址'],
    addrIndex: 0,
    orders: [],
    groupedOrders: [],
    stats: null,
    dishStatsList: []
  },
  onLoad() {
    const today = this._formatDate(new Date())
    this.setData({ selectedDate: today })
    this._loadAddresses()
    this._loadOrders(today)
  },
  async _loadAddresses() {
    const res = await api.adminCall('listAddresses', {})
    if (res.code === 0) {
      const addresses = res.data
      const addressNames = ['全部地址', ...addresses.map(a => a.name)]
      this.setData({ addresses, addressNames })
    }
  },
  async _loadOrders(date, addressId) {
    const params = { date, isAdmin: true }
    if (addressId) params.address_id = addressId

    const res = await api.getOrders(params)
    if (res.code === 0) {
      this.setData({ orders: res.data })
      this._groupByAddress(res.data)
      this._loadStats(date)
    }
  },
  _groupByAddress(orders) {
    const map = {}
    orders.forEach(o => {
      const addr = this.data.addresses.find(a => a._id === o.address_id)
      const name = addr ? addr.name : '未知地址'
      if (!map[name]) map[name] = []
      map[name].push(o)
    })
    const grouped = Object.keys(map).map(addressName => ({
      addressName,
      orders: map[addressName]
    }))
    this.setData({ groupedOrders: grouped })
  },
  async _loadStats(date) {
    const res = await api.adminCall('getStats', { date })
    if (res.code === 0) {
      const stats = res.data
      const dishStatsList = Object.keys(stats.dishCount).map(name => ({
        name,
        count: stats.dishCount[name]
      }))
      this.setData({ stats, dishStatsList })
    }
  },
  onDateChange(e) {
    this.setData({ selectedDate: e.detail.value, addrIndex: 0 })
    this._loadOrders(e.detail.value)
  },
  onAddrChange(e) {
    const idx = e.detail.value
    this.setData({ addrIndex: idx })
    const addrId = idx === 0 ? null : this.data.addresses[idx - 1]._id
    this._loadOrders(this.data.selectedDate, addrId)
  },
  async markDelivered(e) {
    const id = e.currentTarget.dataset.id
    await api.adminCall('markDelivered', { orderId: id })
    this._loadOrders(this.data.selectedDate)
  },
  _formatDate(d) {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }
})
```

```css
/* miniprogram/pages/admin/orders/orders.wxss */
.page-admin-orders { padding: 20rpx; }
.filter-bar { display: flex; gap: 12rpx; margin-bottom: 20rpx; }
.date-picker, .addr-picker {
  flex: 1; background: #fff; border-radius: 8rpx; padding: 16rpx; font-size: 28rpx;
}
.stats-bar {
  display: flex; justify-content: space-around;
  background: #FF6B35; color: #fff; border-radius: 12rpx;
  padding: 20rpx; margin-bottom: 20rpx; font-size: 28rpx;
}
.group { margin-bottom: 24rpx; }
.group-title {
  font-size: 28rpx; font-weight: bold; color: #666;
  padding: 8rpx 0; margin-bottom: 8rpx;
}
.order-row {
  display: flex; justify-content: space-between; align-items: center;
  background: #fff; border-radius: 8rpx; padding: 16rpx; margin-bottom: 8rpx;
}
.order-info { flex: 1; }
.order-user { font-size: 26rpx; color: #999; display: block; }
.order-dishes { font-size: 28rpx; display: block; margin-top: 4rpx; }
.order-right { display: flex; align-items: center; gap: 12rpx; }
.order-amount { font-size: 28rpx; color: #FF6B35; font-weight: bold; }
.deliver-btn {
  background: #27ae60; color: #fff; border-radius: 6rpx;
  padding: 8rpx 16rpx; font-size: 24rpx;
}
.deliver-btn.done { background: #ccc; }
.delivered-text { font-size: 24rpx; color: #27ae60; }
.dish-stats { margin-top: 32rpx; }
.section-title { font-size: 28rpx; color: #999; margin-bottom: 12rpx; }
.dish-stat-row {
  display: flex; justify-content: space-between; padding: 12rpx 16rpx;
  background: #fff; border-radius: 8rpx; margin-bottom: 8rpx; font-size: 28rpx;
}
```

- [ ] **Step 3: 在微信开发者工具中测试管理端**

- 菜品管理：添加几个荤菜和素菜，确认列表展示、上下架、删除
- 每日菜单：选择日期，添加菜品到菜单，设置库存，保存
- 复制昨天菜单功能
- 订单管理：确认按地址分组展示、标记已送达、菜品销量统计

- [ ] **Step 4: Commit**

```bash
git add restaurant-order/miniprogram/pages/admin/menu/ restaurant-order/miniprogram/pages/admin/orders/
git commit -m "feat: add admin daily menu and order management pages"
```

---

## Task 9: 集成测试与收尾

- [ ] **Step 1: 完整流程测试**

在微信开发者工具中走完整流程：
1. 管理员添加菜品（2荤2素）
2. 管理员设置今日菜单，每个菜库存50
3. 管理员添加2个配送地址
4. 切换到普通用户视角
5. 进入首页，选择地址，选1素1荤，确认价格14
6. 选1素2荤，确认价格16
7. 增加份数到2，确认价格翻倍
8. 去下单，确认页信息正确
9. 确认下单，跳转到订单页
10. 在订单页查看订单详情
11. 取消订单
12. 重新下单，确认库存扣减正确

- [ ] **Step 2: 检查所有页面跳转和 tabBar 切换**

- 确认 tabBar 三个页面（点餐/订单/我的）切换正常
- 确认管理端从"我的"页面进入，管理页面间跳转正常
- 确认确认页返回时数据不丢失

- [ ] **Step 3: 最终 Commit**

```bash
git add .
git commit -m "feat: complete restaurant ordering mini program v1"
```

---

## 后续迭代（不在本计划内）

1. 接入微信支付
2. 菜品图片上传
3. 订阅消息通知
4. 数据统计报表
