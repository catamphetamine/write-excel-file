// import crypto from 'node:crypto'

export default function createSheetData(fileName) {
	const megabytesCount = parseInt(fileName)
	const rowCount = getRowCountForXlsxFileSizeMegabytesCount(megabytesCount)
	console.log('- Row count:', rowCount)
	const rows = new Array(rowCount + 1)
	rows[0] = [
		'Name',
		'Email',
		'Phone',
		'Age',
		'Date of Birth',
		'Occupation',
		'Notes'
	]
	let i = 1
	while (i < rowCount + 1) {
		rows[i] = createRow()
		i++
	}
	return rows
}

function getRowCountForXlsxFileSizeMegabytesCount(megabytesCount) {
	return megabytesCount * 7500
}

function createRow() {
	return [
		getRandomName(),
		getRandomEmail(),
		getRandomPhone(),
		getRandomAge(),
		getRandomDate(),
		getRandomOccupation(),
		getRandomNotes()
	]
}

function getRandomName() {
	return getRandomString(10) + ' ' + getRandomString(10)
}

function getRandomEmail() {
	return getRandomString(15)
}

function getRandomPhone() {
	return getRandomString(10)
}

function getRandomAge() {
	return getRandomInt(100)
}

function getRandomDate() {
	return new Date(getRandomInt(1500000000000))
}

function getRandomOccupation() {
	return getRandomString(20)
}

function getRandomNotes() {
	return getRandomString(50)
}

// // Cryptographically secure (use for passwords or tokens).
// function getRandomString(length) {
// 	const allowedCharacters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
// 	const characterAmount = allowedCharacters.length
// 	return Array.from(
// 		crypto.getRandomValues(new Uint32Array(Number(length))),
// 		randomValue => allowedCharacters[randomValue % characterAmount]
// 	).join('')
// }

// // Standard alphanumeric Loop (most customizable).
// function getRandomString(length) {
// 	const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
// 	let result = ''
// 	for (let i = 0; i < length; i++) {
// 		result += chars.charAt(Math.floor(Math.random() * chars.length))
// 	}
// 	return result
// }

// `Math.random().toString(36)` trick (quickest).
function getRandomString(length) {
	let result = ''
	while (result.length < length) {
		result += Math.random().toString(36).substring(2)
	}
	return result.substring(0, length)
}

function getRandomInt(max) {
	return Math.floor(Math.random() * max)
}