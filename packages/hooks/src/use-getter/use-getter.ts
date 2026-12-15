import { useMemo } from "react"

export default function useGetter<T>(state?: T | (() => T)) {
  return useMemo(() => {
    if (typeof state === "function") {
      return state as () => T
    }
    return () => state
  }, [state])
}
