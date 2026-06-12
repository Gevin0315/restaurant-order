const CUTOFF_HOUR = 11
const CUTOFF_MINUTE = 20

function isCutoff() {
  return false
  // const now = new Date()
  // return now.getHours() > CUTOFF_HOUR ||
  //   (now.getHours() === CUTOFF_HOUR && now.getMinutes() >= CUTOFF_MINUTE)
}

function getCutoffText() {
  return `每天 ${CUTOFF_HOUR}:${String(CUTOFF_MINUTE).padStart(2, '0')} 截单`
}

module.exports = { isCutoff, getCutoffText }
