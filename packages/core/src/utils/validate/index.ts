import {
  isValidElement,
  type JSXElementConstructor,
  type ReactElement,
  type ReactNode,
} from "react"

export function isPlainObject(val: unknown): val is Record<PropertyKey, any> {
  if (val === null || typeof val !== "object") {
    return false
  }
  if (Object.prototype.toString.call(val) !== "[object Object]") {
    return false
  }
  const proto = Object.getPrototypeOf(val)
  if (proto === null) {
    return true
  }
  let baseProto = proto
  while (Object.getPrototypeOf(baseProto) !== null) {
    baseProto = Object.getPrototypeOf(baseProto)
  }
  return proto === baseProto
}

export function isNoneElement(node: ReactNode) {
  return node === undefined || node === null
}

export function isTextElement(node: ReactNode) {
  return typeof node === "number" || typeof node === "string"
}

export function isObjectElement(node?: ReactNode) {
  return (
    !isValidElement(node) &&
    node !== null &&
    (typeof node === "object" || typeof node === "function") &&
    !Array.isArray(node)
  )
}

export function isElementOf(node?: ReactNode, type?: JSXElementConstructor<any>) {
  if (isValidElement(node)) {
    const element = node as ReactElement
    if (element.type === type) {
      return true
    }

    if (typeof element.type === "function") {
      const displayName = (element.type as { displayName?: unknown }).displayName
      const targetDisplayName = (type as { displayName?: unknown } | undefined)?.displayName
      if (
        typeof displayName === "string" &&
        displayName.length > 0 &&
        typeof targetDisplayName === "string" &&
        displayName.endsWith(targetDisplayName)
      ) {
        return true
      }
    }
  }
  return false
}

export function isDef<T>(val: T): val is NonNullable<T> {
  return val !== undefined && val !== null
}
