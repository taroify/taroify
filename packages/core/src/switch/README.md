# Switch 开关

### 介绍

用于在打开和关闭状态之间进行切换。

### 引入

```tsx
import { Switch } from "@taroify/core"
```

## 代码演示

### 基础用法

使用 `defaultChecked` 设置非受控开关的初始值，或使用 `checked` 和 `onChange` 由父组件管理状态。

```tsx
function NotificationSwitch() {
  const [checked, setChecked] = useState(false)
  return <Switch ariaLabel="消息通知" checked={checked} onChange={setChecked} />
}
```

### 禁用状态

`disabled` 会阻止状态切换。H5 上，禁用的开关会跳过 Tab 聚焦。

```tsx
<Switch disabled />
```

### 加载状态

`loading` 会在滑块内显示加载图标，并阻止状态切换。

```tsx
<Switch loading />
```

### 自定义大小

通过 `size` 自定义开关的大小。

```tsx
<Switch size="24" />
```

### 自定义开关值 <Tag tag="v1.1.0" />

`activeValue` 和 `inactiveValue` 分别指定打开和关闭对应的值。组件用严格相等判断当前值是否等于 `activeValue`。请使用两个不同的值。省略其中一侧时，该侧沿用默认布尔值。

```tsx
function SubscriptionSwitch() {
  const [status, setStatus] = useState<"Y" | "N">("N")
  return <Switch ariaLabel="订阅" activeValue="Y" inactiveValue="N" checked={status} onChange={setStatus} />
}
```

在表单中，通过 `Form` 的 `defaultValues` 初始化字段。提交时，字段保留对应值的类型，包括数值 `0`。

```tsx
<Form defaultValues={{ notifications: 0 }}>
  <Field name="notifications" label="消息通知">
    <Switch ariaLabel="消息通知" activeValue={1} inactiveValue={0} />
  </Field>
</Form>
```

### 自定义颜色

多个开关共用配色时，可以通过 CSS 变量设置主题。

```tsx
<Switch className="custom-color" />
```

```scss
.custom-color {
  --switch-background-color: #dcdee0;
  --switch-checked-color: #ee0a24;
}
```

### 颜色属性 <Tag tag="v1.1.0" />

用 `activeColor` 和 `inactiveColor` 设置单个开关的打开和关闭颜色。加载图标跟随当前状态的颜色。

```tsx
<Switch activeColor="#ee0a24" inactiveColor="#dcdee0" />
```

### 自定义滑块和轨道 <Tag tag="v1.1.0" />

`renderNode` 和 `renderBackground` 都接收布尔状态 `checked`，受控和非受控开关均可使用。加载期间滑块显示加载图标，轨道继续显示自定义内容。

```tsx
<Switch
  ariaLabel="提醒"
  renderNode={({ checked }) => <Text>{checked ? "✓" : "×"}</Text>}
  renderBackground={({ checked }) => (
    <Text style={{ position: "absolute", [checked ? "left" : "right"]: 4, top: "25%", fontSize: 12 }}>
      {checked ? "开" : "关"}
    </Text>
  )}
/>
```

### 异步控制

在受控模式下，`onChange` 提供目标值。下面的示例在保存成功后更新 `checked`。请求期间显示加载状态，失败时保留原值并提示重试。

```tsx
function NotificationSwitch({ save }: { save: (enabled: boolean) => Promise<void> }) {
  const [checked, setChecked] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleChange(next: boolean) {
    setLoading(true)
    try {
      await save(next)
      setChecked(next)
    } catch {
      Taro.showToast({ title: "保存失败，请重试", icon: "none" })
    } finally {
      setLoading(false)
    }
  }

  return <Switch ariaLabel="消息通知" checked={checked} loading={loading} onChange={handleChange} />
}
```

### 搭配单元格使用

```tsx
<Cell align="center" title="消息通知" extra={<Switch ariaLabel="消息通知" size="24" />} />
```

### H5 键盘操作与无障碍 <Tag tag="v1.1.0" />

用 Tab 聚焦开关，按空格切换。读屏软件可读取开关名称及当前开关状态。用 `ariaLabel` 描述开关用途，也可以用 `aria-labelledby` 引用页面上已有的标题。

## API

### Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| defaultChecked | 非受控开关的初始值，支持自定义开关值 <Tag tag="v1.1.0" /> | 当前开关的值类型 | 初始关闭 |
| checked | 受控开关的当前值，支持自定义开关值 <Tag tag="v1.1.0" /> | 当前开关的值类型 | - |
| activeValue <Tag tag="v1.1.0" /> | 打开时对应的值 | _boolean \| string \| number_ | `true` |
| inactiveValue <Tag tag="v1.1.0" /> | 关闭时对应的值 | _boolean \| string \| number_ | `false` |
| loading | 是否显示加载状态 | _boolean_ | `false` |
| disabled | 是否禁用 | _boolean_ | `false` |
| size | 开关尺寸，默认单位为 px | _number \| string_ | `30px` |
| activeColor <Tag tag="v1.1.0" /> | 打开时的背景色和加载图标颜色 | _string_ | - |
| inactiveColor <Tag tag="v1.1.0" /> | 关闭时的背景色和加载图标颜色 | _string_ | - |
| renderNode <Tag tag="v1.1.0" /> | 渲染滑块内容 | _(state: SwitchRenderProps) => ReactNode_ | - |
| renderBackground <Tag tag="v1.1.0" /> | 渲染轨道内容 | _(state: SwitchRenderProps) => ReactNode_ | - |
| ariaLabel | 开关的无障碍名称，H5 支持 `ariaLabel` 和 `aria-label` <Tag tag="v1.1.0" /> | _string_ | H5 为「开关」 |
| aria-labelledby <Tag tag="v1.1.0" /> | H5 上用作无障碍名称的元素 ID | _string_ | - |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| onChange | 用户请求切换时触发，参数为目标状态对应的值 | 默认 _boolean_，自定义时为两种值的联合类型 <Tag tag="v1.1.0" /> |
| onClick | 点击根节点时触发，含禁用和加载状态 | _ITouchEvent_ |
| onKeyDown <Tag tag="v1.1.0" /> | H5 上按下按键时触发，调用 `event.preventDefault()` 可阻止本次空格切换 | _React.KeyboardEvent&lt;HTMLElement&gt;_ |

### 类型定义 <Tag tag="v1.1.0" />

```tsx
import type { SwitchProps, SwitchRenderProps, SwitchThemeVars, SwitchValue } from "@taroify/core"
```

## 主题定制

### 样式变量

组件提供下列 CSS 变量，可通过 [ConfigProvider](/components/config-provider/) 统一配置。`$hd` 是编译样式时使用的尺寸倍率。

| 名称 | 默认值 | 描述 |
| --- | --- | --- |
| --switch-size | `30px * $hd` | 基准尺寸 |
| --switch-font-size | `var(--switch-size)` | 用于计算 em 尺寸 |
| --switch-width | `calc(1.8em + 4px * $hd)` | 轨道宽度 |
| --switch-height | `calc(1em + 4px * $hd)` | 轨道高度 |
| --switch-border | `0` | 边框 |
| --switch-background-color | `rgba(120, 120, 128, .16)` | 关闭时的背景色 |
| --switch-transition-duration | `var(--animation-duration-base)` | 切换动画时长 |
| --switch-node-size | `1em` | 滑块基准尺寸 |
| --switch-node-width | `var(--switch-node-size)` | 滑块宽度 |
| --switch-node-height | `var(--switch-node-size)` | 滑块高度 |
| --switch-node-translate-x | `calc(var(--switch-width) - var(--switch-node-size) - 4px * $hd)` | 打开时的水平位移距离 |
| --switch-node-background-color | `var(--white)` | 滑块背景色 |
| --switch-node-box-shadow | `0 3px * $hd 1px * $hd 0 rgba(0, 0, 0, .05)` | 滑块阴影 |
| --switch-checked-color | `var(--primary-color)` | 打开时的主题色 |
| --switch-checked-background-color | `var(--switch-checked-color)` | 打开时的背景色 |
| --switch-loading-color | `var(--switch-checked-color)` | 打开时的加载图标颜色 |
| --switch-disabled-opacity | `var(--disabled-opacity)` | 禁用时的透明度 |
