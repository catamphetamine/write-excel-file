// "Excel serial date" is just
// the count of days since `01/01/1900`
// (seems that it may be even fractional).
//
// The count of days elapsed
// since `01/01/1900` (Excel epoch)
// till `01/01/1970` (Unix epoch).
// Accounts for leap years
// (19 of them, yielding 19 extra days).
const daysBeforeUnixEpoch = 70 * 365 + 19

// An hour, approximately, because a minute
// may be longer than 60 seconds, see "leap seconds".
const hour = 60 * 60 * 1000

const day = 24 * hour

// Excel treats 1900 as a leap year (a bug kept for Lotus 1-2-3 compatibility),
// so serial number `60` is the non-existent `02/29/1900`.
// `daysBeforeUnixEpoch` counts that day, so dates before `03/01/1900`
// (serial number `61`) would come out one day late without a correction.
const firstSerialNumberAfterNonExistentLeapDay = 61

/**
 * Converts a `Date` into an XLSX "serial" number.
 * @param {Date} date
 * @returns {number}
 */
export default function convertDateToSerialNumber(date) {
  const serialNumber = date.getTime() / day + daysBeforeUnixEpoch
  if (serialNumber < firstSerialNumberAfterNonExistentLeapDay) {
    return serialNumber - 1
  }
  return serialNumber
}