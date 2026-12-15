import * as React from "react"
import {
  isDef,
  isElementOf,
  isNoneElement,
  isObjectElement,
  isPlainObject,
  isTextElement,
} from "../index"

describe("validate utils", () => {
  it("checks plain objects matching lodash semantics", () => {
    class Custom {}

    expect(isPlainObject({})).toBe(true)
    expect(isPlainObject({ a: 1 })).toBe(true)
    expect(isPlainObject(Object.create(null))).toBe(true)
    expect(isPlainObject(<div />)).toBe(true)
    expect(isPlainObject(null)).toBe(false)
    expect(isPlainObject(undefined)).toBe(false)
    expect(isPlainObject("str")).toBe(false)
    expect(isPlainObject([])).toBe(false)
    expect(isPlainObject(new Date())).toBe(false)
    expect(isPlainObject(new Custom())).toBe(false)
    expect(isPlainObject(() => {})).toBe(false)
  })

  it("checks none, text, def, and object elements", () => {
    expect(isNoneElement(null)).toBe(true)
    expect(isNoneElement(undefined)).toBe(true)
    expect(isNoneElement("")).toBe(false)

    expect(isTextElement("a")).toBe(true)
    expect(isTextElement(0)).toBe(true)
    expect(isTextElement(false)).toBe(false)

    expect(isDef(0)).toBe(true)
    expect(isDef(null)).toBe(false)
    expect(isDef(undefined)).toBe(false)

    expect(isObjectElement({ label: "x" } as unknown as React.ReactNode)).toBe(true)
    expect(isObjectElement((() => null) as unknown as React.ReactNode)).toBe(true)
    expect(isObjectElement(<div />)).toBe(false)
    expect(isObjectElement([])).toBe(false)
    expect(isObjectElement(null)).toBe(false)
  })

  it("matches element type by identity or displayName suffix safely", () => {
    function Target() {
      return null
    }
    Target.displayName = "Backdrop"

    function Wrapped() {
      return null
    }
    Wrapped.displayName = "StyledBackdrop"

    function NamedUndefined() {
      return null
    }
    NamedUndefined.displayName = "undefined"

    function Unnamed() {
      return null
    }

    function EmptyNamed() {
      return null
    }
    EmptyNamed.displayName = ""

    expect(isElementOf(<Target />, Target)).toBe(true)
    expect(isElementOf(<Wrapped />, Target)).toBe(true)
    expect(isElementOf(<Wrapped />, Unnamed)).toBe(false)
    expect(isElementOf(<Wrapped />, undefined)).toBe(false)
    expect(isElementOf(<NamedUndefined />, Unnamed)).toBe(false)
    expect(isElementOf(<EmptyNamed />, Target)).toBe(false)
    expect(isElementOf(<Wrapped />, EmptyNamed)).toBe(true)
    expect(isElementOf("text", Target)).toBe(false)
  })
})
