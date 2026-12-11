export interface AutoFilterParameters {
	autoFilter?: boolean | AutoFilterOptionsWithRowAndColumnRange;
}

interface AutoFilterOptionsWithRowAndColumnRange {
	from: {
		row: number,
		column: number
	};
	to: {
		row: number,
		column: number
	};
}