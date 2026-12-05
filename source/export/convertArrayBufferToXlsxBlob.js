// Converts `ArrayBuffer` to a `Blob` of an `.xlsx` file.
export default function convertArrayBufferToXlsxBlob(arrayBuffer) {
	return new Blob([arrayBuffer], {
		type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
	})
}