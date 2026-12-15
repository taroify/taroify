function enumerableKeys(value: object) {
  return Reflect.ownKeys(value).filter((key) =>
    Object.prototype.propertyIsEnumerable.call(value, key),
  )
}

// Selection values can include nested objects. Compare their contents before emitting a change.
export function isEqualValue(a: any, b: any, parents?: WeakMap<object, object>): boolean {
  if (a === b || (Number.isNaN(a) && Number.isNaN(b))) {
    return true
  }
  if (a === null || b === null || typeof a !== "object" || typeof b !== "object") {
    return false
  }
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b)) {
    return false
  }
  if (a instanceof Date) {
    return Object.is(a.getTime(), b.getTime())
  }
  if (a instanceof RegExp) {
    return a.source === b.source && a.flags === b.flags
  }
  if (parents?.has(a)) {
    return parents.get(a) === b
  }

  const stack = parents ?? new WeakMap<object, object>()
  stack.set(a, b)
  let equal: boolean
  if (Array.isArray(a)) {
    equal = a.length === b.length
    for (let i = 0; equal && i < a.length; i++) {
      equal = isEqualValue(a[i], b[i], stack)
    }
  } else if (a instanceof Map || a instanceof Set) {
    const remaining = Array.from(b)
    equal = a.size === b.size
    for (const entry of a) {
      const index = remaining.findIndex((other) => isEqualValue(entry, other, stack))
      if (index === -1) {
        equal = false
        break
      }
      remaining.splice(index, 1)
    }
  } else {
    const keys = enumerableKeys(a)
    equal =
      keys.length === enumerableKeys(b).length &&
      keys.every(
        (key) =>
          Object.prototype.propertyIsEnumerable.call(b, key) && isEqualValue(a[key], b[key], stack),
      )
  }
  stack.delete(a)
  return equal
}
