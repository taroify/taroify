import { act, fireEvent, render, screen, waitFor } from "@testing-library/react"
import * as React from "react"
import Field from "../../field"
import Form, { type FormInstance } from "../../form"
import Switch from ".."
import "../style"

jest.mock("../../styles/style", () => ({}))
jest.mock("../../loading/index.scss", () => ({}))
jest.mock("../index.scss", () => ({}))

afterEach(() => jest.restoreAllMocks())

describe("Switch", () => {
  it("toggles boolean values by default and forwards View props, size and click events", () => {
    const onClick = jest.fn()
    const values: boolean[] = []
    render(
      <Switch
        id="alerts"
        className="custom"
        ariaLabel="提醒"
        size={24}
        style={{ marginLeft: 3 }}
        onClick={onClick}
        onChange={(value) => values.push(value)}
      />,
    )
    const control = screen.getByRole("switch", { name: "提醒" })
    expect(control).not.toBeChecked()
    expect(control).toHaveClass("custom")
    expect(control).toHaveAttribute("id", "alerts")
    expect(control).toHaveStyle({ fontSize: "24px", marginLeft: "3px" })
    fireEvent.click(control)
    expect(control).toBeChecked()
    fireEvent.click(control)
    expect(control).not.toBeChecked()
    expect(values).toEqual([true, false])
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  it("uses strict equality for custom values, even when the active value is falsy", () => {
    const values: (0 | "0")[] = []
    render(
      <Switch
        activeValue={0}
        inactiveValue="0"
        defaultChecked={0}
        onChange={(value) => values.push(value)}
      />,
    )
    const control = screen.getByRole("switch")
    expect(control).toBeChecked()
    fireEvent.click(control)
    expect(control).not.toBeChecked()
    fireEvent.click(control)
    expect(control).toBeChecked()
    expect(values).toEqual(["0", 0])
  })

  it("keeps the boolean default on either side when only one value is mapped", () => {
    const opened: ("Y" | false)[] = []
    const closed: (true | 0)[] = []
    render(
      <>
        <Switch activeValue="Y" aria-label="first" onChange={(value) => opened.push(value)} />
        <Switch inactiveValue={0} aria-label="second" onChange={(value) => closed.push(value)} />
      </>,
    )
    for (const control of screen.getAllByRole("switch")) {
      fireEvent.click(control)
      fireEvent.click(control)
    }
    expect(opened).toEqual(["Y", false])
    expect(closed).toEqual([true, 0])
  })

  it("waits for a controlled value and permits retry after a cancelled or failed save", () => {
    const onChange = jest.fn()
    function controlled(checked: "Y" | "N", loading = false) {
      return (
        <Switch
          activeValue="Y"
          inactiveValue="N"
          checked={checked}
          loading={loading}
          onChange={onChange}
        />
      )
    }
    const { rerender } = render(controlled("N"))
    const control = screen.getByRole("switch")
    fireEvent.click(control)
    expect(control).not.toBeChecked()
    rerender(controlled("N", true))
    expect(control).toHaveAttribute("aria-busy", "true")
    fireEvent.click(control)
    fireEvent.keyDown(control, { key: " " })
    rerender(controlled("N"))
    fireEvent.click(control)
    expect(control).not.toBeChecked()
    rerender(controlled("Y"))
    expect(control).toBeChecked()
    fireEvent.click(control)
    expect(onChange.mock.calls).toEqual([["Y"], ["Y"], ["N"]])
  })

  it.each([{ disabled: true }, { loading: true }])(
    "blocks value changes from clicks and keyboard activation with %p",
    (props) => {
      const onChange = jest.fn()
      const onClick = jest.fn()
      render(<Switch defaultChecked {...props} onClick={onClick} onChange={onChange} />)
      const control = screen.getByRole("switch")
      expect(control.tabIndex).toBe(props.disabled ? -1 : 0)
      expect(control).toHaveClass(
        props.disabled ? "taroify-switch--disabled" : "taroify-switch--loading",
      )
      if (props.disabled) expect(control).toHaveAttribute("aria-disabled", "true")
      fireEvent.click(control)
      fireEvent.keyDown(control, { key: " " })
      expect(control).toBeChecked()
      expect(onClick).toHaveBeenCalledTimes(1)
      expect(onChange).not.toHaveBeenCalled()
    },
  )

  it("supports keyboard focus, a stable accessible name and one change per Space press", () => {
    const { rerender } = render(<Switch />)
    const control = screen.getByRole("switch", { name: "开关" })
    control.focus()
    expect(control).toHaveFocus()
    expect(fireEvent.keyDown(control, { key: "Tab" })).toBe(true)
    expect(control).not.toBeChecked()
    expect(fireEvent.keyDown(control, { key: " " })).toBe(false)
    expect(control).toBeChecked()
    fireEvent.keyDown(control, { key: " ", repeat: true })
    expect(control).toBeChecked()
    fireEvent.keyDown(control, { key: " " })
    expect(control).not.toBeChecked()
    rerender(<Switch onKeyDown={(event) => event.preventDefault()} />)
    fireEvent.keyDown(control, { key: " " })
    expect(control).not.toBeChecked()
    rerender(
      <>
        <span id="switch-label">消息通知</span>
        <Switch aria-label="通知" aria-labelledby="switch-label" />
      </>,
    )
    expect(screen.getByRole("switch", { name: "消息通知" })).toHaveAttribute("aria-label", "通知")
  })

  it("renders the track and thumb with current state and gives loading priority over the thumb", () => {
    const renderNode = jest.fn(({ checked }) => (checked ? "✓" : "×"))
    const renderBackground = jest.fn(({ checked }) => (checked ? "开" : "关"))
    const content = { renderNode, renderBackground }
    const colors = { activeColor: "red", inactiveColor: "gray" }
    const { rerender, container } = render(<Switch {...content} {...colors} />)
    const control = screen.getByRole("switch")
    expect(control.style.backgroundColor).toBe("gray")
    expect(screen.getByText("×").closest(".taroify-switch__node")).toBeInTheDocument()
    fireEvent.click(screen.getByText("关"))
    expect(control.style.backgroundColor).toBe("red")
    expect(screen.getByText("✓")).toBeInTheDocument()
    rerender(<Switch {...content} {...colors} loading />)
    expect(container.querySelector<HTMLElement>(".taroify-switch__loading")!.style.color).toBe(
      "red",
    )
    expect(screen.queryByText("✓")).toBeNull()
    expect(screen.getByText("开").closest(".taroify-switch__background")).toBeInTheDocument()
    rerender(<Switch {...content} {...colors} checked={false} loading />)
    expect(container.querySelector<HTMLElement>(".taroify-switch__loading")!.style.color).toBe(
      "gray",
    )
    expect(screen.getByText("关")).toBeInTheDocument()
    expect(renderNode.mock.calls).toEqual([[{ checked: false }], [{ checked: true }]])
    rerender(<Switch checked={false} loading />)
    expect(control.style.backgroundColor).toBe("")
    expect((container.querySelector(".taroify-switch__loading") as HTMLElement).style.color).toBe(
      "",
    )
  })

  it("submits mapped values and reflects external form updates, including zero and empty strings", async () => {
    const ref = React.createRef<FormInstance>()
    const onSubmit = jest.fn()
    const onChange = jest.fn()
    render(
      <Form ref={ref} defaultValues={{ alerts: 1, status: "" }} onSubmit={onSubmit}>
        <Field name="alerts">
          <Switch ariaLabel="提醒" activeValue={1} inactiveValue={0} onChange={onChange} />
        </Field>
        <Field name="status">
          <Switch ariaLabel="订阅" activeValue="" inactiveValue="N" />
        </Field>
      </Form>,
    )
    const alerts = screen.getByRole("switch", { name: "提醒" })
    const status = screen.getByRole("switch", { name: "订阅" })
    expect(alerts).toBeChecked()
    expect(status).toBeChecked()
    fireEvent.click(alerts)
    fireEvent.click(status)
    expect(alerts).not.toBeChecked()
    expect(status).not.toBeChecked()
    expect(onChange.mock.calls).toEqual([[0]])
    act(() => ref.current!.submit())
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1))
    expect(onSubmit.mock.calls[0][0].detail.value).toEqual({ alerts: 0, status: "N" })
    act(() => ref.current!.setValues({ alerts: 1, status: "" }))
    expect(alerts).toBeChecked()
    expect(status).toBeChecked()
  })

  it("supports H5 keyboard semantics when the build target is set", () => {
    jest.replaceProperty(process, "env", { ...process.env, TARO_ENV: "h5" })
    render(<Switch />)
    const control = screen.getByRole("switch")
    fireEvent.keyDown(control, { key: " " })
    expect(control).toBeChecked()
  })

  it("keeps H5-only keyboard bindings off a mini-program View and preserves touch activation", () => {
    jest.replaceProperty(process, "env", { ...process.env, TARO_ENV: "weapp" })
    const onChange = jest.fn()
    const { container } = render(<Switch ariaLabel="通知" onChange={onChange} />)
    const control = container.querySelector(".taroify-switch")!
    expect(control).not.toHaveAttribute("tabindex")
    expect(control).not.toHaveAttribute("aria-checked")
    expect(control).not.toHaveAttribute("role")
    fireEvent.keyDown(control, { key: " " })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.click(control)
    expect(onChange).toHaveBeenCalledWith(true)
  })
})
