import path from 'node:path'
import fs from 'node:fs'

import TEST_CASES, { data, columns } from './testCases.js'

import meta from '../source/xlsx/features/meta.js'
import printedPageHeaderFooter from '../source/xlsx/features/printedPageHeaderFooter.js'

const IMAGES_DIRECTORY = path.resolve('./test/images')

export default {
	...TEST_CASES,

	'meta-feature': {
		args: () => {
			return [
				data,
				{
					columns
				},
				{
					features: [meta({
						title: 'Annual Report',
						subject: 'Numbers & Graphs',
						creator: 'John Smith',
						description: 'Includes the yearly numbers',
						identifier: 'ABC:123-45',
						language: 'en-US',
						category: 'Accounting',
						contentStatus: 'Draft',
						keywords: 'report, accounting, annual',
						version: '1.2',
						revision: 3,
						created: new Date(),
						// Set some of the properties to `null` or `undefined` to check that they're ignored in that case.
						modified: null,
						lastModifiedBy: undefined,
						// Exclude some of the properties to check that they're ignored in that case.
						// lastPrinted: new Date()
					})]
				}
			]
		}
	},

	'printed-page-header-footer-feature': {
		args: () => {
			return [
				data,
				{
					columns,
          printedPageHeader: { left: 'DOC-001', center: 'Budget && Stuff', right: '&D' },
          printedPageFooter: { center: 'Page &P of &N' }
				},
				{
					features: [printedPageHeaderFooter]
				}
			]
		}
	},

  'node-images-on-multiple-sheets': {
    args: () => [
      [
        {
          data,
          sheet: 'Sheet One',
          columns,
          images: [
            {
              // // File path (deprecated).
              // content: path.join(IMAGES_DIRECTORY, '1.png'),
              // Buffer.
              content: fs.readFileSync(path.join(IMAGES_DIRECTORY, '1.png')),
              contentType: 'image/png',
              width: 48,
              height: 48,
              dpi: 72,
              anchor: {
                row: 1,
                column: 1
              }
            },
            {
              // Buffer.
              content: fs.readFileSync(path.join(IMAGES_DIRECTORY, '2.jpg')),
              contentType: 'image/jpeg',
              width: 48,
              height: 48,
              // Incorrect `dpi`. The image has a DPI of `72`.
              dpi: 96,
              anchor: {
                row: 2,
                column: 5
              }
            }
          ]
        },
        {
          data,
          sheet: 'Sheet Two',
          columns,
          images: [
            {
              // Readable stream.
              content: fs.createReadStream(path.join(IMAGES_DIRECTORY, '3.jpg')),
              contentType: 'image/jpeg',
              width: 48,
              height: 48,
              // The image has a DPI of `72`.
              dpi: 72,
              anchor: {
                row: 1,
                column: 1
              },
              // Has non-zero offset.
              offsetX: 20,
              offsetY: 20
            }
          ]
        }
      ]
    ]
  }
}