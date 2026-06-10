function calcUnitPrice(meatCount) {
  if (meatCount === 1) return 14
  if (meatCount === 2) return 16
  return 0
}

function calcTotal(meatCount, portions) {
  return calcUnitPrice(meatCount) * portions
}

module.exports = { calcUnitPrice, calcTotal }
