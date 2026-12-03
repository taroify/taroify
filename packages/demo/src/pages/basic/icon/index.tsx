import { Badge, Flex, Notify, Tabs } from "@taroify/core"
import { inBrowser } from "@taroify/core/utils/base"
import { CartOutlined, ChatOutlined, FireOutlined, Icon } from "@taroify/icons"
import names from "@taroify/icons/van/names"
import { View } from "@tarojs/components"
import * as _ from "lodash"
import { useState } from "react"
import Block from "../../../components/block"
import Page from "../../../components/page"
import "./index.scss"

// from https://30secondsofcode.org
function copyToClipboard(str: string) {
  const el = document.createElement("textarea")
  el.value = str
  el.setAttribute("readonly", "")
  el.style.position = "absolute"
  el.style.left = "-9999px"
  document.body.appendChild(el)

  const selection = document.getSelection()

  if (!selection) {
    return
  }

  const selected = selection.rangeCount > 0 ? selection.getRangeAt(0) : false

  el.select()
  document.execCommand("copy")
  document.body.removeChild(el)

  if (selected) {
    selection.removeAllRanges()
    selection.addRange(selected)
  }
}

function convertIconComponentName(name: string) {
  return _.upperFirst(_.camelCase(name.replace(/-o$/, "-outlined")))
}

interface VanIconProps {
  name: string

  onClick?(name: string): void
}

function VanIcon(props: VanIconProps) {
  const { name, onClick } = props
  const iconName = convertIconComponentName(name)
  return (
    <Flex.Item span={6} onClick={() => onClick?.(iconName)}>
      <Icon name={name} />
      <View className="icon-name">{iconName}</View>
    </Flex.Item>
  )
}

export default function IconDemo() {
  const [tab, setTab] = useState(0)
  const [open, setOpen] = useState(false)
  const [notify, setNotify] = useState("")

  function copyIcon(name: string) {
    if (inBrowser) {
      copyToClipboard(`<${name} />`)
      setNotify(`复制成功：<${name} />`)
      setOpen(true)
    }
  }

  return (
    <Page title="Icon 图标" className="icon-demo">
      <Notify
        className="icon-demo-notify"
        duration={1500}
        color="success"
        open={open}
        onClose={setOpen}
      >
        {notify}
      </Notify>
      <Tabs value={tab} lazyRender={false} onChange={setTab}>
        <Tabs.TabPane title="用法示例">
          <Block title="基础用法">
            <Flex>
              <Flex.Item span={6}>
                <ChatOutlined />
              </Flex.Item>
              <Flex.Item span={6}>
                <Icon name="chat-o" />
              </Flex.Item>
            </Flex>
          </Block>
          <Block title="徽标提示">
            <Flex>
              <Flex.Item span={6}>
                <Badge dot>
                  <ChatOutlined />
                </Badge>
              </Flex.Item>
              <Flex.Item span={6}>
                <Badge content="9">
                  <ChatOutlined />
                </Badge>
              </Flex.Item>
              <Flex.Item span={6}>
                <Badge content={100} max={99}>
                  <ChatOutlined />
                </Badge>
              </Flex.Item>
            </Flex>
          </Block>
          <Block title="图标颜色">
            <Flex>
              <Flex.Item span={6}>
                <CartOutlined style={{ color: "#1989fa" }} />
              </Flex.Item>
              <Flex.Item span={6}>
                <FireOutlined style={{ color: "#ee0a24" }} />
              </Flex.Item>
            </Flex>
          </Block>
          <Block title="图标大小">
            <Flex>
              <Flex.Item span={6}>
                <ChatOutlined size="40" />
              </Flex.Item>
              <Flex.Item span={6}>
                <ChatOutlined size="3rem" />
              </Flex.Item>
            </Flex>
          </Block>
          {/* <Block title="自定义图标">
            <Flex>
              <Flex.Item span={6}>
                <Icon name="0-square" classPrefix="bi" size="40" />
              </Flex.Item>
              <Flex.Item span={6}>
                <Icon name="0-square" classPrefix="bi" size="3rem" />
              </Flex.Item>
            </Flex>
          </Block> */}
        </Tabs.TabPane>
        <Tabs.TabPane title="基础图标">
          <Flex wrap="wrap">
            {
              //
              _.map(names.basic, (name) => (
                <VanIcon key={name} name={name} onClick={copyIcon} />
              ))
            }
          </Flex>
        </Tabs.TabPane>
        <Tabs.TabPane title="线框风格">
          <Flex wrap="wrap">
            {
              //
              _.map(names.outlined, (name) => (
                <VanIcon key={name} name={name} onClick={copyIcon} />
              ))
            }
          </Flex>
        </Tabs.TabPane>
        <Tabs.TabPane title="实底风格">
          <Flex wrap="wrap">
            {
              //
              _.map(names.filled, (name) => (
                <VanIcon key={name} name={name} onClick={copyIcon} />
              ))
            }
          </Flex>
        </Tabs.TabPane>
      </Tabs>
    </Page>
  )
}
