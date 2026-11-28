import { type CommonEvent, type ITouchEvent, View } from "@tarojs/components"
import type { ViewProps } from "@tarojs/components/types/View"
import classNames from "classnames"
import * as React from "react"
import { type KeyboardEvent, useEffect, useRef } from "react"
import { prefixClassname } from "../styles"
import { preventDefault } from "../utils/dom/event"
import { getSizeStyle } from "../utils/format/unit"
import { useToRef } from "../utils/state"
import StepperContext from "./stepper.context"
import type { StepperActionType } from "./stepper.shared"

const LONG_PRESS_INTERVAL = 200
const LONG_PRESS_START_TIME = 600

export interface StepperButtonProps extends ViewProps {
  type?: StepperActionType
  disabled?: boolean
  onClick?(event: ITouchEvent): void
}

function StepperButton({
  className,
  style,
  type = "decrease",
  disabled: disabledProp,
  onClick,
  onTouchStart,
  onTouchEnd,
  onTouchCancel,
  ariaLabel = type === "increase" ? "增加" : "减少",
  ...restProps
}: StepperButtonProps) {
  const {
    value,
    min,
    max,
    size,
    disabled: disabledCtx,
    longPress,
    onStep,
  } = React.useContext(StepperContext)
  const disabled =
    disabledProp || disabledCtx || (type === "decrease" ? +value <= min : +value >= max)
  const step = useToRef(() => onStep?.(type))
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const repeated = useRef(false)
  // biome-ignore lint/correctness/useExhaustiveDependencies: changing direction or turning off long press cancels the gesture.
  useEffect(() => () => clearTimeout(timer.current), [longPress, type])

  function repeat() {
    repeated.current = true
    if (step.current()) timer.current = setTimeout(repeat, LONG_PRESS_INTERVAL)
  }

  function stop(event: CommonEvent) {
    clearTimeout(timer.current)
    if (repeated.current) preventDefault(event)
  }

  const keyboard = {
    tabIndex: disabled ? -1 : 0,
    onKeyDown(event: KeyboardEvent<HTMLElement>) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault()
        step.current()
      }
    },
  }

  return (
    <View
      className={classNames(
        prefixClassname(`stepper__${type}`),
        {
          [prefixClassname(`stepper__${type}--disabled`)]: disabled,
        },
        className,
      )}
      style={style ?? getSizeStyle(size)}
      role="button"
      ariaRole="button"
      ariaLabel={ariaLabel}
      aria-label={ariaLabel}
      aria-disabled={Boolean(disabled)}
      {...keyboard}
      onClick={(event) => {
        preventDefault(event)
        onClick?.(event)
        if (!repeated.current) step.current()
        repeated.current = false
      }}
      onTouchStart={(event) => {
        onTouchStart?.(event)
        clearTimeout(timer.current)
        repeated.current = false
        if (longPress && !disabled) timer.current = setTimeout(repeat, LONG_PRESS_START_TIME)
      }}
      onTouchEnd={(event) => {
        onTouchEnd?.(event)
        stop(event)
      }}
      onTouchCancel={(event) => {
        onTouchCancel?.(event)
        stop(event)
      }}
      {...restProps}
    />
  )
}

export default StepperButton
