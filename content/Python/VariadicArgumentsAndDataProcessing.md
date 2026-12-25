---
date: 2026-12-25
tags: [Python]
summary: "从 *args、**kwargs 和类型注解讲到 lambda、迭代器与排序。用知识库检索和对话历史两道练习，理解参数绑定、边界值与列表共享。"
---

# Python 可变参数、类型注解与数据处理

`sorted(a)` 没有修改原列表，为什么再执行 `list(a)` 却得到 `[]`？同一份聊天记录，为什么调用方看见四条，函数却只返回两条？

上一篇[《Python 字符串、条件判断与函数参数》](./StringsConditionsAndFunctions#sharing)讲了函数参数与对象共享。这次先看 `*args`、`**kwargs` 怎么接收参数，再追踪一个迭代器和一份聊天记录，最后用知识库检索和对话历史管理两道题检验这些规则。

## 一分钟速览

| 想解决的问题 | Python 写法 | 关键点 |
|---|---|---|
| [接收数量不定的位置参数](#unpacking) | `def f(*args)` | 函数里得到元组 |
| [接收额外的关键字参数](#unpacking) | `def f(**kwargs)` | 函数里得到字典 |
| [把现有数据传给函数](#binding) | `f(*args, **options)` | 展开位置和名称，同一形参只能绑定一次 |
| [要求调用者写明参数名](#keyword-only) | `def f(data, *, limit=3)` | `limit` 只能按名称传入 |
| [表达允许空值](#hints) | `age: int \| None` | 能否省略由默认值决定 |
| [逐个变换或筛选](#lambda) | `map(fn, data)`、`filter(fn, data)` | 函数在前，数据在后。结果按需产生 |
| [按字段排序](#search) | `sorted(docs, key=lambda d: d["score"], reverse=True)` | `key` 提取排序依据，结果是新列表 |
| [取排名靠前或时间最近的记录](#history) | `ranked[:k]`、`history[-k:]` | 先确定排列顺序，尾部切片要单独处理 `k == 0` |

示例使用 CPython 3.12。12 段 Python 代码都可以独立运行。先预测结果，再展开输出与解析。两道综合题也可以先读题，自己写完再对照参考实现。

## 1.7.4　可变参数与解包 {#unpacking}

### 先分清星号写在定义处还是调用处

读到 `*`，先看它在 `def` 里还是在调用表达式里。**定义时收集，调用时展开。** 单独出现的 `*` 则用来划分参数的传入方式。

| 写法 | 作用 | 函数内部看到什么 |
|---|---|---|
| `def f(a, *args)` | 收集剩余的位置参数 | `args` 是元组，没有额外参数时是 `()` |
| `def f(a, **kwargs)` | 收集未被其他形参接收的关键字参数 | `kwargs` 是字典，没有额外参数时是 `{}` |
| `def f(a, *, city)` | 规定 `city` 必须按名称传入 | `city` 的值，星号本身不保存数据 |
| `f(*items)` | 依次展开可迭代对象中的元素 | 一系列位置参数 |
| `f(**options)` | 把映射中的键值对展开 | 一系列关键字参数，键必须是字符串 |

`args` 和 `kwargs` 是命名惯例。写成 `*prices`、`**options` 也可以，具体业务里用这些名字往往更好读。

### 练习 1　四个位置参数和两个关键字参数分别去了哪里？

```python
def inspect_args(a, b, *args, **kwargs):
    print(a, b)
    print(args, type(args))
    print(kwargs, type(kwargs))

inspect_args(1, 2, 3, 4, name="Python", age=20)
```

::: details 查看输出与解析

**输出**

```text
1 2
(3, 4) <class 'tuple'>
{'name': 'Python', 'age': 20} <class 'dict'>
```

**解析**　`1` 和 `2` 已经分别绑定给 `a`、`b`。剩下的 `3`、`4` 被收进元组。签名里没有单独声明 `name` 和 `age`，它们就进入 `kwargs`。如果签名中声明了 `age`，传入的 `age=20` 会优先绑定到这个形参。

**JS 对照**　`function f(a, b, ...args) {}` 中的剩余位置参数是数组。Python 的 `*args` 得到元组。JS 常用一个配置对象承载命名选项，Python 还支持直接写 `f(name="Python", age=20)`。

:::

### 练习 2　给任意数量的价格打折 {#keyword-only}

实现 `calculate_total`，允许传入任意数量的价格，折扣默认为 1。下面前两次调用只差一个参数名，结果会怎样？

```python
def calculate_total(*prices, discount=1):
    return sum(prices) * discount

print(calculate_total(100, 50, discount=0.8))
print(calculate_total(100, 50, 0.8))
print(calculate_total(*[100, 50], discount=0.8))
print(calculate_total())
```

::: details 查看输出与解析

**输出**

```text
120.0
150.8
120.0
0
```

**解析**　`*prices` 已经接收了所有位置参数，它后面的 `discount` 只能通过关键字传入。第二行合法，但 `0.8` 成了第三个价格，折扣仍为 1。第三行把列表展开成两个位置参数。最后一行中 `prices` 为 `()`，`sum(())` 为 0。

如果写 `calculate_total([100, 50])`，绑定参数时也能通过。函数内部的 `prices` 是只含一个列表的元组 `([100, 50],)`。`sum` 尝试把初始值 0 与列表相加时才会抛出 `TypeError`。定位异常要分清出错的是参数绑定，还是函数体中的具体操作。

:::

### 练习 3　把六次 create_user 调用还原成普通传参 {#binding}

先观察传入的两份字典。请留意 `data` 中只有 `name` 和 `age` 两个键。

```python
def create_user(name, age, city="青岛"):
    return f"{name}-{age}-{city}"

data = {"name": "张三", "age": 30}
options = {"city": "北京"}
args = ["李四", 25]

print(create_user(**data))
print(create_user(*args))
print(create_user(*args, **options))
print(create_user(**data, **options))

try:
    print(create_user("王五", **data))
except TypeError as exc:
    print(type(exc).__name__)

try:
    print(create_user(data))
except TypeError as exc:
    print(type(exc).__name__)
```

::: details 查看输出与解析

**输出**

```text
张三-30-青岛
李四-25-青岛
李四-25-北京
张三-30-北京
TypeError
TypeError
```

**逐行解析**

| 调用 | 展开后的参数 | 结果或异常原因 |
|---|---|---|
| `create_user(**data)` | `name="张三", age=30` | 没传 `city`，使用默认值 |
| `create_user(*args)` | `"李四", 25` | 按位置绑定，城市仍用默认值 |
| `create_user(*args, **options)` | `"李四", 25, city="北京"` | 位置参数和关键字参数可以搭配 |
| `create_user(**data, **options)` | `name="张三", age=30, city="北京"` | 三个名称都只出现一次，默认值不会造成冲突 |
| `create_user("王五", **data)` | `"王五", name="张三", age=30` | `name` 已收到一个位置参数，又收到同名关键字参数 |
| `create_user(data)` | 整个字典作为第一个位置参数 | `name` 收到字典，必填的 `age` 没有值 |

:::

### 追问　如果两份字典都写了 city 呢？

```python
def create_user(name, age, city="青岛"):
    return f"{name}-{age}-{city}"

data = {"name": "张三", "age": 30, "city": "青岛"}
options = {"city": "北京"}

try:
    print(create_user(**data, **options))
except TypeError as exc:
    print(type(exc).__name__)

merged = {**data, **options}
print(create_user(**merged))
print(data["city"])
```

::: details 查看输出与解析

**输出**

```text
TypeError
张三-30-北京
青岛
```

**解析**　直接调用时，两个 `**` 都提供了 `city`，Python 在进入函数体之前就发现了冲突。构造字典时，后面同名的键会覆盖前面的值。先合并再展开，调用时只剩一个 `city`。`merged` 是新字典，`data` 的城市仍然是青岛。

**JS 对照**　`{ ...data, ...options }` 对应 Python 的 `{**data, **options}`。把 JS 对象展开时的覆盖规则直接套到 Python 的函数调用上，就很容易误判结果。

**异常发生在哪一步？**　像 `create_user(name="张三", 30)` 这样把普通位置参数写在关键字参数之后，解析代码时就会触发 `SyntaxError`，整个代码块都无法运行。前面通过解包才暴露出的名称冲突则在执行调用时抛出 `TypeError`。

:::

## 1.7.5　类型注解、默认值与运行时检查 {#hints}

函数签名能回答三个不同的问题。读 `def create_user(name: str, age: int | None, city: str = "青岛") -> str` 时，可以拆开看。

- `age: int | None` 表示调用方可以传整数或 `None`。`age` 没有默认值，因此必须提供。
- `city: str = "青岛"` 表示省略城市时使用青岛。显式传入的值会参与绑定，包括 `None`。
- `-> str` 描述预期的返回类型。函数有没有在每条执行路径上返回字符串，仍取决于实现。

### 练习 4　传入字符串后，哪一行会检查类型？

```python
def double(value: int) -> int:
    return value * 2

print(double(10))
print(double("10"))
print(type(double(10)))
print(type(double("10")))
print(double.__annotations__)
```

::: details 查看输出与解析

**输出**

```text
20
1010
<class 'int'>
<class 'str'>
{'value': <class 'int'>, 'return': <class 'int'>}
```

**解析**　这个函数没有主动检查类型。整数乘 2 是数值运算，字符串乘 2 是重复两次。即使结果是字符串，Python 也不会根据 `-> int` 自动转换或拒绝它。最后一行展示 Python 3.12 在普通定义下保存的注解。

**TypeScript 对照**　TypeScript 可以在编译阶段发现明显的类型不匹配，运行时仍需校验接口数据。Python 可以用 Pyright 或 mypy 做静态检查。普通函数的注解本身不会把接口传来的 `"10"` 转成 `10`。

:::

### 练习 5　允许 None，调用时能否省略？

```python
def create_user(name: str, age: int | None, city: str = "青岛") -> str:
    return f"{name}-{age}-{city}"

print(create_user("张三", 30))
print(create_user("张三", None))

try:
    print(create_user("张三"))
except TypeError as exc:
    print(type(exc).__name__)

print(create_user(age=30, name="张三"))
print(create_user("张三", 20, city="北京"))
```

::: details 查看输出与解析

**输出**

```text
张三-30-青岛
张三-None-青岛
TypeError
张三-30-青岛
张三-20-北京
```

**解析**　第二次调用已经给 `age` 传了一个值，f-string 把它显示为 `None`。第三次调用没有给 `age` 传值，参数绑定失败。第四次调用通过名称匹配，书写顺序可以改变。

如果还要允许省略年龄，写成 `age: int | None = None`。用 TypeScript 记忆时，`age: number | null` 表达必传且允许空值，`age: number | null = null` 同时提供默认值。JS 显式传 `undefined` 也会采用默认值，Python 显式传 `None` 会保留这个值。

:::

### 练习 6　取最后 n 个字符，异常究竟发生在哪里？

要求 `n` 默认为 3，负数返回 `"参数错误"`，0 返回空字符串。先判断 `"3"` 会在哪一步出错，再看运行结果。

```python
def get_last_chars(text: str, n: int = 3) -> str:
    if n < 0:
        return "参数错误"
    if n == 0:
        return ""
    return text[-n:]

print(get_last_chars("HelloPython"))
print(repr(get_last_chars("HelloPython", 0)))
print(get_last_chars("HelloPython", -1))
print(get_last_chars("AI", 5))

try:
    print(get_last_chars("HelloPython", "3"))
except TypeError as exc:
    print(type(exc).__name__)
```

::: details 查看输出与解析

**输出**

```text
hon
''
参数错误
AI
TypeError
```

**解析**　`text[-3]` 只取倒数第三个字符 `"h"`，`text[-3:]` 从该字符一直取到末尾，得到 `"hon"`。切片起点超出左边界时会调整到开头，所以 `"AI"` 仍可完整返回。`-0` 等于 `0`，若省掉第二个判断，`text[-0:]` 会取出整段字符串。

`"3"` 能绑定到 `n`。进入函数后，第一条判断就要计算 `"3" < 0`，字符串和整数不支持这种顺序比较，程序还没执行到切片。排查类似问题时，从函数入口按执行顺序找第一次真正使用参数的地方。

:::

## 1.7.7　lambda、筛选与排序 {#lambda}

### 先读懂传给函数的那段代码

`lambda n: n ** 2` 表示一个接收 `n` 并返回平方的函数。冒号前面放参数，后面只能写一个表达式，表达式的值就是返回值。需要多个步骤、异常处理或一个方便复用的名字时，写普通的 `def` 更清楚。

| 用途 | Python | JavaScript |
|---|---|---|
| 写一个取分数的函数 | `lambda doc: doc["score"]` | `doc => doc.score` |
| 把所有数字平方 | `map(lambda n: n ** 2, nums)` | `nums.map(n => n ** 2)` |
| 保留大于 3 的数字 | `filter(lambda n: n > 3, nums)` | `nums.filter(n => n > 3)` |
| 按分数降序，保留原有数组顺序 | `sorted(docs, key=lambda d: d["score"], reverse=True)` | `[...docs].sort((a, b) => b.score - a.score)` |

JS 数组的 `map`、`filter` 立即返回新数组。Python 的 `map`、`filter` 先返回迭代器，等到有人取元素时才调用传入的函数。`sorted` 会读完输入并返回新列表。

### 练习 7　平方和筛选分别做了什么？

```python
numbers = [1, 2, 3, 4, 5, 6]
squares = map(lambda n: n ** 2, numbers)
selected = filter(lambda n: n > 3, numbers)

print(list(squares))
print(list(selected))
print(numbers)
```

::: details 查看输出与解析

**输出**

```text
[1, 4, 9, 16, 25, 36]
[4, 5, 6]
[1, 2, 3, 4, 5, 6]
```

**解析**　`map` 输出每次计算得到的新值。`filter` 用判断结果决定是否保留原元素。`n > 3` 为真时，结果中出现的是 `4`、`5`、`6` 本身。两个函数的第一个参数都是函数，第二个参数才是数据。`list(...)` 在这里负责取完结果并存成列表。

:::

### 面试追问　sorted 没动原列表，为什么 list(a) 为空？

```python
numbers = [1, 2, 3, 4, 5]
a = filter(lambda n: n > 2, numbers)

try:
    print(a[:2])
except TypeError as exc:
    print(type(exc).__name__)

b = sorted(a, reverse=True)
print(b[:2])
print(list(a))
print(b)
print(numbers)
```

::: details 查看输出与解析

**输出**

```text
TypeError
[5, 4]
[]
[5, 4, 3]
[1, 2, 3, 4, 5]
```

**解析**　这里同时有三个对象。`a[:2]` 失败的原因是 `filter` 对象不支持切片，这次失败没有读走元素。接下来的 `sorted` 为了排序，遍历了 `a`，取完所有符合条件的数字。

| 变量 | 它指向什么 | 执行 `sorted` 之后 |
|---|---|---|
| `numbers` | 输入列表 | 仍然保存 1 到 5，可再次遍历 |
| `a` | 记着当前遍历位置的 `filter` 对象 | 已经走到末尾，后续取不到元素 |
| `b` | 排序生成的新列表 | 保存 `[5, 4, 3]`，可重复遍历和切片 |

可以把 `list(a)` 理解为“把从当前位置往后还能读到的元素收集起来”。如果要同时保留筛选顺序和排序结果，先执行 `selected = list(filter(lambda n: n > 2, numbers))`，再调用 `sorted(selected, reverse=True)`。如果只需要排序结果，直接把迭代器交给 `sorted` 即可。

**JS 对照**　对数组调用两次 `values()` 会得到两个迭代器。反复展开同一个迭代器，第二次就没有剩余元素了。

```javascript
const numbers = [1, 2, 3]
const iterator = numbers.values()

console.log([...iterator])       // [1, 2, 3]
console.log([...iterator])       // []
console.log([...numbers.values()]) // [1, 2, 3]
```

:::

## 1.8　综合题一 · 知识库检索结果 {#search}

### 题目　按分数过滤、排序，再取前 k 条

知识库返回的候选文档没有按相似度排列。默认保留分数大于或等于 0.8 的文档，按分数降序返回前 3 条。调用方可以按名称指定 `threshold` 和 `top_k`。原始列表要保留原顺序。

本题假设每份文档都有可比较的数值型 `score`。按练习约定，`top_k` 只接受内置整数，遇到布尔值、其他类型或非正数时返回空列表。

::: details 查看检索函数、测试与解析

```python
def search_documents(
    documents: list,
    *,
    threshold: float = 0.8,
    top_k: int = 3
) -> list:
    if type(top_k) is not int or top_k <= 0:
        return []

    filtered_docs = filter(
        lambda doc: doc["score"] >= threshold,
        documents
    )
    ranked = sorted(
        filtered_docs,
        key=lambda doc: doc["score"],
        reverse=True
    )
    return ranked[:top_k]


documents = [
    {"title": "设备管理制度", "score": 0.82},
    {"title": "变更审批制度", "score": 0.96},
    {"title": "员工考勤制度", "score": 0.35},
    {"title": "安全生产制度", "score": 0.91},
    {"title": "生产异常处理", "score": 0.80},
]

print(search_documents(documents, top_k=2))
print(search_documents(documents, threshold=0.9))
print(search_documents([documents[-1]]))
print(search_documents(documents, top_k=True))
print(search_documents([]))
print(documents[0]["title"])
```

**输出**

```text
[{'title': '变更审批制度', 'score': 0.96}, {'title': '安全生产制度', 'score': 0.91}]
[{'title': '变更审批制度', 'score': 0.96}, {'title': '安全生产制度', 'score': 0.91}]
[{'title': '生产异常处理', 'score': 0.8}]
[]
[]
设备管理制度
```

**解析　每一步都用上一步的结果**

| 步骤 | 默认参数下的结果 | 读代码时要确认的细节 |
|---|---|---|
| 筛选 | 按输入顺序会依次产生 0.82、0.96、0.91、0.80 | `filter` 保留条件为真的元素。`doc["score"]` 用字符串取键，`doc[score]` 会先查找名为 `score` 的变量 |
| 排序 | 0.96、0.91、0.82、0.80 | 把 `filtered_docs` 交给 `sorted`。若又传回 `documents`，筛选结果就被丢在了一旁 |
| 截取 | 0.96、0.91、0.82 | `ranked[:3]` 最多取三条。剩余数量不足时全部返回 |

`key` 每次接收一份文档，返回一个可比较的分数。`reverse=True` 控制降序。JS 的 `sort((a, b) => b.score - a.score)` 则接收两个元素进行比较。Python 的 `sorted` 在分数相同时保留这些文档原有的相对顺序。

空列表可以直接流过筛选、排序和切片，最终得到 `[]`。`sorted` 和列表切片都会生成新列表，但列表中的每份文档仍然是原来的字典。函数没有修改这些字典。如果调用方之后执行 `result[0]["score"] = 0`，共享该字典的原始数据也能观察到变化。

:::

### 面试追问　默认结果正确，能证明筛选条件正确吗？

不能。即使把 `>=` 写成 `>`，甚至完全跳过过滤，这组数据的前三名都一样。低分文档和恰好 0.80 分的文档都排在第三名之后。要单独检验过滤规则，可以只传一份文档，避免切片把问题遮住。

| 单份文档的分数 | 默认阈值下的预期 | 能发现什么问题 |
|---|---|---|
| 0.79 | 无结果 | 有没有真正使用过滤结果 |
| 0.80 | 保留 | 等于阈值时会不会被误删 |
| 0.81 | 保留 | 比较方向有没有写反 |

**另外两种容易混淆的调用**

- `search_documents(documents, 0.9, 2)` 在参数绑定时抛出 `TypeError`。单独的 `*` 要求写成 `search_documents(documents, threshold=0.9, top_k=2)`。
- `search_documents(documents, top_k=True)` 能通过参数绑定。`bool` 是 `int` 的子类，`isinstance(True, int)` 为真，`ranked[:True]` 会拿到第一条。这里用 `type(top_k) is not int` 落实“只接受内置整数”的约定，并且先检查类型，避免拿字符串和 0 比较。

## 1.8　综合题二 · 管理对话历史 {#history}

### 代码审查　为什么调用方有四条消息，函数只返回两条？

先把对话函数缩小到两行关键操作。历史按从旧到新排列，新增消息写在末尾。

```python
def append_and_trim(messages):
    messages.append("D")
    messages = messages[-2:]
    return messages

history = ["A", "B", "C"]
result = append_and_trim(history)

print(history)
print(result)
print(history is result)
```

::: details 查看输出与解析

**输出**

```text
['A', 'B', 'C', 'D']
['C', 'D']
False
```

**解析**　`append` 修改了共享列表。接着切片生成一个新列表，赋值让局部变量 `messages` 指向新列表。调用方仍然持有已经追加过 `"D"` 的那个列表。

| 执行时刻 | 调用方的 `history` | 函数里的 `messages` |
|---|---|---|
| 刚进入函数 | 列表 A，含 A、B、C | 同一个列表 A |
| 执行 `append("D")` | 列表 A，含 A、B、C、D | 同一个列表 A |
| 执行 `messages = messages[-2:]` | 列表 A，含 A、B、C、D | 新列表 B，含 C、D |

这里有两种独立的共享问题。`messages=[]` 会让省略该参数的多次调用共用默认列表，改用 `None` 并在函数内创建列表能解决这一点。调用方主动传入已有列表时，还要避免对它执行 `append`、`extend` 或 `+=`。可以先用 `messages.copy()` 做浅拷贝，也可以直接用 `messages + [content]` 拼接成新列表。

**JS 对照**　`messages.append(content)` 与 `messages.push(content)` 都会修改原集合。`messages + [content]` 对应 JS 中的 `[...messages, content]`，这也是 React 更新数组状态时常用的写法。

:::

### 题目　清洗消息，只保留最近的记录

实现 `add_message`，默认最多保留 10 条。新消息要去掉首尾空白，清洗后为空就跳过追加。无论有没有新消息，返回的历史都要遵守数量上限。省略历史时各次调用彼此独立，传入历史时不得改动原列表。数量为 0、负数或不符合要求的类型时，按本题约定返回空列表。

::: details 查看消息函数、测试与解析

```python
def add_message(
    content: str,
    messages: list | None = None,
    max_count: int = 10
) -> list:
    if type(max_count) is not int or max_count <= 0:
        return []

    if messages is None:
        messages = []

    trimmed = content.strip()
    if trimmed:
        messages = messages + [trimmed]

    return messages[-max_count:]


history = ["A", "B", "C"]

print(add_message("  D  ", history, 2))
print(add_message("  \t\n", history, 2))
print(add_message("D", history, 0))
print(add_message("D", history, True))
print(add_message("Hello"))
print(add_message("Python"))
print(history)
```

**输出**

```text
['C', 'D']
['B', 'C']
[]
[]
['Hello']
['Python']
['A', 'B', 'C']
```

**解析　为什么最后的 return 要退一级缩进？**

`if trimmed:` 只负责决定是否添加新消息。返回历史、截取最近记录这两件事，每次合法调用都要做。用同一份 `["A", "B", "C"]` 和上限 2，沿着两条路径各走一遍。

| 输入 | `strip()` 的结果 | 追加后的内容 | 最终结果 |
|---|---|---|---|
| `"  D  "` | `"D"` | `["A", "B", "C", "D"]` | `["C", "D"]` |
| `"   "` | `""` | 跳过追加，保留 `["A", "B", "C"]` | `["B", "C"]` |

- **先清洗再判断。** `bool("   ")` 是 `True`。`strip()` 会返回处理结果，需要接收它，原字符串保持不变。
- **让两条路径汇合。** 把 `return` 放在 `if trimmed:` 里面，空白消息会走到函数末尾并隐式返回 `None`。遇到空白就提前返回 `messages`，又会漏掉历史长度限制。
- **从末尾取最近的记录。** `messages[:max_count + 1]` 从开头取，而且最多会多取一条。`messages[-max_count:]` 对应 JS 的 `messages.slice(-maxCount)`。上限为 0 时，`-0` 也是 0，所以必须提前处理。
- **检查原数据。** 最后一行打印 `history` 仍然是三条，说明调用方没有被追加新消息。即使没有新消息，列表切片也会返回一个新列表。

:::

## 复习时用这三组对照 {#review}

| 容易混淆的两件事 | 一句话解释 |
|---|---|
| `create_user(**a, **b)` 和 `create_user(**{**a, **b})` | 前者在调用时检查重复关键字，后者先合并字典，重名时保留后一个值 |
| `list(a)` 和 `list(filter(fn, data))` | 若 `a` 是用尽的迭代器，再读就没有元素。若 `data` 是列表，可以从它重新构造迭代器 |
| `ranked[:k]` 和 `history[-k:]` | 分数从高到低排列时，最高分在开头。消息从旧到新排列时，最新消息在末尾。两种场景都先处理 `k <= 0` |

**合上笔记自测**　怎样用一条文档验证阈值包含等号？怎样用一次空白输入同时检验消息清洗、历史截取和原列表保护？如果能写出这两组输入、预测结果，并说清是哪一行代码保证了结果，就掌握了本章两道综合题的关键。
