import { act, fireEvent, render, screen } from "@testing-library/react"
import * as React from "react"
import Stepper from ".."

const plus = () => screen.getByRole("button", { name: "增加" })
const minus = () => screen.getByRole("button", { name: "减少" })
const input = () =>
  document.querySelector<HTMLElement & { value: string; nativeProps: Record<string, unknown> }>(
    "taro-input-core",
  )!
function edit(type: string, value: string) {
  fireEvent(input(), new CustomEvent(type, { detail: { value } }))
}

describe("Stepper", () => {
  it("preserves default integer stepping and reports each accepted direction or blocked attempt", () => {
    const onChange = jest.fn()
    const onOverlimit = jest.fn()
    const onPlus = jest.fn()
    const onMinus = jest.fn()
    render(
      <Stepper
        max="2"
        onChange={onChange}
        onOverlimit={onOverlimit}
        onPlus={onPlus}
        onMinus={onMinus}
      />,
    )
    expect(input().value).toBe("1")
    expect(minus()).toHaveAttribute("aria-disabled", "true")
    fireEvent.click(minus())
    fireEvent.click(plus())
    fireEvent.click(plus())
    fireEvent.click(minus())
    expect(onOverlimit.mock.calls).toEqual([["decrease"], ["increase"]])
    expect(onChange.mock.calls).toEqual([[2], [1]])
    expect(onPlus).toHaveBeenCalledTimes(1)
    expect(onMinus).toHaveBeenCalledTimes(1)
  })

  it("preserves draft text and emits input, focus and blur from both public entry points", () => {
    const field = { onInput: jest.fn(), onFocus: jest.fn(), onBlur: jest.fn() }
    const root = { onInput: jest.fn(), onFocus: jest.fn(), onBlur: jest.fn() }
    const onChange = jest.fn()
    render(
      <Stepper placeholder="数量" integer={false} decimalLength="2" onChange={onChange} {...root}>
        <Stepper.Input {...field} />
      </Stepper>,
    )
    expect(input()).toHaveAttribute("placeholder", "数量")
    edit("focus", "1.00")
    edit("input", "1.")
    expect(input().value).toBe("1.")
    edit("input", "1.236")
    expect(input().value).toBe("1.23")
    expect(onChange).not.toHaveBeenCalled()
    edit("blur", "1.23")
    expect(onChange.mock.calls).toEqual([["1.23"]])
    for (const handlers of [field, root]) {
      expect(handlers.onFocus).toHaveBeenCalledTimes(1)
      expect(handlers.onInput).toHaveBeenCalledTimes(2)
      expect(handlers.onBlur).toHaveBeenCalledTimes(1)
    }
  })

  it("normalizes changed constraints once and keeps the corrected uncontrolled value", () => {
    const onChange = jest.fn()
    const { rerender } = render(<Stepper defaultValue={8} max={10} onChange={onChange} />)
    rerender(<Stepper defaultValue={8} max={5} onChange={onChange} />)
    expect(input().value).toBe("5")
    rerender(<Stepper defaultValue={8} max={10} onChange={onChange} />)
    expect(input().value).toBe("5")
    expect(onChange.mock.calls).toEqual([[5]])
  })

  it("notifies a controlled parent of a correction without re-emitting on unrelated renders", () => {
    const onChange = jest.fn()
    const { rerender } = render(<Stepper value="2.34" integer={false} onChange={onChange} />)
    rerender(<Stepper value="2.34" decimalLength={1} onChange={onChange} />)
    rerender(<Stepper value="2.34" decimalLength={1} className="cart" onChange={onChange} />)
    expect(onChange.mock.calls).toEqual([["2.3"]])
    rerender(<Stepper value="2.3" decimalLength={1} min="4" onChange={onChange} />)
    expect(input().value).toBe("4.0")
    expect(onChange.mock.calls).toEqual([["2.3"], ["4.0"]])
  })

  it("keeps the committed value when the controlled parent declines a user change", () => {
    function Cart() {
      const [quantity, setQuantity] = React.useState<number | string>(3)
      return (
        <Stepper
          value={quantity}
          onChange={(next) => {
            if (Number(next) <= 5) setQuantity(next)
          }}
        />
      )
    }
    render(<Cart />)
    edit("input", "8")
    edit("blur", "8")
    expect(input().value).toBe("3")
    fireEvent.click(plus())
    expect(input().value).toBe("4")
  })

  it("supports legacy precision, explicit integer mode, decimal precedence and exact decimal steps", () => {
    const { rerender } = render(<Stepper min={0} value={9.9e-7} precision="8" />)
    expect(input().value).toBe("0.00000099")
    rerender(<Stepper min={0} value="9.9e-7" decimalLength={8} />)
    expect(input().value).toBe("0.00000099")
    rerender(<Stepper value={2.9} precision={2} decimalLength={0} />)
    expect(input().value).toBe("2")
    rerender(<Stepper value={2.9} integer decimalLength={2} />)
    expect(input().value).toBe("2.00")
    const onChange = jest.fn()
    rerender(<Stepper min={0} value={0.2} step="0.1" integer={false} onChange={onChange} />)
    fireEvent.click(plus())
    expect(onChange).toHaveBeenLastCalledWith(0.3)
    rerender(<Stepper min={0} value={1e-12} step={1e-12} integer={false} onChange={onChange} />)
    fireEvent.click(plus())
    expect(onChange).toHaveBeenLastCalledWith(2e-12)
    rerender(<Stepper min={0} value={0} step={1e-120} integer={false} onChange={onChange} />)
    fireEvent.click(plus())
    expect(onChange).toHaveBeenLastCalledWith(1e-120)
  })

  it("commits on blur, enforces optional empty and bounds rules, and bounds button steps", () => {
    const onChange = jest.fn()
    const { rerender } = render(<Stepper min="2" max={5} onChange={onChange} />)
    edit("input", "3.9")
    expect(input().value).toBe("3")
    edit("blur", "3.9")
    edit("blur", "")
    expect(input().value).toBe("")
    rerender(<Stepper min={2} max={5} allowEmpty={false} onChange={onChange} />)
    expect(input().value).toBe("2")
    edit("blur", "99")
    expect(input().value).toBe("5")
    rerender(<Stepper min={2} max={5} autoFixed={false} onChange={onChange} />)
    edit("blur", "90")
    expect(input().value).toBe("90")
    fireEvent.click(minus())
    expect(input().value).toBe("5")
    edit("blur", "-")
    expect(input().value).toBe("2")
    expect(onChange.mock.calls).toEqual([[3], [""], [2], [5], [90], [5], [2]])
  })

  it("accepts synchronous validation and restores rejected or unchanged input", () => {
    const onChange = jest.fn()
    const beforeChange = jest
      .fn()
      .mockReturnValueOnce(true)
      .mockReturnValueOnce(false)
      .mockImplementationOnce(() => {
        throw Error("unavailable")
      })
    render(<Stepper beforeChange={beforeChange} onChange={onChange} />)
    fireEvent.click(plus())
    edit("input", "3")
    edit("blur", "3")
    expect(input().value).toBe("2")
    fireEvent.click(plus())
    edit("blur", "2")
    expect(beforeChange.mock.calls).toEqual([[2], [3], [3]])
    expect(onChange.mock.calls).toEqual([[2]])
  })

  it("serializes asynchronous validation for clicks and typing, and allows retry after rejection", async () => {
    const onChange = jest.fn()
    let resolve!: (allowed: boolean) => void
    const beforeChange = jest
      .fn()
      .mockImplementationOnce(
        () =>
          new Promise<boolean>((done) => {
            resolve = done
          }),
      )
      .mockRejectedValueOnce(Error("offline"))
      .mockResolvedValueOnce(true)
    render(<Stepper beforeChange={beforeChange} onChange={onChange} />)
    fireEvent.click(plus())
    fireEvent.click(plus())
    edit("input", "4")
    edit("blur", "4")
    expect(input().value).toBe("1")
    expect(beforeChange).toHaveBeenCalledTimes(1)
    await act(async () => resolve(true))
    await act(async () => {
      fireEvent.click(plus())
    })
    expect(input().value).toBe("2")
    edit("input", "9")
    await act(async () => {
      edit("blur", "9")
    })
    expect(onChange.mock.calls).toEqual([[2], [9]])
  })

  it("discards stale decisions after controlled changes, range changes and unmount", async () => {
    const requests: ((allowed: boolean) => void)[] = []
    const beforeChange = () => new Promise<boolean>((resolve) => requests.push(resolve))
    const onChange = jest.fn()
    const { rerender, unmount } = render(
      <Stepper value={2} beforeChange={beforeChange} onChange={onChange} />,
    )
    fireEvent.click(plus())
    rerender(<Stepper value={4} beforeChange={beforeChange} onChange={onChange} />)
    fireEvent.click(plus())
    await act(async () => requests[0](true))
    fireEvent.click(plus())
    expect(requests).toHaveLength(2)
    rerender(<Stepper value={4} max={4} beforeChange={beforeChange} onChange={onChange} />)
    await act(async () => requests[1](true))
    fireEvent.click(minus())
    unmount()
    await act(async () => requests[2](true))
    expect(onChange).not.toHaveBeenCalled()
  })

  it("supports explicit single buttons, mixed and positional buttons, and legacy styling", () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {})
    const { rerender } = render(
      <Stepper shape="round">
        <Stepper.Button type="increase" />
      </Stepper>,
    )
    expect(screen.getByRole("group")).toHaveClass("taroify-stepper--circular")
    expect(screen.queryByRole("button", { name: "减少" })).toBeNull()
    fireEvent.click(plus())
    rerender(
      <Stepper>
        {false}
        <span />
        <Stepper.Button />
        <Stepper.Button type="decrease" disabled />
        <Stepper.Button type="decrease" />
        <Stepper.Input />
      </Stepper>,
    )
    expect(input().value).toBe("2")
    expect(minus()).toHaveAttribute("aria-disabled", "true")
    fireEvent.click(minus())
    fireEvent.click(plus())
    expect(input().value).toBe("3")
    rerender(
      <Stepper size={24}>
        <Stepper.Button />
        <Stepper.Input width={40} />
        <Stepper.Button disabled />
      </Stepper>,
    )
    expect(plus()).toHaveStyle({ width: "24px" })
    expect(input()).toHaveStyle({ width: "40px" })
    fireEvent.click(plus())
    expect(input().value).toBe("3")
    expect(warn).toHaveBeenCalled()
    warn.mockRestore()
  })

  it("repeats long presses, stops at a live boundary and ignores the trailing click", () => {
    jest.useFakeTimers()
    const onChange = jest.fn()
    const onOverlimit = jest.fn()
    const callbacks = {
      onTouchStart: jest.fn(),
      onTouchEnd: jest.fn(),
      onTouchCancel: jest.fn(),
      onClick: jest.fn(),
    }
    const { unmount } = render(
      <Stepper max={3} onChange={onChange} onOverlimit={onOverlimit}>
        <Stepper.Button type="increase" {...callbacks} />
      </Stepper>,
    )
    fireEvent.touchStart(plus())
    act(() => jest.advanceTimersByTime(600))
    act(() => jest.advanceTimersByTime(200))
    act(() => jest.advanceTimersByTime(800))
    fireEvent.touchEnd(plus())
    fireEvent.click(plus())
    expect(onChange.mock.calls).toEqual([[2], [3]])
    expect(onOverlimit.mock.calls).toEqual([["increase"]])
    fireEvent.touchStart(plus())
    fireEvent.touchCancel(plus())
    expect(callbacks.onTouchStart).toHaveBeenCalledTimes(2)
    expect(callbacks.onTouchCancel).toHaveBeenCalledTimes(1)
    expect(callbacks.onTouchEnd).toHaveBeenCalledTimes(1)
    expect(callbacks.onClick).toHaveBeenCalledTimes(1)
    unmount()
    jest.useRealTimers()
  })

  it("cleans up pending long presses on cancellation, configuration changes and unmount", () => {
    jest.useFakeTimers()
    const onChange = jest.fn()
    const { rerender, unmount } = render(<Stepper onChange={onChange} />)
    fireEvent.touchStart(plus())
    fireEvent.touchCancel(plus())
    fireEvent.touchStart(plus())
    rerender(<Stepper longPress={false} onChange={onChange} />)
    act(() => jest.advanceTimersByTime(1000))
    fireEvent.touchStart(plus())
    fireEvent.touchEnd(plus())
    rerender(<Stepper onChange={onChange} />)
    fireEvent.touchStart(plus())
    unmount()
    act(() => jest.advanceTimersByTime(1000))
    expect(onChange).not.toHaveBeenCalled()
    jest.useRealTimers()
  })
})

describe("Stepper accessibility and platform events", () => {
  it("exposes the input value, range and accessible labels and supports keyboard operation", () => {
    render(<Stepper ariaLabel="购物车数量" min={0} max={5} defaultValue={2} />)
    expect(screen.getByRole("group", { name: "购物车数量" })).toContainElement(input())
    expect(input().nativeProps).toMatchObject({
      role: "spinbutton",
      "aria-label": "购物车数量",
      "aria-valuenow": 2,
      "aria-valuemin": 0,
      "aria-valuemax": 5,
      inputmode: "numeric",
    })
    fireEvent.keyDown(plus(), { key: "Tab" })
    fireEvent.keyDown(plus(), { key: "Enter" })
    fireEvent.keyDown(minus(), { key: " " })
    expect(input().value).toBe("2")
    fireEvent.keyDown(input(), { key: "ArrowUp" })
    expect(input().value).toBe("3")
    fireEvent.keyDown(input(), { key: "ArrowDown" })
    expect(input().value).toBe("2")
    fireEvent(input(), new CustomEvent("keydown", { detail: { keyCode: 38 } }))
    expect(input().value).toBe("3")
    fireEvent(input(), new CustomEvent("keydown", { detail: { keyCode: 40 } }))
    fireEvent(input(), new Event("keydown"))
    expect(input().value).toBe("2")
  })

  it("steps from the edited value and exposes intermediate values to assistive technology", () => {
    const onChange = jest.fn()
    render(<Stepper min={-10} integer={false} step={0.5} onChange={onChange} />)
    edit("input", "-")
    expect(input().nativeProps["aria-valuenow"]).toBeUndefined()
    edit("input", "4.5")
    expect(input().nativeProps["aria-valuenow"]).toBe(4.5)
    fireEvent.keyDown(input(), { key: "ArrowUp" })
    expect(input().value).toBe("5")
    expect(onChange.mock.calls).toEqual([[5]])
  })

  it("ignores events from disabled fields including keyboard events", () => {
    const onInput = jest.fn()
    const onFocus = jest.fn()
    const onBlur = jest.fn()
    const onChange = jest.fn()
    const { rerender } = render(
      <Stepper disabled onInput={onInput} onFocus={onFocus} onBlur={onBlur} onChange={onChange} />,
    )
    edit("focus", "1")
    edit("input", "5")
    edit("blur", "5")
    fireEvent.keyDown(input(), { key: "ArrowUp" })
    fireEvent.click(plus())
    expect(plus()).toHaveAttribute("tabindex", "-1")
    expect([onInput, onBlur, onFocus, onChange].map((fn) => fn.mock.calls.length)).toEqual([
      0, 0, 0, 0,
    ])
    rerender(
      <Stepper onChange={onChange}>
        <Stepper.Input disabled />
        <Stepper.Button type="increase" />
      </Stepper>,
    )
    edit("blur", "8")
    fireEvent.click(plus())
    expect(onChange.mock.calls).toEqual([[2]])
  })

  it("retains the standalone button default and custom style", () => {
    render(<Stepper.Button style={{ width: "40px" }} />)
    expect(minus()).toHaveStyle({ width: "40px" })
    expect(minus()).toHaveAttribute("aria-disabled", "true")
    fireEvent.click(minus())
  })

  it("uses the numeric or decimal Taro keyboard in a mini-program", () => {
    const platform = jest.requireActual("../../utils/base")
    const browser = jest.replaceProperty(platform, "inBrowser", false)
    try {
      const { rerender } = render(<Stepper />)
      expect(input()).toHaveAttribute("type", "number")
      rerender(<Stepper integer={false} />)
      expect(input()).toHaveAttribute("type", "digit")
    } finally {
      browser.restore()
    }
  })
})
