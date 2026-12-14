export const session = { input: 2_000_000, output: 40_000 }

export function estimate(inputRate: number, outputRate: number, input: number, output: number) {
  return (inputRate * input + outputRate * output) / 1_000_000
}

export function amount(value: number, locale: string) {
  return value.toLocaleString(locale, { maximumSignificantDigits: 10 })
}
