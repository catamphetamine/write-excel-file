import type { CellStylePropertiesUniversal } from '../CellStyleProperties.d.js'

interface ConditionalFormattingConditionWithFormula {
	formula: string;
}

type ConditionalFormattingStringOperator =
	'=' |
	'!='

type ConditionalFormattingNumericOperatorOnOneValue =
	'<' |
	'<=' |
	'>' |
	'>=' |
	'=' |
	'!='

type ConditionalFormattingNumericOperatorOnTwoValues =
	'...'

interface ConditionalFormattingConditionWithOperatorAndOneStringValue {
	operator: ConditionalFormattingStringOperator;
	value: string;
}

interface ConditionalFormattingConditionWithOperatorAndOneNumericValue {
	operator: ConditionalFormattingNumericOperatorOnOneValue;
	value: number;
}

interface ConditionalFormattingConditionWithOperatorAndTwoNumericValues {
	operator: ConditionalFormattingNumericOperatorOnTwoValues;
	value: number;
	value2: number;
}

export type ConditionalFormattingCondition =
	ConditionalFormattingConditionWithFormula |
	ConditionalFormattingConditionWithOperatorAndOneStringValue |
	ConditionalFormattingConditionWithOperatorAndOneNumericValue |
	ConditionalFormattingConditionWithOperatorAndTwoNumericValues

// It seems that the "conditional formatting" feature in the XLSX specification
// doesn't support setting custom `fontFamily` or `fontSize` for some weird reason.
// https://github.com/catamphetamine/write-excel-file/pull/10#issuecomment-3960778016
interface ConditionalFormattingStyle extends Exclude<CellStylePropertiesUniversal, 'fontFamily' | 'fontSize'> {}

interface ConditionalFormattingCellRange {
	cellRange: {
		from: {
			row: number,
			column: number
		},
		to: {
			row: number,
			column: number
		}
	};
}

export interface ConditionalFormattingWithStyle extends ConditionalFormattingCellRange {
	condition: ConditionalFormattingCondition;

	style: ConditionalFormattingStyle;
}

export interface ConditionalFormattingDataBarParameters {
	// The color of the bar. Example: "#bfbfbf".
	color: string;

	// Pass `false` to draw the bar without printing the cell's value on top of it.
	showValue?: boolean;
}

// A "data bar" rule draws a bar inside each cell of the range rather than restyling the cell,
// so it has neither a `condition` nor a `style`.
export interface ConditionalFormattingWithDataBar extends ConditionalFormattingCellRange {
	dataBar: ConditionalFormattingDataBarParameters;
}

export type ConditionalFormatting =
	ConditionalFormattingWithStyle |
	ConditionalFormattingWithDataBar

export interface ConditionalFormattingParameters {
	conditionalFormatting?: ConditionalFormatting[];
}