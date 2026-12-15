import type { ReactNode } from "react"

export interface AreaData {
  province_list: Record<string, string>
  city_list: Record<string, string>
  county_list: Record<string, string>
}

export interface AreaDivision extends Record<any, any> {
  index: number
  value?: any
  label?: ReactNode
  children?: AreaDivision[] | ReactNode
}

export function getAreaData(data: AreaData, maxDepth: number) {
  const { province_list, city_list, county_list } = data
  const dataArray: Record<string, string>[] = []
  const levels = [province_list, city_list, county_list].slice(0, Math.max(0, maxDepth))
  for (const list of levels) {
    if (!list || Object.keys(list).length === 0) {
      break
    }
    dataArray.push(list)
  }
  return dataArray
}
