import { useUncontrolled } from "@taroify/hooks"
import { type ITouchEvent, View } from "@tarojs/components"
import type { ViewProps } from "@tarojs/components/types/View"
import classNames from "classnames"
import * as React from "react"
import Loading from "../loading"
import { prefixClassname } from "../styles"
import { inBrowser } from "../utils/base"
import { addUnitPx } from "../utils/format/unit"

export type SwitchValue = boolean | string | number

// Infer the two values from activeValue and inactiveValue, including their boolean defaults.
type MappedValue<T> = [T][T extends unknown ? 0 : never]

export interface SwitchRenderProps {
  checked: boolean
}

interface SwitchBaseProps<Value extends SwitchValue> extends ViewProps {
  style?: React.CSSProperties
  defaultChecked?: MappedValue<Value>
  checked?: MappedValue<Value>
  loading?: boolean
  disabled?: boolean
  size?: number | string
  activeColor?: string
  inactiveColor?: string
  "aria-label"?: string
  "aria-labelledby"?: string
  renderNode?(state: SwitchRenderProps): React.ReactNode
  renderBackground?(state: SwitchRenderProps): React.ReactNode
  onChange?(value: MappedValue<Value>): void
  onKeyDown?(event: React.KeyboardEvent<HTMLElement>): void
}

// A mapping may be omitted only when its boolean fallback belongs to the declared value type.
type SwitchMapping<Key extends string, Value, Fallback> = Partial<Record<Key, Value>> &
  (Fallback extends Value ? unknown : Record<Key, Value>)

export type SwitchProps<
  Active extends SwitchValue = true,
  Inactive extends SwitchValue = false,
> = SwitchBaseProps<Active | Inactive> &
  SwitchMapping<"activeValue", Active, true> &
  SwitchMapping<"inactiveValue", Inactive, false>

function Switch<Active extends SwitchValue = true, Inactive extends SwitchValue = false>(
  props: SwitchProps<Active, Inactive>,
) {
  const {
    className,
    style,
    defaultChecked,
    checked: checkedProp,
    activeValue = true,
    inactiveValue = false,
    loading = false,
    disabled = false,
    size,
    activeColor,
    inactiveColor,
    renderNode,
    renderBackground,
    onChange,
    onClick,
    onKeyDown,
    ariaLabel,
    "aria-label": label = ariaLabel,
    "aria-labelledby": labelledBy,
    ...restProps
  } = props

  const { value, setValue } = useUncontrolled<SwitchValue>({
    value: checkedProp,
    defaultValue: defaultChecked,
    onChange,
  })
  const checked = value === activeValue
  const color = checked ? activeColor : inactiveColor

  function toggle() {
    if (!disabled && !loading) {
      setValue(checked ? inactiveValue : activeValue)
    }
  }

  function handleClick(event: ITouchEvent) {
    onClick?.(event)
    toggle()
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLElement>) {
    onKeyDown?.(event)
    if (event.key === " " && !event.defaultPrevented) {
      event.preventDefault()
      if (!event.repeat) {
        toggle()
      }
    }
  }

  const isH5 = process.env.TARO_ENV ? process.env.TARO_ENV === "h5" : inBrowser
  const accessibility = isH5
    ? {
        role: "switch",
        tabIndex: disabled ? -1 : 0,
        "aria-checked": checked,
        "aria-disabled": disabled || undefined,
        "aria-busy": loading || undefined,
        "aria-label": label ?? "开关",
        "aria-labelledby": labelledBy,
        onKeyDown: handleKeyDown,
      }
    : { ariaLabel: label }

  return (
    <View
      {...restProps}
      {...accessibility}
      className={classNames(
        prefixClassname("switch"),
        {
          [prefixClassname("switch--checked")]: checked,
          [prefixClassname("switch--loading")]: loading,
          [prefixClassname("switch--disabled")]: disabled,
        },
        className,
      )}
      style={{
        fontSize: addUnitPx(size),
        backgroundColor: color,
        ...style,
      }}
      onClick={handleClick}
    >
      {renderBackground && (
        <View className={prefixClassname("switch__background")}>
          {renderBackground({ checked })}
        </View>
      )}
      <View className={prefixClassname("switch__node")}>
        {loading ? (
          <Loading className={prefixClassname("switch__loading")} style={{ color }} />
        ) : (
          renderNode?.({ checked })
        )}
      </View>
    </View>
  )
}

export default Switch
