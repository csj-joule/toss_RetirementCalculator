const numberFormatter = new Intl.NumberFormat("ko-KR");

export function formatWon(value: number): string {
  return `${numberFormatter.format(Math.round(value))}원`;
}

export function formatNumber(value: number): string {
  return numberFormatter.format(Math.round(value));
}

/** "1,234,000" 같은 콤마 문자열을 숫자로 되돌립니다. TextField의 format.reset으로 사용합니다. */
export function parseFormattedNumber(value: string | number): number {
  if (typeof value === "number") return value;
  const digitsOnly = value.replace(/[^0-9]/g, "");
  return digitsOnly === "" ? 0 : Number(digitsOnly);
}

export function commaize(value: string | number): string {
  const num = parseFormattedNumber(value);
  return num === 0 ? "" : numberFormatter.format(num);
}
