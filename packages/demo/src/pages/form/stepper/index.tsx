import { Cell, Stepper } from "@taroify/core"
import * as React from "react"
import Block from "../../../components/block"
import Page from "../../../components/page"
import "./index.scss"

export default function StepperDemo() {
  const [quantity, setQuantity] = React.useState<number | string>(0)
  return (
    <Page title="Stepper 步进器" className="stepper-demo">
      <Block variant="card">
        <Cell title="基本用法">
          <Stepper />
        </Cell>
        <Cell title="步长设置">
          <Stepper step={2} />
        </Cell>
        <Cell title="限制输入范围">
          <Stepper min={5} max={8} />
        </Cell>
        <Cell title="禁用状态">
          <Stepper disabled />
        </Cell>
        <Cell title="禁用输入框">
          <Stepper>
            <Stepper.Button />
            <Stepper.Input disabled />
            <Stepper.Button />
          </Stepper>
        </Cell>
        <Cell title="小数步长">
          <Stepper integer={false} step={0.1} />
        </Cell>
        <Cell title="固定小数位数">
          <Stepper decimalLength={2} step={0.25} />
        </Cell>
        <Cell title={`只显示加号（数量 ${quantity}）`}>
          <Stepper min={0} value={quantity} onChange={setQuantity}>
            <Stepper.Button type="increase" />
          </Stepper>
        </Cell>
        <Cell align="center" title="自定义大小">
          <Stepper size="32">
            <Stepper.Button />
            <Stepper.Input disabled width="40" />
            <Stepper.Button />
          </Stepper>
        </Cell>
        <Cell title="圆角风格">
          <Stepper shape="circular" size="22" />
        </Cell>
      </Block>
    </Page>
  )
}
