---
date: 2026-12-23
tags: [Python]
summary: "两个列表看起来一样，为什么一个改了，另一个有时跟着变、有时不变？用 8 段示范和 20 道练习，从变量绑定讲到类型转换，再写出能保留有效零值的表单校验。"
---

# 第 1 天 · 变量、对象与数据类型

<script setup>
import { ref } from "vue";

const step = ref(0);
const lines = ["a = b = [1]", "b.append(2)", "b = [1, 2]"];
const explanations = [
  "只创建了一个列表，a 和 b 都指向它。",
  "原列表多了一个 2，通过 a 和 b 都能看到。",
  "b 指向新列表。两个列表内容相同，身份不同。",
];
</script>

`a` 和 `b` 打印出来都是 `[1, 2]`。如果接下来执行 `b.append(3)`，`a` 会跟着变吗？试着点一下第二行和第三行，看看列表之间的关系发生了什么变化。

<div class="py-binding">
  <div class="py-binding-grid">
    <div class="py-steps" role="group" aria-label="选择执行到哪一行">
      <button v-for="(line, i) in lines" :key="line" type="button" :aria-pressed="step === i" @click="step = i">
        <span>{{ i + 1 }}</span>{{ line }}
      </button>
    </div>
    <svg viewBox="0 0 262 116" aria-hidden="true">
      <defs>
        <marker id="py-list-arrow" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0 0L6 3L0 6Z" fill="var(--cyan)" />
        </marker>
      </defs>
      <text x="15" y="33">a</text>
      <text x="15" y="97">b</text>
      <g fill="none" stroke="var(--cyan)" stroke-width="2" marker-end="url(#py-list-arrow)">
        <path :d="step === 2 ? 'M35 26 H124' : 'M35 26 C80 26 78 49 124 49'" />
        <path :d="step === 2 ? 'M35 90 H124' : 'M35 90 C80 90 78 67 124 67'" />
      </g>
      <g :transform="step === 2 ? 'translate(0 0)' : 'translate(0 32)'">
        <rect x="132" y="5" width="125" height="42" rx="7" />
        <text x="194" y="33">{{ step === 0 ? '[1]' : '[1, 2]' }}</text>
      </g>
      <g v-if="step === 2">
        <rect x="132" y="69" width="125" height="42" rx="7" />
        <text x="194" y="97">[1, 2]</text>
      </g>
    </svg>
  </div>
  <div class="py-result" aria-live="polite">
    <span>a == b → True</span>
    <span>a is b → {{ step === 2 ? 'False' : 'True' }}</span>
    <div>{{ explanations[step] }}</div>
  </div>
</div>

上一篇[《Python 运行机制与作用域》](./RuntimeAndScope)讲了变量名在哪里可见。这一篇接着看名字指向什么对象，以及怎样判断对象的值和类型。

示例使用 CPython 3.12。下面有 8 段示范和 20 道选题，每道题独立运行。可以先预测结果，再展开解析。题号沿用原练习，1.4.1 和 1.4.2 共用一组题。

## 一分钟速览

| 主题 | 记住这一点 |
|---|---|
| [变量与引用](#binding) | `b = a` 共享对象。`b.append(2)` 改列表，`b = []` 让它指向新列表。 |
| [比较与身份](#identity) | `==` 判断值是否相等，`is` 判断是不是同一个对象。判断空值用 `is None`。 |
| [赋值与解包](#unpacking) | 先算右侧，再从左到右赋值。`*middle` 收到的总是列表。 |
| [数据类型](#data-types) | `100`、`100.0`、`"100"` 看起来接近，类型和支持的运算却不同。 |
| [数字与精度](#precision) | Python 的 `int` 能精确表示大整数。转成 `float` 或 JS 的 `Number` 后可能丢失精度。 |
| [真值与空值](#truth) | `0` 可以表示确认不停机，`None` 表示尚未填写。`if not minutes` 会把两者都拦住。 |
| [类型检查](#type-checks) | `type` 看实际类型，`isinstance` 也认子类，`issubclass` 看类之间的继承关系。 |
| [类型转换](#conversions) | 先分清输入，再决定怎么转。`int(9.99)` 得到 `9`，`int("9.99")` 会报错。 |
| [年龄校验](#age-check) | 先区分未填和空串，再处理类型、转换和范围，最后输出结果。 |

## 1.3　变量与引用 {#binding}

**读一行赋值，先看等号左边写的是什么。** `a = …` 把名字绑定到运算结果。`a[0] = …` 则通过 `a` 找到列表，修改其中一个位置。`b = a` 让 `b` 和 `a` 指向同一对象，不会复制列表。

| 概念 | 怎么观察 | 记忆点 |
|---|---|---|
| 身份 | `id(a)` | 对象存活期间，身份保持不变。 |
| 类型 | `type(a)` | 类型属于对象，决定对象支持哪些操作。 |
| 值 | `print(a)` | 可以观察当前内容。打印结果相同的对象，身份可能不同。 |

**不可变对象**包括整数、浮点数、布尔值、字符串和元组。`n = n + 1` 先求和，再让 `n` 指向结果。**可变对象**包括列表、字典和集合。`items.append(x)` 可以改变原列表的内容。

**JS 对照**　`items.append(x)` 与数组的 `push(x)` 都会追加元素。JS 的 `push` 返回新长度，Python 的 `append` 返回 `None`。如果写成 `items = items.append(x)`，名字 `items` 最后就指向了 `None`。

### 课堂示范　打印结果一样，指向也一样吗？

```python
a = [1]
b = a
b.append(2)
print(a, b)

b = [1, 2]
print(a, b)
print(a == b, a is b)
```

**输出**

```text
[1, 2] [1, 2]
[1, 2] [1, 2]
True False
```

**解析**　左边的两个名字最初都指向列表 A。追加后，A 变成 `[1, 2]`。再执行 `b = [1, 2]`，新列表 B 和 A 打印出来一样，但修改 B 已经不会影响 A。

### 第 4 题　三个名字先指向同一个列表，后来谁离开了？

```python
a = [1, 2, 3]
b = a
c = b

b.append(4)
c = [7, 8, 9]
a.append(5)

print(a)
print(b)
print(c)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
[1, 2, 3, 4, 5]
[1, 2, 3, 4, 5]
[7, 8, 9]
```

**解析**　给两个列表分别取代号 A 和 B，追踪时就不用记内存地址。

| 执行到这里 | 名字的指向 | 列表发生的变化 |
|---|---|---|
| `c = b` | `a`、`b`、`c` 都指向 A | 只有一个列表 A。 |
| `b.append(4)` | 指向不变 | A 多了一个 4。 |
| `c = [7, 8, 9]` | `c` 单独指向 B | A 保持原样。 |
| `a.append(5)` | `a` 和 `b` 仍指向 A | A 又多了一个 5，B 没变。 |

如果把最后一行修改操作换成 `c.append(5)`，只有第三个输出会带上这个 5。判断影响范围时，看执行那一刻有哪些名字指向被修改的列表。

</details>

### 第 5 题　改列表元素和重新赋值有什么区别？

```python
a = [1, 2, 3]
b = a

a[0] = 100
b[1] = 200

a = [4, 5, 6]

b.append(300)

print(a)
print(b)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
[4, 5, 6]
[100, 200, 3, 300]
```

**解析**

1. `a[0]` 和 `b[1]` 改的是同一个列表的两个位置，原列表变成 `[100, 200, 3]`。
2. `a = [4, 5, 6]` 新建列表并重新绑定 `a`。旧列表依然可以通过 `b` 访问。
3. `b.append(300)` 只改旧列表。所以第一行输出没有 300，第二行保留了之前两次下标赋值的结果。

</details>

## 1.3.1　比较与身份 {#identity}

**`==` 问两个对象按各自类型的规则是否相等，`is` 问它们是否为同一对象。** 对两个同时存在的对象，`a is b` 与 `id(a) == id(b)` 的判断结果相同。

| 要比较什么 | 推荐写法 | 原因 |
|---|---|---|
| 数字、字符串的值 | `a == b` | 即使值相同，对象也未必相同。 |
| 两个列表的内容 | `a == b` | 比较长度和对应位置的元素。 |
| 两个名字是否共享对象 | `a is b` | 直接比较对象身份。 |
| 是否缺失 | `a is None` | `None` 是单例，身份比较不调用自定义的 `__eq__`。 |

**JS 对照**　对两个数组，JS 的 `===` 比较对象身份。Python 的两个独立列表也可以满足 `==`。注意 `1 == True` 在 Python 中为真，不能用它证明两个值的类型一样。

**面试要点**　CPython 3.12 会复用一部分小整数对象，编译时也可能复用同一段代码里的常量。因此即使两个 `10000` 恰好有相同身份，也不能靠 `is` 判断整数值是否相等。

### 课堂示范　两个独立列表和一个共享名字

```python
a = [1, 2]
b = [1, 2]
c = a

print(a == b, a is b)
print(a == c, a is c)
```

**输出**

```text
True False
True True
```

**解析**　两次执行列表表达式，分别创建了 `a` 和 `b` 指向的列表。第三个名字 `c` 直接绑定到 `a` 已有的列表。比较时先判断内容，再判断身份。

### 第 3 题　先比较、后追加，顺序怎样影响结果？

```python
a = [1, 2]
b = a

b = [1, 2]

print(a == b)
print(a is b)

b.append(3)

print(a)
print(b)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
True
False
[1, 2]
[1, 2, 3]
```

**解析**　关键在于**比较发生在追加之前**。

- 刚执行完 `b = a`，两个名字指向同一个列表，内容和身份都相同。
- 执行 `b = [1, 2]` 后，两个列表各自独立，但此时元素仍然相同。两次比较依次得到 `True` 和 `False`。
- 等到 `b.append(3)` 执行后，内容才不同。如果将前两个 `print` 移到追加操作后，两次比较才都是 `False`。

</details>

### 第 5 题　三个名字打印的内容一样，哪些共享对象？

```python
a = [1, 2]
b = [1, 2]
c = a

b.append(3)
c.append(3)

print(a)
print(b)
print(c)

print(a == b)
print(a is b)
print(b == c)
print(b is c)
print(a is c)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
[1, 2, 3]
[1, 2, 3]
[1, 2, 3]
True
False
True
False
True
```

**解析**　从头到尾只有两个列表。`b.append(3)` 改了其中一个，`c.append(3)` 改了另一个。`a` 跟着 `c` 看到了变化。两个列表现在恰好拥有相同的元素，所以两次 `==` 都为真。三次身份比较中，只有 `a is c` 为真。

</details>

## 1.3.2　赋值与解包 {#unpacking}

**先算完整个右侧，再从左到右处理左侧目标。** 这个顺序既能解释交换变量，也能解释为什么下标有时会变。

| 写法 | 执行方式 |
|---|---|
| `a = b = []` | 右侧只创建一次，两个名字共享列表。 |
| `a, b = [], []` | 右侧有两个列表表达式，各自创建独立列表。 |
| `a, b = b, a` | 在改变绑定前就读出了两个原值。 |
| `a, b = [1, 2]` | 按顺序把元素交给两个目标。元素不足或过多都会引发 `ValueError`。 |
| `first, *rest = [1]` | `first` 得到 1，剩余元素组成空列表 `[]`。 |

**JS 对照**　JS 数组解构中，剩余元素必须放在末尾。Python 的星号目标可以位于开头、中间或末尾，同一层最多一个。JS 解构缺少元素时可以得到 `undefined`，Python 普通解包要求数量匹配。

### 课堂示范　先求右侧，再给左侧目标赋值

```python
first, *middle, last = "Python"
print(first, middle, last)

items = [0, 1, 2]
i = 0
i, items[i] = 1, 100
print(i, items)
```

**输出**

```text
P ['y', 't', 'h', 'o'] n
1 [0, 100, 2]
```

**解析**　`*middle` 得到一个列表。第二段先给 `i` 赋值，再根据新的 `i` 修改对应位置。两种语法的执行顺序在后面的两道原题中分别展开。

### 第 4 题　解包字符串，中间的 b 是什么类型？

```python
a, *b, c = "Python"

print(a)
print(b)
print(c)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
P
['y', 't', 'h', 'o']
n
```

**解析**　先给两端各留一个字符。`a` 取到 `"P"`，`c` 取到 `"n"`，`*b` 将中间四个元素收集成列表。原输入是字符串，解包后 `b` 仍然是列表。若需要字符串 `"ytho"`，可以用 `"".join(b)`，作用类似 JS 的 `b.join("")`。

</details>

### 第 7 题　交换 a 和 b 时，c 会一起交换吗？

```python
a = [1, 2]
b = [3, 4]
c = a

a, b = b, a

a.append(5)
b.append(6)

print(a)
print(b)
print(c)

print(a is c)
print(b is c)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
[3, 4, 5]
[1, 2, 6]
[1, 2, 6]
False
True
```

**解析**

1. 交换前，`a` 和 `c` 指向列表 A，`b` 指向列表 B。
2. 右侧 `b, a` 先读出 B 和 A。左侧只给 `a`、`b` 重新赋值。`c` 没有参与，仍然指向 A。
3. 交换后，`a` 给 B 追加 5，`b` 给 A 追加 6。`c` 自然也能看到 6。此时 `b is c` 成立。

</details>

### 面试题 2　左侧下标什么时候计算？

```python
a = [0, 1, 2]
i = 0

i, a[i] = 1, 100

print(i)
print(a)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
1
[0, 100, 2]
```

**解析**　先算出右侧的 `1` 和 `100`，接着把 `1` 赋给 `i`。轮到 `a[i]` 时才读取下标，所以修改的是 `a[1]`。如果把左侧下标提前算成 0，就会错误地预测第一个元素被改掉。

</details>

## 1.4.1　数据类型 {#data-types}

**类型跟着对象走。** 同一个变量可以先绑定整数，再绑定字符串。执行运算时，Python 会根据当时的对象类型决定如何处理。`"100"` 和 `100` 即使打印出来一样，支持的操作也有区别。

| 类型 | 常见写法 | 用途和特点 |
|---|---|---|
| `int`、`float` | `100`、`3.14` | 整数与浮点数，可以参与混合数值运算。 |
| `bool` | `True`、`False` | 布尔值，首字母大写。 |
| `str` | `"100"` | 不可变文本。`"1" + "2"` 得到 `"12"`。 |
| `list`、`tuple` | `[1, 2]`、`(1, 2)` | 都按位置保存元素。列表可以替换元素，元组的元素绑定固定。 |
| `dict` | `{"name": "Tom"}` | 按键取值。空字典写作 `{}`。 |
| `set` | `{1, 2}` | 保存不重复的元素。空集合写作 `set()`。 |
| `NoneType` | `None` | 表示缺失，可以作为已经赋给变量的值。 |

**JS 对照**　JS 的 `"100" + 20` 得到字符串 `"10020"`。Python 在这里会抛出 `TypeError`。如果要计算总数，就先转成整数。如果要拼接文本，就先把数字转成字符串。

### 课堂示范　同一个名字先放数字，再放文本

```python
a = 100
print(type(a))
a = "100"
print(type(a))
print(a * 2)
```

**输出**

```text
<class 'int'>
<class 'str'>
100100
```

**解析**　`a` 先绑定整数，再绑定字符串。执行最后一行时，`* 2` 按照当前的字符串类型重复文本。

### 第 1 题　从写法判断类型

题目要求判断下面五个变量的类型。

```python
a = 100
b = 100.0
c = 1e2
d = 0x64
e = 1_000
```

<details class="py-solution custom-block">
<summary>查看答案与解析</summary>

| 变量 | 类型 | 值 | 判断依据 |
|---|---|---|---|
| `a` | `int` | `100` | 十进制整数字面量。 |
| `b` | `float` | `100.0` | 写了小数点，小数部分为零也不改变类型。 |
| `c` | `float` | `100.0` | `1e2` 表示 1 乘 10 的二次方。科学计数法得到浮点数。 |
| `d` | `int` | `100` | `0x` 表示十六进制，6 × 16 + 4 = 100。 |
| `e` | `int` | `1000` | 下划线只方便读数，不改变类型和值。 |

这五行只赋值，因此脚本不会自动输出。可以用 `print(type(c), c)` 查看，结果为 `<class 'float'> 100.0`。同理，`0b1010`、`0o12` 和 `0xA` 都是整数 10。

</details>

### 第 2 题　数值相等，类型一定相同吗？

```python
a = 100
b = 100.0

print(a == b)
print(a is b)
print(type(a) == type(b))
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
True
False
False
```

**解析**　第一行允许整数和浮点数按数值比较。第二行比较对象身份，一个对象不可能同时具有这两个不同的实际类型。第三行比较 `int` 和 `float` 两个类型对象，结果也为假。

在 JS 中，`typeof 100` 和 `typeof 100.0` 都得到 `"number"`。写 Python 时，需要分别考虑整数字面量和浮点数字面量。

</details>

## 1.4.2　数字与精度 {#precision}

**先确认精度是在什么时候丢失的。** Python 整数支持任意精度，实际大小受资源限制。在本文的运行环境中，Python 的 `float` 和 JS 的 `Number` 都用双精度浮点数表示，能保留 53 位二进制有效数字。

- **长 ID** 要求每一位都准确。后端可以直接发送字符串，避免前端把它解析成普通数字。
- **近似量** 可以依据实际允许的误差用 `math.isclose` 比较。接近零时尤其要考虑绝对误差。
- **十进制金额** 可以用字符串传输，Python 用 `Decimal("19.99")` 计算，MySQL 用 `DECIMAL` 保存。也可以统一以分为单位存整数，前后端约定好精度和舍入规则。

### 课堂示范　同一个比较，换种表示会怎样？

```python
a = 2 ** 53
b = a + 1
print(a == b)
print(float(a) == float(b))

import math
from decimal import Decimal

print(0.1 + 0.2)
print(math.isclose(0.1 + 0.2, 0.3))
print(Decimal("0.1") + Decimal("0.2"))
```

**输出**

```text
False
True
0.30000000000000004
True
0.3
```

**解析**　前两个结果揭示整数转浮点数的精度损失。后面三行分别观察二进制浮点结果、容差比较和十进制运算。`Decimal` 从字符串读取十进制值，可以避开先转换成二进制浮点数时产生的误差。

### 第 4 题　相邻的大整数转成 float 后还能区分吗？

```python
a = 9007199254740992
b = 9007199254740993

print(a == b)

a = float(a)
b = float(b)

print(a == b)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
False
True
```

**解析**　第一次比较时，两个整数都精确保存，差值是 1。转换后，看这三个相邻整数分别落在什么位置。

| 原始整数 | 转成 float 后的值 |
|---|---|
| `9007199254740992` | `9007199254740992.0` |
| `9007199254740993` | `9007199254740992.0` |
| `9007199254740994` | `9007199254740994.0` |

从 `2 ** 53` 起，在紧接着的这段范围里，相邻双精度数之间相差 2。中间那个奇数恰好处在两个可表示数的正中，默认采用“就近舍入，正中取偶”，这里选中较小的那个数。于是 `a` 和 `b` 转换后相等。**超过最大安全整数后，有些整数仍然精确，有些会发生舍入。**

</details>

### 第 5 题　0.1 加 0.2 到底多了多少？

```python
a = 0.1 + 0.2
b = 0.3

print(a == b)
print(a > b)
print(a - b)
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
False
True
5.551115123125783e-17
```

**解析**　`0.1`、`0.2`、`0.3` 在二进制浮点数中只能近似存储。把结果都格式化到小数点后 20 位，差异就容易看见了。

| 表达式 | 显示结果 |
|---|---|
| `format(a, ".20f")` | `0.30000000000000004441` |
| `format(b, ".20f")` | `0.29999999999999998890` |

所以 `a` 比 `b` 略大，第三个输出是正数。`e-17` 表示乘以 10 的负 17 次方。允许误差时，`math.isclose(a, b)` 在这里为真。按十进制相加时，`Decimal("0.1") + Decimal("0.2")` 得到精确的 `Decimal("0.3")`。前者需要导入 `math`，后者使用 `from decimal import Decimal`。

**接口里的同一问题**　例如，长 ID 是 `1894567890123456789`。若 JSON 中它是一个数字，普通 `JSON.parse` 会在解析时舍入，JS 默认打印为 `1894567890123456800`。这时再调用 `String` 已经晚了。后端从一开始就发送 `{"id":"1894567890123456789"}`，前端再声明 `id: string`，即可保留原始各位。TypeScript 的接口定义本身不会转换运行时数据。

</details>

## 1.4.3　真值与空值 {#truth}

**判断一个条件是否成立、判断两个值是否相等、判断是否为同一对象，是三件不同的事。** 写表单校验前先确认，业务是要排除所有假值，还是只排除缺失值。

| 输入 | `bool(x)` | `x is None` | 判断依据 |
|---|---|---|---|
| `None` | `False` | `True` | 变量已经有值，指向空值对象。 |
| `False`、`0`、`0.0` | `False` | `False` | 都是假值，但有各自的含义。 |
| `""`、`[]`、`{}` | `False` | `False` | 文本或容器为空。 |
| `" "`、`"0"`、`"False"` | `True` | `False` | 至少含一个字符。 |
| `[False]`、`[None]`、`[[]]` | `True` | `False` | 外层列表都有一个元素。 |

**JS 对照**　JS 的空数组和空对象都是真值。Python 可以用 `if items` 检查普通列表非空。还要区分名字从未定义、局部变量尚未获得值、变量已绑定到 `None` 三种情况，前两种读取可能报错，最后一种能正常读取。

### 课堂示范　停机时间填 0，应该提示补填吗？

```python
for minutes in (None, 0, 120):
    print(minutes, not minutes,
          minutes is None)

print(bool("False"), bool([]),
      bool([False]))
```

**输出**

```text
None True True
0 True False
120 False False
True False True
```

**解析**　前三行的三列依次是原值、真值取反、是否为空值。`0` 和 `None` 的第二列相同，第三列不同。只拦截没填写的情况，就看第三列。最后一行比较了非空文本、空列表和装有一个假值的列表。

### 第 4 题　0、False 和 None 怎么区分？

```python
a = 0

if not a:
    print("A")

if a is None:
    print("B")

if a == False:
    print("C")

if a is False:
    print("D")
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
A
C
```

**解析**　这里有四个独立的 `if`，每个条件都会单独判断。

| 条件 | 结果 | 原因 |
|---|---|---|
| `not a` | 真 | 整数零是假值，取反后成立。 |
| `a is None` | 假 | 整数零和 `None` 是不同对象。 |
| `a == False` | 真 | `bool` 是 `int` 的子类，数值比较中 `False` 等于 0。 |
| `a is False` | 假 | 一个是整数对象，一个是布尔对象。 |

这里使用 `== False` 是为了观察比较规则。日常直接检查假值时写 `if not a`，只检查布尔假时写 `if a is False`。

</details>

### 第 6 题　文本 false 会让哪些条件成立？

```python
value = "false"

if value:
    print("A")

if bool(value) == False:
    print("B")

if value == "false":
    print("C")

if value is False:
    print("D")
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
A
C
```

**解析**　`bool` 检查字符串是否为空，不理解单词的含义。非空文本让 A 成立、B 不成立。C 逐字符比较，内容一致。D 检查身份，字符串与布尔对象 `False` 的身份不同。

**停机时间的实际例子**　`None` 代表还没填，`0` 代表确认不停机。检查未填写用 `minutes is None`。展示建议值时，`minutes or 30` 会覆盖有效的零，`30 if minutes is None else minutes` 才会保留它。对应到 TypeScript，输入可声明为 `number | null`，默认值用 `minutes ?? 30`。组件清空后若返回空字符串，先统一处理这个状态。

</details>

## 1.4.4　类型检查 {#type-checks}

**分清对象的类型和类的父类。** 先看表达式中传进来的是 `dog` 这个实例，还是 `Dog` 这个类对象。

| 想知道什么 | 写法 | 判断范围 |
|---|---|---|
| 实际类型是什么 | `type(x)` | 返回类型对象。判断严格类型时写 `type(x) is int`。 |
| 对象是否属于这一类 | `isinstance(x, A)` | A 以及 A 的子类的实例都算。 |
| 类之间有无继承关系 | `issubclass(B, A)` | B 继承 A，或者 B 就是 A 本身，结果都为真。 |

**JS 对照**　JS 的 `typeof 100` 返回字符串 `"number"`。Python 的 `type(100)` 返回可以继续传给其他函数的类对象 `int`。对普通自定义类，`isinstance(dog, Animal)` 与 JS 的 `dog instanceof Animal` 有相似之处。

### 课堂示范　四组对照，先读实例再读类

```python
class Animal:
    pass

class Dog(Animal):
    pass

dog = Dog()

print(type(dog) is Dog,
      type(Dog) is type)
print(isinstance(dog, Animal),
      isinstance(Dog, Animal))
print(issubclass(Dog, Animal))
print(type(True) is int,
      isinstance(True, int))
```

**输出**

```text
True True
True False
True
False True
```

**解析**　前两行比较 `dog` 与 `Dog`，同一个单词的大小写代表不同对象。第三行检查继承，第四行则说明实际类型相同和满足某个基类的实例检查是不同的条件。

### 第 5 题　把 int 传给 type，得到什么？

```python
a = 100

print(type(a))
print(type(int))
print(type(type(a)))

print(isinstance(a, object))
print(isinstance(int, type))
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
<class 'int'>
<class 'type'>
<class 'type'>
True
True
```

**解析**　先把嵌套调用拆成两步。第一步 `type(a)` 得到 `int`。第二步把这个结果作为参数，再求一次 `type`，因此 `type(type(a))` 和 `type(int)` 是同一个问题。

| 传入的对象 | 得到的类型 | 如何理解 |
|---|---|---|
| `100` | `int` | 数字 100 是一个整数实例。 |
| `int` | `type` | 内置类 `int` 本身也是一个对象。 |
| `type` | `type` | `type` 自己也是 `type` 的实例。 |

最后两行可以分别从两种关系判断。`int` 继承自 `object`，因此 `100` 也是 `object` 的实例。类对象 `int` 的类型为 `type`，因此 `isinstance(int, type)` 为真。

</details>

### 补充题 3　Dog 的类型和 Dog 的父类为什么不同？

```python
class Animal:
    pass

class Dog(Animal):
    pass

dog = Dog()

print(type(dog) is Dog)
print(type(Dog) is Animal)
print(type(Dog) is type)

print(isinstance(dog, Animal))
print(isinstance(Dog, Animal))

print(issubclass(Dog, Animal))
print(issubclass(Dog, object))
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
True
False
True
True
False
True
True
```

**解析**　把实例和继承分两条线看。

- **实例关系**　`dog` 的类型是 `Dog`，而 `Dog` 这个类对象的类型是默认元类 `type`。所以前三行依次得到真、假、真。
- **检查实例**　`dog` 是一只狗，也是动物。`Dog` 本身是定义狗的类对象，所以第四行成立，第五行不成立。
- **继承关系**　`Dog` 继承 `Animal`，`Animal` 最终继承 `object`。所以最后两行都成立。

用同样的思路可以理解 `issubclass(bool, int)` 和 `isinstance(bool, type)` 为什么可以同时为真。前者检查继承，后者检查类对象自身的类型。

</details>

### 独立编码题　允许非负整数和浮点数，排除布尔值

题目要求保留有效的 0，拒绝负数、布尔值、字符串、空值和列表。可以先检查输入的实际类型，再检查数值范围。

```python
price = 19.99

if (type(price) in (int, float)
        and price >= 0):
    print("校验通过")
else:
    print("校验失败")
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
校验通过
```

**解析**

1. `type(price) in (int, float)` 只接受这两种内置类型。`True` 的实际类型是 `bool`，即使它属于 `int` 的子类也无法通过。
2. `and` 有短路行为。若接到 `None` 或 `"100"`，左侧已经为假，不会再拿它们和数字 0 比大小。
3. `>= 0` 保留零，排除负数。把两边的顺序交换，面对不支持大小比较的输入时就可能触发 `TypeError`。

| 测试输入 | 结果 |
|---|---|
| `100`、`19.99`、`0` | 校验通过 |
| `-1`、`True`、`False` | 校验失败 |
| `"100"`、`None`、`[]` | 校验失败 |

这个例子只检查类型和范围。实际金额计算的精度要求见 1.4.2。

</details>

## 1.4.5　类型转换 {#conversions}

**显式转换**由代码指定目标类型，例如 `int("28")`。**隐式转换**出现在部分运算里，例如 `10 + 2.5` 得到浮点数 `12.5`，参与运算的原变量仍可保持原类型。

| 写法 | 得到的值 | 关键区别 |
|---|---|---|
| `int(9.99)`、`int(-9.99)` | `9`、`-9` | 向零截断，负数时与向下取整不同。 |
| `float("1e2")` | `100.0` | 按浮点数字符串解析。 |
| `str(False)` | `"False"` | 得到非空字符串。 |
| `bool("0")`、`bool(0)` | `True`、`False` | 前者判断文本是否为空，后者判断数值是否为零。 |
| `"100" * 3` | `"100100100"` | 字符串和整数相乘会重复文本。 |

**JS 对照**　`parseInt("123abc", 10)` 可以读出前缀 `123`，Python 的 `int("123abc")` 会抛出 `ValueError`。当输入属于年龄、时长或数量时，要先确认接口允许哪些格式。

### 课堂示范　把文本转成数字，还是把数字转成文本？

```python
print(int(9.99), int(-9.99))
print(int("28"), float("1e2"))
print("10" + str(2), int("10") + 2)
print(10 + 2.5)
```

**输出**

```text
9 -9
28 100.0
102 12
12.5
```

**解析**　第三行的两个参数分别得到字符串 `"102"` 和整数 `12`。从 `print` 的外观未必看得出区别，需要确认时调用 `type()`。最后一行展示了混合数值运算。

### 第 3 题　None 转成字符串后，真值会变吗？

```python
a = None
b = str(a)
c = bool(b)

print(a == b)
print(a is b)
print(b)
print(c)
print(type(c))
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
False
False
None
True
<class 'bool'>
```

**解析**　`a` 是空值对象，`b` 是四个字符组成的字符串 `"None"`。两者的值与身份都不同。`print(b)` 打印字符串内容时不会带上引号，所以看上去和 `print(a)` 一样。`b` 有字符，`bool(b)` 自然得到布尔值 `True`。

如果调试时只看打印结果，容易把两者混在一起。把 `type(a)` 和 `type(b)` 一起打印，就能看到 `NoneType` 与 `str` 的区别。

</details>

### 第 4 题　哪些转换会报错，报哪种错？

下面六行分别执行。出错的行不会影响其他行。

```python
int("100")
int("100.0")
int(float("100.0"))
float(None)
int([])
float("abc")
```

<details class="py-solution custom-block">
<summary>查看答案与解析</summary>

| 表达式 | 返回值或异常 | 执行过程 |
|---|---|---|
| `int("100")` | `100` | 字符串符合整数格式。 |
| `int("100.0")` | `ValueError` | 字符串里的小数点不符合整数文本格式。 |
| `int(float("100.0"))` | `100` | 内层先得到浮点数，外层再向零截断。 |
| `float(None)` | `TypeError` | 空值对象不能直接转换为浮点数。 |
| `int([])` | `TypeError` | 列表不支持这种整数转换。 |
| `float("abc")` | `ValueError` | 接受字符串输入，但文本内容无法解析成数字。 |

这里列的是表达式求值结果。保存为脚本时需要用 `print` 才能看到返回值。区分这两类错误时，先看转换函数是否支持该输入类型，再看实际内容是否符合格式。对于只接受整数文本的输入框，`int(float(text))` 还会截掉小数部分，因此不能用它替代格式校验。

</details>

### 第 5 题　从文本 0 出发，两条转换路径有什么差别？

```python
a = "0"
b = int(a)
c = bool(a)
d = bool(b)

print(a == b)
print(b == d)
print(c == d)
print(type(c))
print(int(c) + int(d))
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
False
True
False
<class 'bool'>
1
```

**解析**

- `a` 是字符串 `"0"`，`b` 是整数 `0`，两者不相等。
- 直接判断非空字符串得到 `c = True`。先转整数再判断得到 `d = False`。
- `b == d` 比较整数 0 和布尔假，数值相等。`c == d` 比较布尔真和布尔假，结果为假。
- `c` 的类型是 `bool`。最后一行把两个布尔值转成整数，计算 `1 + 0`，得到 1。

</details>

## 实践　年龄校验 {#age-check}

**先分清输入状态，再谈转换。** 表单里的空值、空字符串、整数零各有不同含义。若先无条件转换为数字，可能丢掉业务需要区分的状态。

### 独立编码题　保留 0，区分未填写、格式错误和超出范围

年龄可以是内置整数，也可以是整数字符串，范围为 0～150 岁。未填写和空字符串分别给出提示。把范围判断单独写成函数，两个分支就能共用同一套规则。

```python
def print_age(x):
    if 0 <= x <= 150:
        print(x)
    else:
        print("年龄不合法")


age = "28"

if age is None:
    print("年龄未填写")
elif age == "":
    print("年龄不能为空")
elif type(age) is int:
    print_age(age)
elif type(age) is str:
    try:
        int_age = int(age)
    except ValueError:
        print("年龄不合法")
    else:
        print_age(int_age)
else:
    print("年龄不合法")
```

<details class="py-solution custom-block">
<summary>查看输出与解析</summary>

**输出**

```text
28
```

**解析**　把输入分成几条互斥的路径，顺着一个值走到底。

| 输入 | 经过的分支 | 结果 |
|---|---|---|
| `None` | 直接命中 `age is None` | 年龄未填写 |
| `""` | 单独判断空字符串 | 年龄不能为空 |
| `"0"`、`"28"`、`"150"` | 转成整数，再检查闭区间 | 分别打印 0、28、150 |
| `"-1"`、`"151"` | 转换成功，范围检查失败 | 年龄不合法 |
| `28` | 已经是内置整数，直接传给函数 | 28 |
| `"abc"`、`"28.5"` | `int` 抛出 `ValueError`，进入 `except` | 年龄不合法 |
| `False`、`28.0` | 类型不符合要求，进入最后的 `else` | 年龄不合法 |

**沿着 `"28"` 走一遍**

1. 它不等于空串，也没有命中空值或整数分支，所以进入字符串分支。
2. `try` 里只执行转换。得到 `int_age = 28` 后，执行与 `except` 同级的 `else`，调用 `print_age(int_age)`。
3. `0 <= 28 <= 150` 成立，输出 28。如果输入本身就是整数，前面的分支直接传 `age`，不能拿另一个分支里才会创建的 `int_age` 来调用函数。

**从 JS 切换到 Python 时的三个提醒**

- Python 写 `elif 条件:` 和 `else:`。冒号后接缩进块，普通函数调用 `print_age(age)` 末尾不加冒号。
- `age is None` 检查输入本身。`type(age)` 返回类型对象，不能直接拿它与空值做身份比较。
- Python 支持链式比较 `0 <= x <= 150`。JS 要明确写成 `x >= 0 && x <= 150`，否则第一次比较得到的布尔值会参与下一次比较。

**校验范围**　这里让 `int` 决定哪些字符串可以解析。它接受前后空白和正负号。如果产品要求只能输入十进制数字字符，还要单独约定格式规则。

</details>

<style>
.py-binding {
  padding: 20px;
  margin: 22px 0;
  border: 1px solid var(--line-strong);
  border-radius: 10px;
  background: var(--bg-1);
}
.py-binding-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  align-items: center;
}
.py-steps { display: grid; gap: 6px; }
.py-steps button {
  padding: 8px 12px;
  text-align: left;
  border-radius: 5px;
  color: var(--text-0);
  background: var(--bg-2);
  font: 16px/1.5 var(--jet, monospace);
  white-space: nowrap;
}
.py-steps button span { margin-right: 14px; opacity: .7; }
.py-steps button:hover { box-shadow: inset 0 0 0 1px var(--cyan); }
.py-steps button[aria-pressed="true"] { background: var(--neon-yellow); color: var(--bg-0); }
.py-binding svg { width: 100%; max-width: 300px; margin: auto; }
.py-binding rect { stroke: var(--cyan); fill: var(--bg-2); }
.py-binding text { fill: var(--text-0); font: 20px var(--jet, monospace); text-anchor: middle; }
.py-result {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 20px;
  border-top: 1px solid var(--line-strong);
  padding-top: 14px;
  margin-top: 14px;
  font-size: 15px;
}
.py-result span { color: var(--cyan); font-family: var(--jet, monospace); }
.vp-doc .py-solution { border-left-color: var(--cyan); }
.vp-doc .py-solution > summary { cursor: pointer; color: var(--cyan); }
.vp-doc .py-solution[open] > summary { margin-bottom: 14px; }
@media (max-width: 600px) {
  .py-binding { padding: 12px; }
  .py-binding-grid { gap: 6px; grid-template-columns: auto minmax(0, 1fr); }
  .py-steps button { font-size: 13px; padding: 8px; }
  .py-steps button span { margin-right: 7px; }
  .py-binding text { font-size: 24px; }
  .py-result { font-size: 14px; gap: 6px 12px; }
  .vp-doc:has(.py-binding) table { display: block; max-width: 100%; }
  .vp-doc:has(.py-binding) :is(th,td) { min-width: 6em; overflow-wrap: normal; }
  .vp-doc:has(.py-binding) td code { white-space: nowrap; }
  .vp-doc .py-solution { padding: 12px; }
}
</style>
