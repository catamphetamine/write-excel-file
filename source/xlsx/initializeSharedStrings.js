export default function initializeSharedStrings() {
	const sharedStrings = []

	// Here it uses `Object.create(null)` instead of just `{}` to work around
	// a bug when a shared string value could be same as a name of a javascript object prototype property,
	// resulting in such shared strings being inserted incorrectly in the output `.xlsx` file.
	//
	// For example, if a shared string value is "toString" and the container object
	// is created via just `{}` then retrieving "toString" key from it would retrieve
	// a `toString()` function body rather than a "toString" string value.
	//
	// https://gitlab.com/catamphetamine/write-excel-file/-/work_items/118
	//
	const sharedStringIdByString = Object.create(null)

	return {
		getSharedStrings() {
			return sharedStrings
		},

		findOrCreateSharedString(string) {
			let id = sharedStringIdByString[string]
			if (id === undefined) {
				id = sharedStrings.length
				sharedStringIdByString[string] = id
				sharedStrings.push(string)
			}
			return id
		}
	}
}