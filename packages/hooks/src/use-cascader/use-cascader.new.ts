import { useEffect, useMemo } from "react"
import useToRef from "../use-to-ref"
import { isEqualValue } from "./is-equal-value"
import { type CascaderOption, findCascadeOption, padColumns } from "./use-cascader.shared"

interface UseCascadeSelectOptions {
  data: CascaderOption[]
  value: any[]
  depth: number
}

function doCascadeSelect({
  value: values,
  data: options,
  depth: maxDepth,
}: UseCascadeSelectOptions) {
  const newValues: any[] = []
  const newColumns: CascaderOption[] = [{ children: options }]

  let cursorOptions: CascaderOption[] = options
  let depth = 0

  for (;;) {
    const value = values?.[depth]
    const nextOption = findCascadeOption(cursorOptions, value, true)
    if (nextOption === undefined) {
      break
    }
    const { value: newValue, children: nextOptions } = nextOption
    newValues.push(newValue)
    if (!nextOptions?.length) {
      break
    }
    newColumns.push(nextOption)
    cursorOptions = nextOptions
    depth++
  }

  padColumns(newColumns, maxDepth)
  return [newColumns, newValues] as const
}

function useCascadeSelect(options: UseCascadeSelectOptions) {
  const { value, data, depth } = options
  return useMemo(
    () =>
      doCascadeSelect({
        value,
        data,
        depth,
      }),
    [data, depth, value],
  )
}

export interface UseCascaderNewOptions {
  value?: any[]
  depth?: number
  data?: CascaderOption[]

  onChange?(value: any[]): void
}

export interface CascaderObjectNew {
  columns: CascaderOption[]
}

export default function useCascaderNew({
  value: values = [],
  depth: maxDepth = 0,
  data = [],
  onChange,
}: UseCascaderNewOptions): CascaderObjectNew {
  const onChangeRef = useToRef(onChange)
  const [columns, newValues] = useCascadeSelect({ value: values, depth: maxDepth, data })

  useEffect(() => {
    if (!isEqualValue(values, newValues)) {
      onChangeRef.current?.(newValues)
    }
  }, [newValues, onChangeRef, values])

  return {
    columns,
  }
}
