---
title: Stepper 步进器
description: Taroify 步进器支持整数与小数、范围校正、长按和异步校验，可组合输入框与加减按钮。
---

# Stepper 步进器

### 介绍

步进器由增加按钮、减少按钮和输入框组成，用于在一定范围内输入、调整数字。

### 引入

```tsx
import { Stepper } from "@taroify/core"
```

## 代码演示

### 基础用法

```tsx
<Stepper />
```

### 步长设置

通过 `step` 属性设置每次点击增加或减少按钮时变化的值，默认为 `1`。

```tsx
<Stepper step={2} />
```

### 限制输入范围

通过 `min` 和 `max` 属性限制输入值的范围。

```tsx
<Stepper min={5} max={8} />
```

### 禁用状态

通过设置 `disabled` 属性来禁用步进器，禁用状态下无法点击按钮或修改输入框。

```tsx
<Stepper disabled />
```

### 禁用输入框

通过设置 `Stepper.Input` 组件的 `disabled` 属性来禁用输入框，此时按钮仍然可以点击。

```tsx
<Stepper>
  <Stepper.Button />
  <Stepper.Input disabled />
  <Stepper.Button />
</Stepper>
```

### 小数步长与固定精度 <Tag tag="v1.1.0" />

默认按整数处理。设置 `integer={false}` 可以使用小数步长，设置 `decimalLength` 可以固定显示位数。正数位数会保留尾零，例如 `2.50`。显式设置 `integer` 时先取整数，再补足显示位数。

```tsx
<Stepper integer={false} step={0.1} />
<Stepper decimalLength={2} step={0.25} />
<Stepper integer decimalLength={2} />
```

旧属性 `precision` 已废弃，可直接换成 `decimalLength`。同时传入时以 `decimalLength` 为准，包括 `0`。

### 空值与越界输入 <Tag tag="v1.1.0" />

默认允许清空，输入过程中可以暂留小数点，失焦时再提交。设置 `allowEmpty={false}` 后，清空提交时会将零按当前范围校正。设置 `autoFixed={false}` 可以保留手动输入的越界值，供表单展示校验提示。加减按钮始终遵守上下限。

```tsx
<Stepper defaultValue="" placeholder="请输入数量" />
<Stepper min={1} max={10} allowEmpty={false} />
<Stepper min={1} max={10} autoFixed={false} />
```

`min`、`max` 或精度改变使当前值发生校正时，组件会触发一次 `onChange`。受控用法请通过 `onChange` 更新 `value`。例如限购量从 10 降到 5，当前数量为 8 时会收到 5。配置校正直接生效。

### 异步变更 <Tag tag="v1.1.0" />

按钮和输入框失焦提交前均会调用 `beforeChange`。返回 `true` 或 Promise 解析为 `true` 时提交。返回 `false`、抛错或 Promise 拒绝时保留原值。校验期间重复操作会被忽略。受控值或数值规则变化后，旧的校验结果失效。

```tsx
// checkStock 由业务提供，返回 Promise<boolean>
<Stepper beforeChange={(quantity) => checkStock(Number(quantity))} />
```

### 只显示加号 <Tag tag="v1.1.0" />

给按钮显式设置方向可以独立使用加号或减号。原有的两个无方向按钮仍按先减后加排列。

```tsx
<Stepper onPlus={() => console.log("数量已增加")}>
  <Stepper.Button type="increase" />
</Stepper>
```

### 自定义大小

通过 `Stepper.Input` 组件的 `width` 属性设置输入框宽度，通过 `size` 属性设置按钮大小和输入框高度。

```tsx
<Stepper size="32">
  <Stepper.Button />
  <Stepper.Input disabled width="40" />
  <Stepper.Button />
</Stepper>
```

### 圆角风格

将 `shape` 设置为 `circular` 来展示圆角风格的步进器。

```tsx
<Stepper shape="circular" size="22" />
```

## API

### Stepper Props

| 参数         | 说明                                    | 类型               | 默认值    |
| ------------ | --------------------------------------- | ------------------ | --------- |
| defaultValue | 默认输入的值                            | _number \| string_ | -         |
| value        | 当前输入的值                            | _number \| string_ | -         |
| min | 最小值，TypeScript 支持字符串参数 <Tag tag="v1.1.0" /> | _number \| string_ | `1` |
| max | 最大值，TypeScript 支持字符串参数 <Tag tag="v1.1.0" /> | _number \| string_ | - |
| step | 每次点击时改变的步长，TypeScript 支持字符串参数 <Tag tag="v1.1.0" /> | _number \| string_ | `1` |
| size         | 按钮大小以及输入框高度，默认单位为 `px` | _number \| string_ | `28px`    |
| integer <Tag tag="v1.1.0" /> | 是否只允许整数。默认按整数处理，正数精度时默认允许小数 | _boolean_ | 按精度推断 |
| decimalLength <Tag tag="v1.1.0" /> | 固定小数位数，支持 0 到 100 | _number \| string_ | - |
| precision | 已废弃，请使用 `decimalLength` <Tag tag="v1.1.0" /> | _number \| string_ | - |
| allowEmpty <Tag tag="v1.1.0" /> | 允许提交空字符串 | _boolean_ | `true` |
| autoFixed <Tag tag="v1.1.0" /> | 将手输或受控值校正到当前范围 | _boolean_ | `true` |
| beforeChange <Tag tag="v1.1.0" /> | 校验用户提交的候选值 | _(value: number \| string) => boolean \| Promise&lt;boolean&gt;_ | - |
| shape | 可选 `square`、`rounded`、`circular` | _string_ | `rounded` |
| placeholder <Tag tag="v1.1.0" /> | 输入框占位提示文字 | _string_ | - |
| disabled | 禁用步进器 | _boolean_ | `false` |
| longPress | 长按按钮时连续增减 | _boolean_ | `true` |
| ariaLabel <Tag tag="v1.1.0" /> | 步进器的无障碍名称，同时作为输入框的默认名称 | _string_ | - |

### Stepper.Input Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| width | 输入框宽度，默认单位为 px | _number \| string_ | `32px` |
| disabled | 禁用输入框 | _boolean_ | `false` |
| cursor | 指定聚焦时的光标位置 | _number_ | - |
| placeholder <Tag tag="v1.1.0" /> | 覆盖 Stepper 的占位提示 | _string_ | - |
| ariaLabel <Tag tag="v1.1.0" /> | 输入框的无障碍名称 | _string_ | - |

### Stepper.Button Props

| 参数 | 说明 | 类型 | 默认值 |
| --- | --- | --- | --- |
| type <Tag tag="v1.1.0" /> | 按钮方向，可选 `increase`、`decrease`。省略时依次填入空余的减号和加号位置 | _string_ | - |
| disabled | 禁用此按钮 | _boolean_ | `false` |
| ariaLabel <Tag tag="v1.1.0" /> | 按钮的无障碍名称 | _string_ | 增加或减少 |

### Events

| 事件名 | 说明 | 回调参数 |
| --- | --- | --- |
| onChange | 值提交时触发，也会在配置变化导致数值校正时触发 <Tag tag="v1.1.0" />。固定正数小数位时返回字符串，清空时返回空字符串，其余返回数字 | _value: number \| string_ |
| onPlus <Tag tag="v1.1.0" /> | 加号或键盘增加操作成功提交时触发，每步一次 | - |
| onMinus <Tag tag="v1.1.0" /> | 减号或键盘减少操作成功提交时触发，每步一次 | - |
| onOverlimit <Tag tag="v1.1.0" /> | 尝试使用已达边界或被禁用的按钮时触发 | _direction: "increase" \| "decrease"_ |
| onInput <Tag tag="v1.1.0" /> | 每次编辑时触发，可通过 event.detail.value 读取本次输入的原始文本 | _event_ |
| onFocus <Tag tag="v1.1.0" /> | 输入框获得焦点时触发 | _event_ |
| onBlur <Tag tag="v1.1.0" /> | 输入框失去焦点时触发 | _event_ |

`onInput`、`onFocus` 和 `onBlur` 也可直接绑定到 `Stepper.Input`。

### H5 键盘操作与无障碍 <Tag tag="v1.1.0" />

H5 上可用 Tab 聚焦可用按钮，按 Enter 或空格执行加减。输入框支持上、下方向键，读屏软件可读取其名称、当前值和范围。

### 按钮方向类型 <Tag tag="v1.1.0" />

```tsx
import type { StepperActionType } from "@taroify/core/stepper"
```

## 主题定制

### 样式变量

组件提供了下列 CSS 变量，可用于自定义样式，使用方法请参考 [ConfigProvider](/components/config-provider/) 组件。

| 名称                                                | 默认值                                        | 描述 |
| --------------------------------------------------- | --------------------------------------------- | ---- |
| --stepper-active-background-color                   | _#e8e8e8_                                     | -    |
| --stepper-background-color                          | _var(--active-color)_                         | -    |
| --stepper-input-width                               | _32px \* $hd_                                 | -    |
| --stepper-input-height                              | _28px \* $hd_                                 | -    |
| --stepper-input-margin                              | _0 2px \* $hd_                                | -    |
| --stepper-input-font-size                           | _var(--font-size-md)_                         | -    |
| --stepper-input-line-height                         | _normal_                                      | -    |
| --stepper-input-color                               | _var(--text-color)_                           | -    |
| --stepper-input-background-color                    | _var(--stepper-background-color)_             | -    |
| --stepper-input-disabled-color                      | _var(--gray-5)_                               | -    |
| --stepper-input-disabled-background-color           | _var(--active-color)_                         | -    |
| --stepper-button-icon-color                         | _var(--text-color)_                           | -    |
| --stepper-button-disabled-color                     | _var(--gray-5)_                               | -    |
| --stepper-button-disabled-background-color          | _var(--background-color)_                     | -    |
| --stepper-rounded-button-border-radius              | _var(--border-radius-md)_                     | -    |
| --stepper-rounded-decrease-button-border-radius     | _var(--stepper-rounded-button-border-radius)_ | -    |
| --stepper-rounded-increase-button-border-radius     | _var(--stepper-rounded-button-border-radius)_ | -    |
| --stepper-circular-decrease-button-color            | _var(--danger-color)_                         | -    |
| --stepper-circular-decrease-button-background-color | _var(--white)_                                | -    |
| --stepper-circular-decrease-button-border-color     | _var(--danger-color)_                         | -    |
| --stepper-circular-increase-button-color            | _var(--white)_                                | -    |
| --stepper-circular-increase-button-background-color | _var(--blue, $blue)_                          | -    |
