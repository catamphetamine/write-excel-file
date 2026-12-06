import { describe, it } from 'mocha'
import { expect } from 'chai'

import writeXlsxFileBrowser, { getSheetData as getSheetDataBrowser, mapObjectsToDataRows as mapObjectsToDataRowsBrowser } from '../../browser/index.js'
import writeXlsxFileBrowserCommonJs, { getSheetData as getSheetDataBrowserCommonJs, mapObjectsToDataRows as mapObjectsToDataRowsBrowserCommonJs } from '../../browser/index.cjs'

import writeXlsxFileNode, { getSheetData as getSheetDataNode, mapObjectsToDataRows as mapObjectsToDataRowsNode } from '../../node/index.js'
import writeXlsxFileNodeCommonJs, { getSheetData as getSheetDataNodeCommonJs, mapObjectsToDataRows as mapObjectsToDataRowsNodeCommonJs } from '../../node/index.cjs'

import writeXlsxFileUniversal, { getSheetData as getSheetDataUniversal, mapObjectsToDataRows as mapObjectsToDataRowsUniversal } from '../../universal/index.js'
import writeXlsxFileUniversalCommonJs, { getSheetData as getSheetDataUniversalCommonJs, mapObjectsToDataRows as mapObjectsToDataRowsUniversalCommonJs } from '../../universal/index.cjs'

import writeXlsxFileUniversalSingleThread, { getSheetData as getSheetDataUniversalSingleThread, mapObjectsToDataRows as mapObjectsToDataRowsUniversalSingleThread } from '../../universal-single-thread/index.js'
import writeXlsxFileUniversalSingleThreadCommonJs, { getSheetData as getSheetDataUniversalSingleThreadCommonJs, mapObjectsToDataRows as mapObjectsToDataRowsUniversalSingleThreadCommonJs } from '../../universal-single-thread/index.cjs'

describe('/browser', () => {
	it('should export ESM', () => {
		expect(writeXlsxFileBrowser).to.be.a('function')
		expect(getSheetDataBrowser).to.be.a('function')
		expect(mapObjectsToDataRowsBrowser).to.be.a('function')
	})

	it(`should export CommonJS`, () => {
		expect(writeXlsxFileBrowserCommonJs).to.be.a('function')
		expect(getSheetDataBrowserCommonJs).to.be.a('function')
		expect(mapObjectsToDataRowsBrowserCommonJs).to.be.a('function')
	})
})

describe('/node', () => {
	it('should export ESM', () => {
		expect(writeXlsxFileNode).to.be.a('function')
		expect(getSheetDataNode).to.be.a('function')
		expect(mapObjectsToDataRowsNode).to.be.a('function')
	})

	it(`should export CommonJS`, () => {
		expect(writeXlsxFileNodeCommonJs).to.be.a('function')
		expect(getSheetDataNodeCommonJs).to.be.a('function')
		expect(mapObjectsToDataRowsNodeCommonJs).to.be.a('function')
	})
})

describe('/universal', () => {
	it('should export ESM', () => {
		expect(writeXlsxFileUniversal).to.be.a('function')
		expect(getSheetDataUniversal).to.be.a('function')
		expect(mapObjectsToDataRowsUniversal).to.be.a('function')
	})

	it(`should export CommonJS`, () => {
		expect(writeXlsxFileUniversalCommonJs).to.be.a('function')
		expect(getSheetDataUniversalCommonJs).to.be.a('function')
		expect(mapObjectsToDataRowsUniversalCommonJs).to.be.a('function')
	})
})

describe('/universal-single-thread', () => {
	it('should export ESM', () => {
		expect(writeXlsxFileUniversalSingleThread).to.be.a('function')
		expect(getSheetDataUniversalSingleThread).to.be.a('function')
		expect(mapObjectsToDataRowsUniversalSingleThread).to.be.a('function')
	})

	it(`should export CommonJS`, () => {
		expect(writeXlsxFileUniversalSingleThreadCommonJs).to.be.a('function')
		expect(getSheetDataUniversalSingleThreadCommonJs).to.be.a('function')
		expect(mapObjectsToDataRowsUniversalSingleThreadCommonJs).to.be.a('function')
	})
})