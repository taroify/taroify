import classNames from "classnames"
import { cloneElement, isValidElement, type ReactElement, type ReactNode } from "react"
import { ICON_TYPE, type IconProps } from "../shared"

export function isIconElement(node?: ReactNode): boolean {
  // Is`t not ReactElement
  if (!isValidElement(node)) {
    return false
  }
  const { type } = node as ReactElement
  return (
    (typeof type === "function" || (typeof type === "object" && type !== null)) && ICON_TYPE in type
  )
}

export function cloneIconElement(node: ReactNode, props: IconProps): ReactNode {
  if (!isIconElement(node)) {
    return isValidElement(node) ? cloneElement(node, props) : node
  }
  const { className, ...restProps } = props
  const element = node as ReactElement
  const { props: oldProps } = element
  const newProps: IconProps = {
    ...oldProps,
    className: classNames(oldProps.className, className),
    ...restProps,
  }
  return cloneElement(element, newProps)
}
