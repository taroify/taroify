import * as React from "react"
import Arrow from "../../Arrow"
import { ICON_TYPE } from "../../shared"
import { cloneIconElement, isIconElement } from "../index"

describe("icons utils", () => {
  it("identifies icon elements without throwing on intrinsic or primitive nodes", () => {
    expect(isIconElement(undefined)).toBe(false)
    expect(isIconElement(null)).toBe(false)
    expect(isIconElement("text")).toBe(false)
    expect(isIconElement(<span />)).toBe(false)
    expect(isIconElement(<Arrow />)).toBe(true)

    class BaseIcon extends React.Component {
      static [ICON_TYPE] = ICON_TYPE

      render() {
        return null
      }
    }
    class DerivedIcon extends BaseIcon {}
    expect(isIconElement(<DerivedIcon />)).toBe(true)

    const ForwardedIcon = React.forwardRef<HTMLSpanElement>((_, ref) => <span ref={ref} />)
    ;(ForwardedIcon as unknown as Record<symbol, unknown>)[ICON_TYPE] = ICON_TYPE
    expect(isIconElement(<ForwardedIcon />)).toBe(true)
  })

  it("merges className when cloning icon elements and passes through non-elements", () => {
    const cloned = cloneIconElement(<Arrow className="custom" />, {
      className: "extra",
    }) as React.ReactElement<{ className?: string }>
    expect(cloned.props.className).toBe("custom extra")
    expect(cloneIconElement("plain", { className: "extra" })).toBe("plain")
  })
})
