import { act, renderHook } from "@testing-library/react"
import useArea from "../index"

const data = {
  province_list: { "330000": "浙江省", "320000": "江苏省" },
  city_list: { "320100": "南京市", "330100": "杭州市", "330200": "宁波市" },
  county_list: { "320102": "玄武区", "330102": "上城区", "330203": "海曙区" },
}

describe("useArea", () => {
  it("filters children by prefix and falls back to the first matching division", () => {
    const values = ["330000", "320100", "320102"]
    const { result } = renderHook(() => useArea(values, { data }))

    expect(result.current.values).toEqual(["330000", "330100", "330102"])
    expect(result.current.columns[1].children).toEqual([
      { index: 0, value: "330100", label: "杭州市", children: "杭州市" },
      { index: 1, value: "330200", label: "宁波市", children: "宁波市" },
    ])
    const { getValues, getValueOptions, setValues } = result.current
    act(() => setValues(["330000", "330200"]))
    expect(getValues()).toEqual(["330000", "330200", "330203"])
    expect(getValueOptions()[2].label).toBe("海曙区")
  })

  it("keeps columns for equivalent values and follows changed external values", () => {
    const { result, rerender } = renderHook((values) => useArea(values, { data, depth: 2 }), {
      initialProps: ["330000", "330100"],
    })
    const columns = result.current.columns
    rerender(["330000", "330100"])
    expect(result.current.columns).toBe(columns)
    rerender(["320000", "320100"])
    expect(result.current.values).toEqual(["320000", "320100"])
  })

  it("keeps the default selection stable for a fresh partial path on every render", () => {
    const { result, rerender } = renderHook(() => useArea(["330000"], { data }))
    const columns = result.current.columns
    rerender()
    expect(result.current.columns).toBe(columns)
    expect(result.current.values).toEqual(["330000", "330100", "330102"])
  })

  it("updates when a previously missing area code is supplied", () => {
    const { result, rerender } = renderHook((values) => useArea(values, { data, depth: 1 }), {
      initialProps: new Array<string>(1),
    })
    expect(result.current.values).toEqual(["320000"])
    rerender(["330000"])
    expect(result.current.values).toEqual(["330000"])
  })

  it("stops at an empty level and supports empty data", () => {
    const { result } = renderHook(() => useArea())
    expect(result.current.columns).toEqual([])
    const values: string[] = []
    const partial = { ...data, city_list: {} }
    const { result: provinces } = renderHook(() => useArea(values, { data: partial }))
    expect(provinces.current.values).toEqual(["320000"])
  })
})
