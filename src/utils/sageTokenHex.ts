import sageTokens from "@sage/design-tokens/js/base/es6";

/** Strip 8-digit design-token alpha to #RRGGBB for swatches and contrast math. */
export function sageTokenHex(value: string): string {
  return value.slice(0, 7).toUpperCase();
}

/** Named Sage token hex values for TS-only colour logic (contrast, data swatches). */
export const SAGE_TOKEN_HEX = {
  white: sageTokenHex(sageTokens.colorsUtilityYang100),
  black: sageTokenHex(sageTokens.colorsUtilityYin100),
  nearBlack: sageTokenHex(sageTokens.colorsGray900),
  logoCream: sageTokenHex(sageTokens.colorsUtilityMajor010),
  actionMajor500: sageTokenHex(sageTokens.colorsActionMajor500),
  utilityMajor300: sageTokenHex(sageTokens.colorsUtilityMajor300),
  utilityMajor500: sageTokenHex(sageTokens.colorsUtilityMajor500),
  utilityMajor150: sageTokenHex(sageTokens.colorsUtilityMajor150),
  semanticInfo500: sageTokenHex(sageTokens.colorsSemanticInfo500),
  semanticPositive400: sageTokenHex(sageTokens.colorsSemanticPositive400),
  semanticPositive600: sageTokenHex(sageTokens.colorsSemanticPositive600),
  semanticCaution500: sageTokenHex(sageTokens.colorsSemanticCaution500),
  semanticCaution650: sageTokenHex(sageTokens.colorsSemanticCaution650),
  semanticCaution400: sageTokenHex(sageTokens.colorsSemanticCaution400),
  semanticNegative500: sageTokenHex(sageTokens.colorsSemanticNegative500),
  semanticNegative600: sageTokenHex(sageTokens.colorsSemanticNegative600),
  semanticNegative350: sageTokenHex(sageTokens.colorsSemanticNegative350),
} as const;
