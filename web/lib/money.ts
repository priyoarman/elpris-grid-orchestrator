import { LOCALE } from "./locale";

// Non-breaking space, so the number and its unit never split across lines.
const NBSP = " ";

// signDisplay "negative": no minus sign on amounts that round to zero
// (otherwise -0.001 would show as "-0,00").
const dkkFormat = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "DKK",
  signDisplay: "negative",
});

const kroneFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  signDisplay: "negative",
});

const oreFormat = new Intl.NumberFormat(LOCALE, {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "negative",
});

/** An amount of money, e.g. 1234.5 -> "1.234,50 kr." */
export function formatDkk(amount: number): string {
  return dkkFormat.format(amount);
}

/** A price in kroner per kWh, e.g. 1.25 -> "1,25 kr./kWh" */
export function formatKrPerKwh(dkkPerKwh: number): string {
  return `${kroneFormat.format(dkkPerKwh)}${NBSP}kr./kWh`;
}

/** The same price in øre (1 krone = 100 øre), e.g. 1.25 -> "125,0 øre/kWh" */
export function formatOrePerKwh(dkkPerKwh: number): string {
  return `${oreFormat.format(dkkPerKwh * 100)}${NBSP}øre/kWh`;
}

/** A plain kroner number for chart axes, e.g. 1.5 -> "1,50" */
export function formatKroner(dkk: number): string {
  return kroneFormat.format(dkk);
}

const wholeDkkFormat = new Intl.NumberFormat(LOCALE, {
  style: "currency",
  currency: "DKK",
  maximumFractionDigits: 0,
  signDisplay: "negative",
});

/** Whole kroner, for rough figures, e.g. 503.4 -> "503 kr." */
export function formatWholeDkk(amount: number): string {
  return wholeDkkFormat.format(amount);
}
