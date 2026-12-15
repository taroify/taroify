import { useEffect, useState, useRef } from "react"
import { type CascaderOption, padColumns } from "./use-cascader.shared"

interface CascaderFieldNames {
  label?: string
  value?: string
  children?: string
}

export interface UseCascaderOldOptions {
  value?: any[]
  depth?: number
  options?: CascaderOption[]
  /** @deprecated 请不要设置这个属性 */
  fieldNames?: CascaderFieldNames
  /** @deprecated 请不要设置这个属性 */
  refreshKey?: number
}

export interface CascaderObjectOld {
  columns: CascaderOption[][]
}

const emptyArr = []
const defaultFieldNames: CascaderFieldNames = {
  label: "label",
  value: "value",
  children: "children",
}

export default function useCascaderOld({
  value: values = emptyArr,
  depth = 0,
  options,
  fieldNames = defaultFieldNames,
  refreshKey = 0,
}: UseCascaderOldOptions): CascaderObjectOld {
  const cacheMapRef = useRef(new Map())
  const [columns, setColumns] = useState<CascaderOption[][]>([])

  // biome-ignore lint/correctness/useExhaustiveDependencies: Invalidate cached options when the data changes.
  useEffect(() => {
    return () => {
      cacheMapRef.current.clear()
    }
  }, [options])

  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshKey also signals changes to nested options.
  useEffect(() => {
    if (options === undefined) {
      return
    }

    const newColumns: CascaderOption[][] = [options]
    let cursorOptions = options
    for (const value of values ?? []) {
      if (!cacheMapRef.current.has(value)) {
        for (const item of cursorOptions) {
          cacheMapRef.current.set(item[fieldNames.value!], item)
        }
      }
      const nextOptions = cacheMapRef.current.get(value)?.[fieldNames.children!]
      if (!nextOptions?.length) {
        break
      }
      cursorOptions = nextOptions
      newColumns.push(nextOptions)
    }
    padColumns(newColumns, depth)
    setColumns(newColumns)
  }, [depth, options, values, fieldNames, refreshKey])

  return {
    columns,
  }
}
