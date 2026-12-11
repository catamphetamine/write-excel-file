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
	from: {
		row: number,
		column: number
	};
	to: {
		row: number,
		column: number
	};
}

interface ConditionalFormattingWithStyle {
	cellRange: ConditionalFormattingCellRange;
	condition: ConditionalFormattingCondition;
	style: ConditionalFormattingStyle;
}

interface ConditionalFormattingDataBar {
	// The color of the bar. Example: "#cc0000".
	color: string;

	// Pass `false` to draw the bar without printing the cell's value on top of it.
	showValue?: boolean;
}

interface ConditionalFormattingWithDataBar {
	cellRange: ConditionalFormattingCellRange;
	dataBar: ConditionalFormattingDataBar;
}

export type ConditionalFormatting =
	| ConditionalFormattingWithStyle
	| ConditionalFormattingWithDataBar

export interface ConditionalFormattingParameters {
	conditionalFormatting?: ConditionalFormatting[];
}