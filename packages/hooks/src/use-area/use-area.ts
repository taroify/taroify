import { useCallback, useEffect, useMemo, useRef } from "react"
import useForceUpdate from "../use-force-update"
import useToRef from "../use-to-ref"
import { type AreaData, type AreaDivision, getAreaData } from "./area.shared"

export type AreaFormatter = (record?: Record<string, string>, prefix?: any) => AreaDivision[]

const DEFAULT_AREA_DATA: AreaData = {
  province_list: {},
  city_list: {},
  county_list: {},
}

function defaultFormatter(list?: Record<string, string>): AreaDivision[] {
  return Object.entries(list ?? {}).map(([value, label], index) => ({
    index,
    value,
    label,
    children: label,
  }))
}

function padAreaPrefixToValue(prefix?: string) {
  return (prefix ?? "").padEnd(6, "0")
}

function filterAreaList(list?: Record<string, string>, prefix?: string) {
  const newRecord: Record<string, string> = {}
  for (const [code, name] of Object.entries(list ?? {})) {
    if (code.startsWith(prefix ?? "")) {
      newRecord[code] = name
    }
  }
  return newRecord
}

function getAreaPrefix(value: any, depth: number) {
  return value?.substring(0, depth * 2)
}

function getFirstDivisionPrefix(divisions: AreaDivision[], depth: number) {
  return getAreaPrefix(divisions[0]?.value, depth)
}

function getAreaPrefixDivision(
  prefixes: string[],
  divisions: AreaDivision[],
  values: any[],
  index: number,
): AreaDivision {
  const value = values[index]
  const depth = index + 1
  const valuePrefix = getAreaPrefix(value, depth)

  if (index === 0) {
    prefixes[index] = valuePrefix ?? getFirstDivisionPrefix(divisions, depth)
  } else {
    const valueSuperiorPrefix = value?.substring(0, index * 2)
    const superiorPrefix = prefixes[index - 1]
    // Easy to debug code
    if (superiorPrefix !== valueSuperiorPrefix) {
      prefixes[index] = getFirstDivisionPrefix(divisions, depth)
    } else {
      prefixes[index] = valuePrefix
    }
  }
  const valuePad = padAreaPrefixToValue(prefixes[index])
  return divisions.find((division) => division.value === valuePad) as AreaDivision
}

interface UseAreaSelectOptions {
  data: AreaData
  unverifiedValues: any[]
  depth: number

  formatter: AreaFormatter
}

function doAreaSelect(options: UseAreaSelectOptions) {
  const { unverifiedValues, data: dataPrimitive, depth, formatter } = options
  const data = getAreaData(dataPrimitive, depth)
  //
  const prefixes: string[] = []
  const columns: AreaDivision[] = []
  const nextValueOptions: AreaDivision[] = []
  const nextValues: string[] = []

  for (const [index, record] of data.entries()) {
    const divisions = formatter(index === 0 ? record : filterAreaList(record, prefixes[index - 1]))
    const division = getAreaPrefixDivision(prefixes, divisions, unverifiedValues, index)
    nextValueOptions[index] = division
    nextValues[index] = division.value
    columns[index] = {
      index,
      children: divisions,
    }
  }
  return {
    columns,
    values: nextValues,
    valueOptions: nextValueOptions,
  }
}

function useAreaSelect(options: UseAreaSelectOptions) {
  const { unverifiedValues, data, depth, formatter } = options
  return useMemo(
    () =>
      doAreaSelect({
        unverifiedValues,
        data,
        depth,
        formatter,
      }),
    [data, depth, formatter, unverifiedValues],
  )
}

function useAreaValues(value: any | any[]) {
  return useMemo(() => (Array.isArray(value) ? value : [value]), [value])
}

function sameAreaCodes(a: string[], b: string[]) {
  if (a === b) {
    return true
  }
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) {
    return false
  }
  for (let index = 0; index < a.length; index++) {
    if (a[index] !== b[index]) {
      return false
    }
  }
  return true
}

interface UseAreaOptions {
  depth?: number
  data?: AreaData

  formatter?: AreaFormatter
}

export default function useArea(unverifiedValue: any[] = [], options: UseAreaOptions = {}) {
  const { data = DEFAULT_AREA_DATA, depth = 3, formatter = defaultFormatter } = options
  const unverifiedValueRef = useRef(unverifiedValue)
  const forceUpdate = useForceUpdate()
  const unverifiedValues = useAreaValues(unverifiedValueRef.current)
  //
  const { columns, values, valueOptions } = useAreaSelect({
    unverifiedValues,
    data,
    depth,
    formatter,
  })
  //
  const valuesRef = useToRef(values)
  const valueOptionsRef = useToRef(valueOptions)
  const getValues = useCallback(() => valuesRef.current, [valuesRef])
  const getValueOptions = useCallback(() => valueOptionsRef.current, [valueOptionsRef])

  const setValues = useCallback(
    (newValues: any[]) => {
      unverifiedValueRef.current = newValues
      forceUpdate()
    },
    [forceUpdate],
  )
  //
  useEffect(() => {
    // A partial input can resolve to more codes when the first child is selected.
    if (
      !sameAreaCodes(unverifiedValueRef.current, unverifiedValue) &&
      !sameAreaCodes(valuesRef.current, unverifiedValue)
    ) {
      setValues(unverifiedValue)
    }
  }, [setValues, unverifiedValue, valuesRef])
  //
  return useMemo(
    () => ({
      columns,
      values,
      valueOptions,
      getValues,
      getValueOptions,
      setValues,
    }),
    [columns, getValueOptions, getValues, setValues, valueOptions, values],
  )
}
