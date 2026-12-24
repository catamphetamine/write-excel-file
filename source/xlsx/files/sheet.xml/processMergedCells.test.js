import { describe, it } from 'mocha'
import { expect } from 'chai'

import processMergedCells from './processMergedCells.js'

describe('processMergedCells()', () => {
  it('should process merged cells across columns (has `span` legacy property)', () => {
    const sheetData = [
      [
        { value: '1', span: 3 },
        undefined,
        null
      ]
    ]

    expect(processMergedCells(sheetData, [])).to.deep.equal({
      sheetData,
      mergedCells: [
        [
          [0, 0],
          [0, 2]
        ]
      ]
    })
  })
  it('should process merged cells across columns (has `columnSpan`)', () => {
    const sheetData = [
      [
        { value: '1', columnSpan: 3 },
        undefined,
        null
      ]
    ]

    expect(processMergedCells(sheetData, [])).to.deep.equal({
      sheetData,
      mergedCells: [
        [
          [0, 0],
          [0, 2]
        ]
      ]
    })
  })

  it('should process merged cells across columns and rows (has `columnSpan` and `rowSpan`)', () => {
    const sheetData = [
      [
        { value: '1.1' },
        { value: '1.2' },
        { value: '1.3' }
      ],
      [
        { value: '2.1', columnSpan: 3, rowSpan: 2 },
        null,
        null
      ],
      [
        null,
        null,
        null
      ]
    ]

    expect(processMergedCells(sheetData, [])).to.deep.equal({
      sheetData,
      mergedCells: [
        [
          [1, 0],
          [2, 2]
        ]
      ]
    })
  })

  it('should validate overlapping cells when using `span` (legacy property)', () => {
    expect(() => {
      processMergedCells([
        [
          { value: '1', span: 3 },
          { value: '2' },
          { value: '3' }
        ]
      ], [])
    }).to.throw('Cell in row 1 column 2')
  })

  it('should validate overlapping cells when using `columnSpan`', () => {
    expect(() => {
      processMergedCells([
        [
          { value: '1', columnSpan: 3 },
          { value: '2' },
          { value: '3' }
        ]
      ], [])
    }).to.throw('Cell in row 1 column 2')
  })

  it('should validate overlapping cells when using `rowSpan`', () => {
    expect(() => {
      processMergedCells([
        [
          { value: '1.1', rowSpan: 2 },
          { value: '1.2' }
        ],
        [
          { value: '2.1' },
          { value: '2.2' }
        ]
      ], [])
    }).to.throw('Cell in row 2 column 1')
  })

  it('should validate overlapping cells when using `columnSpan` and `rowSpan`', () => {
    expect(() => {
      processMergedCells([
        [
          { value: '1.1' },
          { value: '1.2' },
          { value: '1.3' }
        ],
        [
          { value: '2.1', columnSpan: 3, rowSpan: 2 },
          { value: '2.2' },
          { value: '2.3' }
        ],
        [
          { value: '3.1' },
          { value: '3.2' },
          { value: '3.3' }
        ]
      ], [])
    }).to.throw('Cell in row 2 column 2')

    expect(() => {
      processMergedCells([
        [
          { value: '1.1' },
          { value: '1.2' },
          { value: '1.3' }
        ],
        [
          { value: '2.1', columnSpan: 3, rowSpan: 2 },
          null,
          null
        ],
        [
          { value: '3.1' },
          { value: '3.2' },
          { value: '3.3' }
        ]
      ], [])
    }).to.throw('Cell in row 3 column 1')
  })

  it('should support `rowSpan` that goes past the last row of the data', () => {
    const sheetData = [
      [
        { value: '1.1' },
        { value: '1.2', rowSpan: 3 }
      ]
    ]

    expect(processMergedCells(sheetData, [])).to.deep.equal({
      sheetData,
      mergedCells: [
        [
          [0, 1],
          [2, 1]
        ]
      ]
    })
  })

  it('should add the missing rows when a styled cell has `rowSpan` that goes past the last row of the data', () => {
    const sheetData = [
      [
        { value: '1.1', rowSpan: 2, textColor: '#cc0000' }
      ]
    ]

    expect(processMergedCells(sheetData, [])).to.deep.equal({
      sheetData: [
        [
          { value: '1.1', rowSpan: 2, textColor: '#cc0000' }
        ],
        [
          { textColor: '#cc0000' }
        ]
      ],
      mergedCells: [
        [
          [0, 0],
          [1, 0]
        ]
      ]
    })

    // Doesn't modify the original data.
    expect(sheetData.length).to.equal(1)
  })

  it('should copy styles to hidden cells in case of groups of merged cells', () => {
    const sheetData = [
      [
        { value: '1', columnSpan: 3, textColor: '#cc0000' },
        // This cell is hidden (obscured by the `columnSpan`).
        undefined,
        // This cell is hidden (obscured by the `columnSpan`).
        null
      ]
    ]

    expect(processMergedCells(sheetData, [])).to.deep.equal({
      sheetData: [
        [
          { value: '1', columnSpan: 3, textColor: '#cc0000' },
          { textColor: '#cc0000' },
          { textColor: '#cc0000' }
        ]
      ],
      mergedCells: [
        [
          [0, 0],
          [0, 2]
        ]
      ]
    })
  })
})