import { Children as ReactChildren, type ReactNode } from "react"
import { isObjectElement } from "./validate"

function isObjectChildren(children?: ReactNode): children is ReactNode[] {
  if (!Array.isArray(children)) {
    return false
  }
  return isObjectElement(children[0])
}

function forEachChildren(
  children: ReactNode | ReactNode[],
  fn: (child: ReactNode, index: number) => void,
) {
  if (isObjectChildren(children)) {
    for (let index = 0; index < children.length; index++) {
      fn(children[index], index)
    }
    return
  }
  return ReactChildren.forEach(children, fn)
}

function mapChildren<T, C extends ReactNode>(
  children: C | C[],
  fn: (child: C, index: number) => T,
): C extends null | undefined ? C : Array<Exclude<T, boolean | null | undefined>> {
  if (isObjectChildren(children)) {
    return Array.from(children as C[], (child, index) => fn(child, index)) as C extends
      | null
      | undefined
      ? C
      : Array<Exclude<T, boolean | null | undefined>>
  }
  return ReactChildren.map(children, fn) as C extends null | undefined
    ? C
    : Array<Exclude<T, boolean | null | undefined>>
}

const Children = {
  toArray: ReactChildren.toArray,
  forEach: forEachChildren,
  map: mapChildren,
}

export default Children
