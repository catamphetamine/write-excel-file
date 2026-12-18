import { describe, it } from 'mocha'
import { expect } from 'chai'

import {
	meta,
	printedPageHeaderFooter
} from '../../features/index.js'

import CommonJs from '../../features/index.cjs'

describe('/features', () => {
	it('should export ESM', () => {
		expect(meta).to.be.a('function')
		expect(printedPageHeaderFooter).to.be.an('object')
	})

	it(`should export CommonJS`, () => {
		expect(CommonJs.meta).to.be.a('function')
		expect(CommonJs.printedPageHeaderFooter).to.be.an('object')
	})
})