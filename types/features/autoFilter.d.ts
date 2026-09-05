export interface AutoFilter {
	from: {
		row: number,
		column: number
	};
	to: {
		row: number,
		column: number
	};
}

export interface AutoFilterParameters {
	autoFilter?: AutoFilter;
}
