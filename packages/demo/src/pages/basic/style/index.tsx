import { Cell, Transition } from "@taroify/core"
import { TransitionName } from "@taroify/core/transition"
import { View } from "@tarojs/components"
import classNames from "classnames"
import { useState } from "react"
import Block from "../../../components/block"
import Page from "../../../components/page"
import "./index.scss"

export default function TransitionDemo() {
  const [name, setName] = useState<TransitionName>(TransitionName.Fade)
  const [state, setState] = useState(false)

  function toggleTransition(newName: TransitionName) {
    setName(newName)
    setState(!state)
  }

  return (
    <Page title="内置样式" className="style-demo">
      <Block variant="card" title="文字省略">
        <View className={classNames("taroify-ellipsis", "ellipsis-text")}>
          这是一段最多显示一行的文字，后面的内容会省略省略省略
        </View>
        <View className={classNames("taroify-ellipsis--l2", "ellipsis-text")}>
          这是一段最多显示两行的文字，后面的内容会省略。这是一段最多显示两行的文字，后面的内容会省略。这是一段最多显示两行的文字，后面的内容会省略。
        </View>
      </Block>
      <Block variant="card" title="1px 边框">
        <View className={classNames("taroify-hairline--top", "hairline-line")} />
      </Block>
      <Block variant="card" title="动画">
        <Cell clickable title="Fade" isLink onClick={() => toggleTransition(TransitionName.Fade)} />
        <Cell
          clickable
          title="Slide Up"
          isLink
          onClick={() => toggleTransition(TransitionName.SlideUp)}
        />
        <Cell
          clickable
          title="Slide Down"
          isLink
          onClick={() => toggleTransition(TransitionName.SlideDown)}
        />
        <Cell
          clickable
          title="Slide Left"
          isLink
          onClick={() => toggleTransition(TransitionName.SlideLeft)}
        />
        <Cell
          clickable
          title="Slide Right"
          isLink
          onClick={() => toggleTransition(TransitionName.SlideRight)}
        />
        <Transition in={state} name={name} onEntered={() => setState(false)}>
          <View className="animate-block" />
        </Transition>
      </Block>
    </Page>
  )
}
