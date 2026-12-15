import { act, renderHook } from "@testing-library/react"
import { useGetter, useUncontrolled } from "../index"

describe("useGetter", () => {
  it("returns a lazy getter without wrapping or calling it", () => {
    const getter = jest.fn(() => 0)
    const { result } = renderHook(() => useGetter(getter))

    expect(result.current).toBe(getter)
    expect(getter).not.toHaveBeenCalled()
    expect(result.current()).toBe(0)
  })

  it("memoizes a getter for the current value", () => {
    const { result, rerender } = renderHook((value?: boolean) => useGetter(value))
    expect(result.current()).toBeUndefined()
    rerender(false)
    const getter = result.current
    expect(getter()).toBe(false)
    rerender(false)
    expect(result.current).toBe(getter)
  })
})

describe("useUncontrolled", () => {
  it("only updates local state when the controlled value is undefined", () => {
    const onChange = jest.fn()
    const { result, rerender } = renderHook((value?: number | null) =>
      useUncontrolled({ defaultValue: 1, value, onChange }),
    )

    act(() => result.current.setValue(1))
    expect(onChange).not.toHaveBeenCalled()
    act(() => result.current.setValue(2))
    expect(result.current.getValue()).toBe(2)

    rerender(null)
    act(() => result.current.setValue(3))
    expect(result.current.value).toBeNull()
    rerender(0)
    act(() => result.current.setValue(4))
    expect(result.current.getValue()).toBe(0)
    expect(onChange.mock.calls).toEqual([[2], [3], [4]])
  })
})
