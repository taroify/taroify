import type { InputProps } from "@tarojs/components/types/Input"
import { createContext } from "react"
import type { StepperActionType } from "./stepper.shared"
import type { StepperValue } from "./stepper-value"

export type StepperInputEvents = Pick<InputProps, "onFocus" | "onInput" | "onBlur">

interface StepperContextValue extends StepperInputEvents {
  value: StepperValue
  min: number
  max: number
  integer: boolean
  decimals: number
  size?: number | string
  disabled?: boolean
  longPress?: boolean
  placeholder?: string
  ariaLabel?: string
  onSubmit?(text: string): void
  onStep?(action: StepperActionType, draft?: string): boolean
}

export default createContext<StepperContextValue>({
  value: 0,
  min: 0,
  max: 0,
  integer: true,
  decimals: 0,
})
