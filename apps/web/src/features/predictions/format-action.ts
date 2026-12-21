/**
 * @file apps/web/src/features/predictions/format-action.ts
 * @description Formats option contract symbol + trade direction into explicit BUY/SELL CALL/PUT labels.
 */

export function formatOptionAction(symbol: string, direction: string): string {
  const upperSymbol = symbol.toUpperCase();
  const isBuy = direction.toUpperCase() !== "SHORT";
  const verb = isBuy ? "BUY" : "SELL";

  if (upperSymbol.endsWith(" CE")) {
    return `${verb} CALL (CE)`;
  }
  if (upperSymbol.endsWith(" PE")) {
    return `${verb} PUT (PE)`;
  }
  return verb;
}
