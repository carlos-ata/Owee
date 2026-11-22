const MONEY_PATTERN = /^(-)?(\d+)(?:\.(\d{1,2}))?$/;

/** "1500.36" -> 150036 */
export function toCents(value: string): number {
  if (typeof value !== "string") {
    throw new TypeError(
      `Money amount must be a string, received ${typeof value}`,
    );
  }

  const match = MONEY_PATTERN.exec(value.trim());
  if (!match) {
    throw new Error(`Invalid money amount: "${value}"`);
  }

  const [, sign, whole, fraction = ""] = match;
  const cents = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));

  if (!Number.isSafeInteger(cents)) {
    throw new RangeError(`Money amount out of range: "${value}"`);
  }

  return sign && cents !== 0 ? -cents : cents;
}

/** 150036 -> "1500.36" */
export function fromCents(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    throw new RangeError(`Invalid cents value: ${cents}`);
  }

  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  const whole = Math.trunc(abs / 100);
  const fraction = String(abs % 100).padStart(2, "0");

  return `${sign}${whole}.${fraction}`;
}
