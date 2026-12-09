import * as React from "react"
import Children from "../children"

describe("Children utils", () => {
  it("iterates and maps arrays of plain objects without ReactChildren errors", () => {
    const items = [{ value: "a" }, { value: "b" }] as unknown as React.ReactNode[]
    const visited: Array<[unknown, number]> = []

    Children.forEach(items, (child, index) => {
      visited.push([child, index])
    })

    expect(visited).toEqual([
      [{ value: "a" }, 0],
      [{ value: "b" }, 1],
    ])
    expect(
      Children.map(
        items,
        (child, index) => `${(child as unknown as { value: string }).value}:${index}`,
      ),
    ).toEqual(["a:0", "b:1"])
  })

  it("delegates ReactElement children to React.Children", () => {
    const elements = [<span key="1">one</span>, null, <span key="2">two</span>]
    const texts = Children.map(elements, (child) =>
      React.isValidElement<{ children?: string }>(child) ? child.props.children : null,
    )
    expect(texts).toEqual(["one", "two"])
  })
})
