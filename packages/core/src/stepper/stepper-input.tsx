import { Input } from "@tarojs/components"
import type { InputProps } from "@tarojs/components/types/Input"
import * as React from "react"
import { prefixClassname } from "../styles"
import { inBrowser } from "../utils/base"
import { addUnitPx } from "../utils/format/unit"
import { formatInput } from "./stepper-value"
import StepperContext, { type StepperInputEvents } from "./stepper.context"

interface StepperInputProps
  extends StepperInputEvents,
    Pick<InputProps, "disabled" | "cursor" | "placeholder" | "ariaLabel"> {
  width?: number | string
}

function StepperInput(props: StepperInputProps) {
  const ctx = React.useContext(StepperContext)
  const { integer, decimals, value } = ctx
  const disabled = props.disabled || ctx.disabled
  const [draft, setDraft] = React.useState<string>()
  // biome-ignore lint/correctness/useExhaustiveDependencies: discard edits when the committed value or its input constraints change.
  React.useEffect(() => setDraft(undefined), [value, integer, decimals, disabled])
  const label = props.ariaLabel ?? ctx.ariaLabel ?? "数值"

  const text = draft ?? String(value)
  const currentNumber = Number(text)
  const keyboard = {
    onKeyDown(event: Event & { key?: string; detail?: { keyCode: number | string } }) {
      const key = event.detail?.keyCode ?? event.key
      if (disabled) return
      if (key === "ArrowUp" || key === 38 || key === "ArrowDown" || key === 40) {
        event.preventDefault()
        setDraft(undefined)
        ctx.onStep?.(key === "ArrowUp" || key === 38 ? "increase" : "decrease", draft)
      }
    },
  }
  return (
    <Input
      className={prefixClassname("stepper__input")}
      style={{ width: addUnitPx(props.width), height: addUnitPx(ctx.size) }}
      disabled={disabled}
      cursor={props.cursor}
      type={inBrowser ? "text" : integer ? "number" : "digit"}
      nativeProps={{
        inputmode: integer ? "numeric" : "decimal",
        role: "spinbutton",
        "aria-label": label,
        "aria-valuemin": ctx.min,
        "aria-valuemax": ctx.max,
        "aria-valuenow": text && Number.isFinite(currentNumber) ? currentNumber : undefined,
      }}
      ariaLabel={label}
      placeholder={props.placeholder ?? ctx.placeholder}
      value={text}
      {...keyboard}
      onFocus={(event) => {
        if (disabled) return
        props.onFocus?.(event)
        ctx.onFocus?.(event)
      }}
      onInput={(event) => {
        if (disabled) return
        const formatted = formatInput(event.detail.value, integer, decimals)
        setDraft(formatted)
        props.onInput?.(event)
        ctx.onInput?.(event)
        return formatted
      }}
      onBlur={(event) => {
        if (disabled) return
        setDraft(undefined)
        ctx.onSubmit?.(event.detail.value)
        props.onBlur?.(event)
        ctx.onBlur?.(event)
      }}
    />
  )
}

export default StepperInput
