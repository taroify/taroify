import { useUncontrolled } from "@taroify/hooks"
import { View } from "@tarojs/components"
import type { ViewProps } from "@tarojs/components/types/View"
import classNames from "classnames"
import * as React from "react"
import {
  Children,
  cloneElement,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useRef,
} from "react"
import { prefixClassname } from "../styles"
import { getLogger } from "../utils/logger"
import StepperButton, { type StepperButtonProps } from "./stepper-button"
import StepperInput from "./stepper-input"
import { addStep, formatValue, type StepperValue } from "./stepper-value"
import StepperContext, { type StepperInputEvents } from "./stepper.context"
import type { StepperActionType, StepperShape } from "./stepper.shared"

const { deprecated } = getLogger("Stepper")

function getChildren(children?: ReactNode) {
  if (!children) {
    return {
      decrease: <StepperButton type="decrease" />,
      input: <StepperInput />,
      increase: <StepperButton type="increase" />,
    }
  }
  const buttons: Partial<Record<StepperActionType, ReactElement<StepperButtonProps>>> = {}
  const unnamed: ReactElement<StepperButtonProps>[] = []
  let input: ReactElement | undefined
  Children.forEach(children, (child) => {
    if (!isValidElement<StepperButtonProps>(child)) return
    if (child.type === StepperButton) {
      if (child.props.type) buttons[child.props.type] ??= child
      else unnamed.push(child)
    } else if (child.type === StepperInput) {
      input = child
    }
  })
  for (const type of ["decrease", "increase"] as const) {
    const child = !buttons[type] && unnamed.shift()
    if (child) buttons[type] = cloneElement(child, { type })
  }
  return { ...buttons, input }
}

export interface StepperProps extends ViewProps, StepperInputEvents {
  defaultValue?: StepperValue
  value?: StepperValue
  min?: StepperValue
  max?: StepperValue
  step?: StepperValue
  size?: number | string
  disabled?: boolean
  /** @deprecated Use decimalLength instead. */
  precision?: StepperValue
  decimalLength?: StepperValue
  integer?: boolean
  allowEmpty?: boolean
  autoFixed?: boolean
  placeholder?: string
  longPress?: boolean
  shape?: StepperShape
  beforeChange?(value: StepperValue): boolean | Promise<boolean>
  onChange?(value: StepperValue): void
  onOverlimit?(direction: StepperActionType): void
  onPlus?(): void
  onMinus?(): void
}

function Stepper(props: StepperProps) {
  const {
    className,
    defaultValue = 0,
    value: valueProp,
    min: minProp = 1,
    max: maxProp = Number.MAX_VALUE,
    step = 1,
    size,
    disabled,
    precision,
    decimalLength,
    integer: integerProp,
    allowEmpty = true,
    autoFixed = true,
    placeholder,
    longPress = true,
    shape = "rounded",
    children,
    beforeChange,
    onChange,
    onOverlimit,
    onPlus,
    onMinus,
    onInput,
    onFocus,
    onBlur,
    ariaLabel,
    ...restProps
  } = props

  if (shape === "round")
    deprecated('Use the shape="circular" prop instead of the shape="round" prop')

  const { decrease, input, increase } = React.useMemo(() => getChildren(children), [children])
  const length = decimalLength ?? precision
  const decimals =
    length === undefined
      ? Number.POSITIVE_INFINITY
      : Math.min(100, Math.max(0, Math.trunc(Number(length)) || 0))
  const integer = integerProp ?? (length === undefined || decimals === 0)
  const min = Number(minProp)
  const max = Number(maxProp)
  const rules = React.useMemo(
    () => ({ min, max, integer, decimals, allowEmpty, autoFixed }),
    [min, max, integer, decimals, allowEmpty, autoFixed],
  )
  const { value: storedValue, setValue } = useUncontrolled({
    value: valueProp,
    defaultValue: formatValue(defaultValue, rules, true),
    onChange,
  })
  // Both controlled and uncontrolled paths have an initial value.
  const rawValue = storedValue as StepperValue
  const value = formatValue(rawValue, rules)
  const previousRules = useRef(rules)
  useEffect(() => {
    if (rules !== previousRules.current) {
      const previousValue = formatValue(rawValue, previousRules.current)
      previousRules.current = rules
      if (value !== previousValue && value !== rawValue) setValue(value)
    }
  }, [rules, rawValue, value, setValue])

  // A new controlled value, configuration or unmount invalidates an outstanding decision.
  const pending = useRef<symbol>()
  // biome-ignore lint/correctness/useExhaustiveDependencies: discard pending validation when its source or constraints change.
  useEffect(() => {
    return () => {
      pending.current = undefined
    }
  }, [
    rawValue,
    rules,
    disabled,
    step,
    increase?.props.disabled,
    decrease?.props.disabled,
    input?.props.disabled,
  ])

  function requestChange(next: StepperValue, direction?: StepperActionType) {
    if (pending.current || next === value) return
    const commit = () => {
      setValue(next)
      if (direction === "increase") onPlus?.()
      if (direction === "decrease") onMinus?.()
    }
    if (!beforeChange) {
      commit()
      return
    }
    const request = Symbol()
    pending.current = request
    const finish = (allowed: boolean) => {
      if (pending.current !== request) return
      pending.current = undefined
      if (allowed) commit()
    }
    let decision: boolean | Promise<boolean>
    try {
      decision = beforeChange(next)
    } catch {
      finish(false)
      return
    }
    if (typeof decision === "boolean") finish(decision)
    else decision.then(finish, () => finish(false))
  }

  function onStep(direction: StepperActionType, draft?: string) {
    const current = Number(draft === undefined ? value : formatValue(draft, rules))
    const plus = direction === "increase"
    const blocked = plus
      ? increase?.props.disabled || current >= max
      : decrease?.props.disabled || current <= min
    if (disabled || blocked) {
      onOverlimit?.(direction)
      return false
    }
    const next = addStep(current, plus ? +step : -step)
    requestChange(formatValue(next, rules, true), direction)
    return true
  }

  return (
    <StepperContext.Provider
      value={{
        value,
        min,
        max,
        size,
        disabled,
        integer,
        decimals,
        longPress,
        placeholder,
        ariaLabel,
        onStep,
        onSubmit: (text) => requestChange(formatValue(text, rules)),
        onInput,
        onFocus,
        onBlur,
      }}
    >
      <View
        className={classNames(
          prefixClassname("stepper"),
          prefixClassname(`stepper--${shape === "round" ? "circular" : shape}`),
          className,
        )}
        role="group"
        ariaRole="group"
        aria-label={ariaLabel}
        ariaLabel={ariaLabel}
        {...restProps}
      >
        {decrease}
        {input}
        {increase}
      </View>
    </StepperContext.Provider>
  )
}

export default Stepper
