import type { ViewProps } from "@tarojs/components/types/View"
import type { ReactNode } from "react"

export interface CascaderOption extends Omit<ViewProps, "children"> {
  value?: any
  label?: ReactNode
  disabled?: boolean
  children?: CascaderOption[]
}

// Both cascader APIs use an empty array for each missing column.
export function padColumns(columns: (CascaderOption | CascaderOption[])[], depth: number) {
  if (Number.isFinite(depth)) {
    while (columns.length < depth) {
      columns.push([])
    }
  }
}

export function findCascadeOption(
  options: CascaderOption[],
  value: any,
  defaultFirst = false,
): CascaderOption | undefined {
  const option = options.find((option) => option.value === value)
  return option === undefined && defaultFirst ? options[0] : option
}
