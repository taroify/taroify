import { Cell, Switch } from "@taroify/core"
import { Text } from "@tarojs/components"
import Taro from "@tarojs/taro"
import * as React from "react"
import Block from "../../../components/block"
import Page from "../../../components/page"
import "./index.scss"

function AsyncSwitch() {
  const [checked, setChecked] = React.useState(false)
  const [loading, setLoading] = React.useState(false)

  async function confirmChange(next: boolean) {
    setLoading(true)
    try {
      const { confirm } = await Taro.showModal({
        title: "消息通知",
        content: next ? "开启消息通知？" : "关闭消息通知？",
      })
      if (confirm) setChecked(next)
    } catch {
      Taro.showToast({ title: "未能确认，请重试", icon: "none" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <Switch ariaLabel="消息通知" checked={checked} loading={loading} onChange={confirmChange} />
  )
}

export default function SwitchDemo() {
  const [basicChecked, setBasicChecked] = React.useState(false)
  const [status, setStatus] = React.useState<"Y" | "N">("N")

  return (
    <Page title="Switch 开关" className="switch-demo">
      <Block title="基础用法">
        <Switch ariaLabel="基础开关" checked={basicChecked} onChange={setBasicChecked} />
      </Block>
      <Block title="禁用状态">
        <Switch ariaLabel="禁用开关" checked={basicChecked} disabled />
      </Block>
      <Block title="加载状态">
        <Switch ariaLabel="加载中的开关" checked={basicChecked} loading />
      </Block>
      <Block title="自定义大小">
        <Switch ariaLabel="小尺寸开关" size="24" />
      </Block>
      <Block title="自定义颜色">
        <Switch
          ariaLabel="自定义颜色"
          activeColor="#ee0a24"
          inactiveColor="#dcdee0"
          defaultChecked
        />
      </Block>
      <Block title="自定义开关值">
        <Switch
          ariaLabel="订阅"
          activeValue="Y"
          inactiveValue="N"
          checked={status}
          onChange={setStatus}
        />
        <Text className="switch-value">当前值 {status}</Text>
      </Block>
      <Block title="自定义滑块和轨道">
        <Switch
          ariaLabel="提醒"
          className="switch-with-content"
          renderNode={({ checked }) => <Text>{checked ? "✓" : "×"}</Text>}
          renderBackground={({ checked }) => (
            <Text className={checked ? "switch-track-on" : "switch-track-off"}>
              {checked ? "开" : "关"}
            </Text>
          )}
        />
      </Block>
      <Block title="异步确认">
        <AsyncSwitch />
      </Block>
      <Block title="搭配单元格使用" className="switch-with-cell">
        <Cell align="center" title="消息通知" extra={<Switch ariaLabel="消息通知" size="24" />} />
      </Block>
    </Page>
  )
}
