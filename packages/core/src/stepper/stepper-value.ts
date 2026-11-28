import { formatNumber } from "../utils/format/number"

export type StepperValue = number | string

export interface StepperRules {
  min: number
  max: number
  integer: boolean
  decimals: number
  allowEmpty: boolean
  autoFixed: boolean
}

export function formatInput(text: string, integer: boolean, decimals: number) {
  const value = formatNumber(text, !integer)
  const point = value.indexOf(".")
  return point < 0 || !Number.isFinite(decimals) ? value : value.slice(0, point + 1 + decimals)
}

export function formatValue(value: StepperValue, rules: StepperRules, clamp = rules.autoFixed) {
  if (value === "" && rules.allowEmpty) return ""
  // Parse numbers before filtering input characters so exponent notation retains its magnitude.
  const numeric =
    typeof value === "number" || /^[-+]?(?:\d+\.?\d*|\.\d+)[eE][-+]?\d+$/.test(value)
      ? Number(value)
      : Number(formatNumber(value, !rules.integer))
  let result = Number.isNaN(numeric) ? rules.min : numeric
  if (rules.integer) result = Math.trunc(result)
  if (clamp) result = Math.max(rules.min, Math.min(rules.max, result))
  if (!Number.isFinite(rules.decimals)) return result
  const fixed = result.toFixed(rules.decimals)
  return rules.decimals === 0 ? Number(fixed) : fixed
}

function decimalPlaces(number: number) {
  const [mantissa, exponent = "0"] = String(number).split("e")
  const point = mantissa.indexOf(".")
  return (point < 0 ? 0 : mantissa.length - point - 1) - Number(exponent)
}

export function addStep(value: number, step: number) {
  const places = Math.max(0, decimalPlaces(value), decimalPlaces(step))
  const sum = value + step
  return places <= 100 ? Number(sum.toFixed(places)) : sum
}
