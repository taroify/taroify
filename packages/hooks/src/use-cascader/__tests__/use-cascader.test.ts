import { renderHook } from "@testing-library/react"
import useCascader from "../index"

describe("useCascader", () => {
  it("uses the selected option, falls back to the first child and pads distinct columns", () => {
    const data = [{ value: 1 }, { value: 0, children: [{ value: false, children: [] }] }]
    const onChange = jest.fn()
    const { result } = renderHook(() => useCascader({ data, value: [0, 9], depth: 4, onChange }))

    expect(result.current.columns).toEqual([{ children: data }, data[1], [], []])
    expect(result.current.columns[2]).not.toBe(result.current.columns[3])
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith([0, false])
  })

  it("does not emit changes for structurally equal values", () => {
    const data = [{ value: { id: 1, path: [Number.NaN, new Date(0)] } }]
    const onChange = jest.fn()
    const { rerender } = renderHook(
      (time) =>
        useCascader({ data, value: [{ path: [Number.NaN, new Date(time)], id: 1 }], onChange }),
      { initialProps: 0 },
    )
    expect(onChange).not.toHaveBeenCalled()
    rerender(1)
    expect(onChange).toHaveBeenCalledWith([data[0].value])
  })

  it("handles empty data without padding negative depth", () => {
    const onChange = jest.fn()
    const { result } = renderHook(() => useCascader({ data: [], depth: -1, onChange }))
    expect(result.current.columns).toEqual([{ children: [] }])
    expect(onChange).not.toHaveBeenCalled()
  })

  it("compares cyclic option values and detects nested collection changes", () => {
    const key = Symbol("metadata")
    function makeValue(codes: number[]) {
      const value = { [key]: new Map([["codes", new Set(codes)]]) }
      return Object.assign(value, { self: value })
    }
    const data = [{ value: makeValue([1, 2]) }]
    const onChange = jest.fn()
    const { rerender } = renderHook(
      (codes) => useCascader({ data, value: [makeValue(codes)], onChange }),
      { initialProps: [2, 1] },
    )
    expect(onChange).not.toHaveBeenCalled()
    rerender([1, 3])
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it("supports legacy field names, partial paths and refreshed options", () => {
    const children = [{ label: "child", code: 1 }]
    const options = [{ label: "parent", code: 0, items: children }]
    const fieldNames = { value: "code", children: "items" }
    const value = [0, 2]
    const { result, rerender } = renderHook(
      (options) => useCascader({ options, value, fieldNames, depth: 3 }),
      { initialProps: options },
    )
    expect(result.current.columns).toEqual([options, children, []])
    rerender([])
    expect(result.current.columns).toEqual([[], [], []])
  })
})
