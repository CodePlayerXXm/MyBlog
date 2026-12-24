---
date: 2026-12-24
tags: [Python]
summary: "从字符串切片和文本清洗讲到停线时间判断，再用两次函数调用解释可变默认参数和对象共享。配有 JavaScript 对照、10 段示范和 17 道练习解析。"
---

# Python 字符串、条件判断与函数参数

同一个函数调用两次，为什么第一次拿到的列表里也多了一个元素？把 `if not items` 改成 `if items is None`，为什么调用者又能看到列表的变化了？

上一篇[《变量、对象与数据类型》](./VariablesAndTypes)讲了名字和对象的关系。这篇先从处理一段文本开始，再把同一个问题带进函数里，看看每一步改了哪个对象。

示例使用 CPython 3.12。10 段示范可以直接运行，17 道练习的解析默认收起。每题独立运行，异常只列类型，空字符串用 `repr()` 显示成 `''`。

## 一分钟速览

| 主题 | 记住这一点 |
|---|---|
| [字符串的写法](#strings) | 用 `repr()` 看清空格、换行和制表符。三引号里的换行也占位置。 |
| [索引与异常](#indexing) | `s[i]` 必须取到一个字符。先检查类型，再用 `-len(s) <= i < len(s)` 判断范围。 |
| [切片与步长](#slicing) | `s[::-1]` 反转字符串。把省略的结束位置写成 `-1`，含义就变了。 |
| [不可变性与清洗](#cleanup) | 字符串方法返回结果。用 `" ".join(text.split())` 把连续空白整理成单个空格。 |
| [格式化与编码](#encoding) | f-string 控制显示方式。`len(s)` 统计码点，`len(s.encode("utf-8"))` 统计字节。 |
| [运算符与短路](#conditions) | `and`、`or` 返回选中的操作数。要保留 `0`，用 `x if x is not None else 默认值`。 |
| [停线分级](#downtime) | 先处理未知和负数，再判断是否达到 120 分钟。`0` 代表确认不停线。 |
| [定义与参数绑定](#functions) | `print` 把内容写到输出，`return` 把结果交给调用者。位置和名称都可以绑定参数。 |
| [默认参数](#defaults) | 默认值在执行 `def` 时求值。让每次调用拥有独立列表，就在函数体里创建它。 |
| [对象共享](#sharing) | `data.append(10)` 修改列表，`data = [100]` 改变局部名字的指向。关注最后打印时对象的内容。 |

## 1.5.1　字符串、换行与文档字符串 {#strings}

**先弄清字符串中究竟有什么。** 单引号与双引号可以按内容选择，`"I'm ready"` 可以直接包含单引号。三引号允许直接换行，常用于多行文本和文档字符串。普通引号、三引号得到的都是 `str`。

**JS 对照**　反引号模板可以直接跨行和插值。Python 把这两个功能分开，三引号负责跨行，前缀 `f` 负责插值。需要两者时可以写 `f"""你好，{name}"""`。

### 课堂示范　用 repr 看清看不见的字符

```python
message = """Hello
Python"""

print(message)
print(repr(message))
print(len(message))
print(message == "Hello\nPython")
```

**输出**

```text
Hello
Python
'Hello\nPython'
12
True
```

**解析**　`Hello` 有 5 个字母，`Python` 有 6 个字母，中间还有 1 个换行符。`print(message)` 将它显示成换行，`repr(message)` 把它表示成 `\n`。调试时还可以用 `repr()` 区分 `''`、`' '` 和 `'\t'`。

### 练习 1　三引号放在哪一行会影响长度吗？

```python
a = """ABC"""
b = """
ABC"""
c = """
ABC
"""

print(len(a), len(b), len(c))
print(repr(b), repr(c))
print(a == b, b == c)
```

::: details 查看输出与解析

**输出**

```text
3 4 5
'\nABC' '\nABC\n'
False False
```

**解析**　把开始的三引号单独放一行，会把它后面的换行带进字符串。结束的三引号也单独占一行时，`ABC` 后面又多一个换行。缩进同样会保留。

:::

### 练习 2　函数的说明文字和返回值存在哪里？

```python
def test():
    """Hello Python"""
    return 100

print(test())
print(test.__doc__)
print(type(test.__doc__))
print(len(test.__doc__))
```

::: details 查看输出与解析

**输出**

```text
100
Hello Python
<class 'str'>
12
```

**解析**　函数体的第一条语句是字符串字面量时，Python 通常会把它保存到函数的 `__doc__` 属性。调用 `test()` 得到 `return` 交回的整数，读取 `test.__doc__` 得到文字。普通注释用 `#`。

:::

## 1.5.2　索引、合法范围与异常 {#indexing}

**索引取一个字符，结果仍是长度为 1 的 `str`。** 对于非空字符串，`s[0]` 是首字符，`s[-1]` 是尾字符。负索引 `i` 对应位置 `len(s) + i`。整数 `-0` 就是 `0`。

| 场景 | Python | JavaScript |
|---|---|---|
| 取末尾 | `s[-1]` | `s.at(-1)` |
| 下标越界 | 抛出 `IndexError` | 通常得到 `undefined` |
| 用字符串 `"1"` 取位置 | `s["1"]` 抛出 `TypeError` | `s["1"]` 访问位置 1 |
| 下标的单位 | Unicode 码点 | UTF-16 编码单元，`at()` 也一样 |

### 课堂示范　为什么布尔值也能当索引？

```python
s = "Python"
print(s[True], s[False], s[True + True])
print(s[-True], s[-False])
print(type(s[0]), len(s[0]))
print(isinstance(True, int), type(True) is int)
```

**输出**

```text
y P t
n P
<class 'str'> 1
True False
```

**解析**　`bool` 是 `int` 的子类。这里 `True` 可用作 1，`False` 可用作 0。Python 允许的索引类型比这道表单练习允许的更宽。业务若只接受内置整数，写 `type(index) is int` 就能排除布尔值。

### 练习 3　出错之后还能打印最后一个字符吗？

```python
s = "ABC"
print(s[-3])
print(s[2])
print(s[3])
print(s[-1])
```

::: details 查看输出与解析

**输出**

```text
A
C
IndexError
```

**解析**　`s[3]` 在调用第三个 `print` 之前求值就失败了。异常没有被捕获，这次执行到此为止。最后的 `s[-1]` 单独求值能得到 `'C'`，在这段程序里没有机会执行。若希望继续，可以用 `try` 包住可能越界的访问，用 `except IndexError` 处理它。

:::

### 练习 4　索引可以是 0，不能是 False

要求区分未填写、类型错误和越界，同时允许正负索引。用 `return` 返回判断结果，方便重复验证。

::: details 查看参考实现与解析

```python
def get_char(s, index):
    if index is None:
        return "索引未填写"
    if type(index) is not int:
        return "索引类型错误"
    if -len(s) <= index < len(s):
        return s[index]
    return "索引越界"

print(get_char("Python", 0))
print(get_char("Python", -6))
print(get_char("Python", False))
print(get_char("Python", None))
print(get_char("", 0))
```

**输出**

```text
P
P
索引类型错误
索引未填写
索引越界
```

**解析**　先判断 `index is None`，否则 `if not index` 会误拦合法的 0。类型检查用 `is not`。空字符串时，范围条件变成 `0 <= index < 0`，没有任何整数可以通过，程序不会执行危险的下标访问。

:::

## 1.5.3　切片、步长与边界 {#slicing}

**把切片看成一段走到边界就停止的过程。** `s[start:stop:step]` 包含起点，排除终点。先找位置，再看步长往哪边走。下面的 `s` 是 `"Python"`。

| 目的 | 写法 | 结果 |
|---|---|---|
| 取前 3 个 / 去掉前 3 个 | `s[:3]` / `s[3:]` | `'Pyt'` / `'hon'` |
| 取后 2 个 / 去掉后 2 个 | `s[-2:]` / `s[:-2]` | `'on'` / `'Pyth'` |
| 去掉首尾各一个 | `s[1:-1]` | `'ytho'` |
| 隔一个取一个 | `s[::2]` / `s[1::2]` | `'Pto'` / `'yhn'` |
| 越界时自动调整边界 | `s[-100 : 100]` / `s[100:]` | `'Python'` / `''` |
| 对结果继续切片 | `s[1:5][1:3]` | 先得到 `'ytho'`，再得到 `'th'` |

**JS 对照**　`s[1:-1]` 与 JS 的 `s.slice(1, -1)` 都能去掉首尾各一个索引单位。Python 还允许第三个参数表示步长。步长为 0 时抛出 `ValueError`。

### 课堂示范　为什么反转时不能把省略的终点写成 -1？

```python
s = "Python"
print(s[::-1])
print(s[5:0:-1])
print(repr(s[5:-1:-1]))
print(repr(s[-1 : -4]))
```

**输出**

```text
nohtyP
nohty
''
''
```

**解析**　步长为负时，省略终点可以走过索引 0，一直取到首字符。显式写 `0` 会在它之前停下。显式写 `-1` 指定的是最后一个字符的实际位置，第三行相当于 `s[5:5:-1]`。最后一行虽然用了负索引，步长仍是正的，从索引 5 向右无法走到 2。

### 练习 5　完整切片到底取了哪段内容？

这里用 `repr` 显示空字符串，便于区分空行和没有执行到的语句。

```python
s = "Python"
a = s[3:3]

print(type(a))
print(bool(a))
print(repr(a[:]))
print(a[0])
print("执行结束")
```

::: details 查看输出与解析

**输出**

```text
<class 'str'>
False
''
IndexError
```

**解析**　`a` 已经是空字符串。`a[:]` 取得的是当前 `a` 的全部内容，仍然为空。`a[0]` 必须取到一个实际存在的字符，所以抛出异常，最后一行不执行。

:::

### 练习 6　取最后 n 个字符，n 为 0 怎么办？

约定 `n` 是整数。长度不够时取全部，0 返回空串，负数返回“参数错误”。先想想 `s[-n:]` 遇到 0 会怎样。

::: details 查看参考实现与解析

```python
def get_last_chars(s, n):
    if n < 0:
        return "参数错误"
    if n == 0:
        return ""
    return s[-n:]

print(get_last_chars("HelloPython", 3))
print(get_last_chars("AB", 3))
print(repr(get_last_chars("HelloPython", 0)))
print(get_last_chars("HelloPython", -1))
```

**输出**

```text
hon
AB
''
参数错误
```

**解析**　`-0` 等于 `0`，`s[-0:]` 会取到全部内容。正数情形让切片自动调整边界即可。若改写为 `s[len(s) - n:]`，当 `s = "AB"`、`n = 3` 时，起点变成 `-1`，反而只取到了 `'B'`。只用非负索引时可以写 `s[max(0, len(s) - n):]`。

:::

## 1.5.4–5　不可变字符串与文本清洗 {#cleanup}

**字符串的方法把处理结果交还给调用者。** `s[0] = "J"` 会抛出 `TypeError`。可以用 `s = "J" + s[1:]` 改变 `s` 的指向。若另一个变量仍然指向原字符串，它看到的内容不会变。判断这个行为不需要依赖 `id()` 的数字。

| 操作 | Python | JS 对照与注意点 |
|---|---|---|
| 大小写 | `s.lower()`、`s.upper()` | `toLowerCase()`、`toUpperCase()` |
| 清理两端 | `s.strip()`、`s.lstrip()`、`s.rstrip()` | `trim()`、`trimStart()`、`trimEnd()` |
| 删除完整前后缀 | `s.removeprefix("https://")`、`s.removesuffix(".pdf")` | `strip("abc")` 按字符集合移除两端的 a、b、c，不能用来删固定前缀 |
| 是否包含 | `"py" in s`、`s.startswith("py")`、`s.endswith(".py")` | `includes`、`startsWith`、`endsWith` |
| 查找位置 | `s.find("x")`、`s.index("x")` | 未找到时，`find` 与 JS 的 `indexOf` 都返回 -1，Python 的 `index` 抛出 `ValueError` |
| 替换 | `s.replace("a", "b")` | 默认替换全部，类似 `replaceAll`。第三个参数可限制次数 |
| 分行 / 分词 | `s.splitlines()`、`s.split()` | 分行兼容 `\n` 与 `\r\n`。无参数分词会合并连续空白 |
| 拼接 | `",".join(words)` | JS 写 `words.join(",")`。Python 要求每个元素都是字符串 |

### 课堂示范　把不规则空白整理成一个空格

```python
def clean_text(text):
    if text is None:
        return ""
    lower_text = text.lower()
    words = lower_text.split()
    return " ".join(words)

text = "   Hello    PYTHON  \n  AI\t Agent   "
print(text.lower().split())
print(clean_text(text))
print(repr(clean_text("  ")))
print(repr(clean_text(None)))
```

**输出**

```text
['hello', 'python', 'ai', 'agent']
hello python ai agent
''
''
```

**解析**　先决定要保留哪些内容，再决定如何连接它们。`lower()` 产生小写字符串，`split()` 提取单词列表，`" ".join(...)` 在相邻单词之间放一个空格。`split()` 已忽略两端空白，所以不需要再 `strip()`。

| 原文本 | `split()` | `split(" ")` |
|---|---|---|
| `" A  B "` | `['A', 'B']` | `['', 'A', '', 'B', '']` |
| `"A\tB"` | `['A', 'B']` | `['A\tB']` |
| `""` | `[]` | `['']` |

这种方法适合标签、搜索词等短文本。段落和代码缩进有意义时，应保留原有结构，可以按行处理。直接合并空白会丢失换行。

### 练习 7　调用了两个方法，为什么内容没变？

```python
a = "  Hello Python  "
b = a
a.strip()
a.replace("Python", "Java")

print(repr(a))
print(repr(b))
print(a is b)
```

::: details 查看输出与解析

**输出**

```text
'  Hello Python  '
'  Hello Python  '
True
```

**解析**　两次调用的返回值都被丢弃了。改成 `a = a.strip().replace("Python", "Java")` 后，`a` 绑定到 `'Hello Java'`，`b` 仍保留原来的空格和内容。这里可以链式调用，因为 `strip()` 返回的仍是字符串。

:::

### 练习 8　把用户输入整理为逗号分隔的标签

要求保留单词顺序，转成小写，去掉多余空白。`None` 或纯空白返回空字符串。比较一下它和 `clean_text`，真正需要改变哪一步？

::: details 查看参考实现与解析

```python
def format_tags(text):
    if text is None:
        return ""
    return ",".join(text.lower().split())

print(format_tags("   Python   FastAPI \n  Vue   React\t Docker  "))
print(format_tags("  Python  "))
print(repr(format_tags("    ")))
print(repr(format_tags(None)))
```

**输出**

```text
python,fastapi,vue,react,docker
python
''
''
```

**解析**　只需更换分隔符。`text is None` 检查实参本身。`type(None)` 是类型对象 `NoneType`，所以 `type(text) is None` 无法拦住空值。继续调用 `None.lower()` 就会抛出 `AttributeError`。

:::

## 1.5.6–8　f-string、转义与 UTF-8 {#encoding}

**字符串如何显示、如何存储为字节，是两件事。** f-string 把值变成需要展示的文本，`encode` 再把文本转成字节。接收字节时，用匹配的编码 `decode` 为文本。

| 场景 | Python 写法 | 得到的内容 |
|---|---|---|
| 嵌入表达式 | `f"总数 {2 + 3}"` | `总数 5`，相当于 JS 模板里的 `${2 + 3}` |
| 小数 / 分组 | `f"{1234.5:,.2f}"` | `1,234.50`，结果是字符串，原数值不变 |
| 百分比 | `f"{0.856:.2%}"` | `85.60%`，格式说明会乘以 100 |
| 编号补零 | `f"{42:05d}"` | `00042` |
| 输出花括号 | `f"{{name}}"` | `{name}`，用于展示模板本身或 JSON 结构 |
| 调试变量 | `f"{name=}"` | 当 `name = "Python"` 时得到 `name='Python'` |

### 课堂示范　调试路径和多行字符串

```python
name = "Python"
path = r"C:\new\test"
message = f"""主题 {name}
共 {2 + 1} 节"""

print(f"{name=}")
print(path)
print(repr("C:\new\test"))
print(repr(path))
print(message)
```

**输出**

```text
name='Python'
C:\new\test
'C:\new\test'
'C:\\new\\test'
主题 Python
共 3 节
```

**解析**　普通字符串里的 `\n` 和 `\t` 分别表示换行、制表符。加 `r` 后，路径里的反斜杠得以保留，`repr(path)` 将每个实际反斜杠显示为 `\\`。`f` 负责插值，`r` 负责保留反斜杠，也可以组合为 `rf`。原始字符串仍是 `str`，不能以奇数个连续的反斜杠结尾。

### 练习 9　同一段“AI助手”，长度为什么从 4 变成 8？

```python
s = "AI助手"
a = s.encode("utf-8")
b = a.decode("utf-8")

print(len(s))
print(len(a))
print(type(a))
print(type(b))
print(s == b)
print(s == a)
```

::: details 查看输出与解析

**输出**

```text
4
8
<class 'bytes'>
<class 'str'>
True
False
```

**解析**　`A`、`I` 各占 1 个 UTF-8 字节，`助`、`手` 各占 3 个字节。`a` 是 `bytes`，`b` 解码后是 `str`，因此 `s == b` 成立。对应 JS 可分别使用 `TextEncoder` 和 `TextDecoder`。

:::

### 练习 10　“你好Python😀”到底有多长？

```python
s = "你好Python😀"
print(len(s))
print(len(s.encode("utf-8")))
print(s[-1])
```

::: details 查看输出与解析

**输出**

```text
9
16
😀
```

**解析**　数长度前先说清单位。

| 内容 | Python 码点数 | JS 的 UTF-16 单元数 | UTF-8 字节数 |
|---|---:|---:|---:|
| 你好 | 2 | 2 | 6 |
| Python | 6 | 6 | 6 |
| 😀 | 1 | 2 | 4 |
| 合计 | 9 | 10 | 16 |

JS 的 `s.length` 是 10，`Array.from(s).length` 是 9。遇到组合字符或多码点表情，用户看到的一个符号也可能包含多个码点。模型的 token 数量还取决于分词器。

:::

## 1.6　运算符、短路求值与条件表达式 {#conditions}

**先看表达式是否执行，再看它返回哪个值。** `and` 遇到第一个假值就返回它，`or` 遇到第一个真值就返回它。若没有提前结束，两者都返回最后一个操作数。`not` 始终返回布尔值。组合条件中 `not` 先于 `and`，`and` 先于 `or`。

| 任务 | Python | 前端经验迁移 |
|---|---|---|
| 取整除法 | `-7 // 3` 得 -3 | 向下取整。`int(-7 / 3)` 向零截断得 -2 |
| 取余 | `-7 % 3` 得 2 | JS 得 -1。Python 整数满足 `a == (a // b) * b + a % b`，其中 `b != 0` |
| 幂 / 自增 | `2 ** 3`、`i += 1` | `++i` 是两个一元正号，`i` 不会增加 |
| 区间 | `0 <= age <= 150` | JS 写 `age >= 0 && age <= 150`。Python 链式比较只计算一次中间表达式 |
| 是否在允许集合内 | `status in (200, 201, 204)` | 类似 JS 数组的 `includes`，JS 的 `in` 检查属性 |
| 选择值 | `a if ok else b` | 对应 JS `ok ? a : b`，只计算选中的分支 |

### 课堂示范　为什么同一句区间判断在 JS 里会通过？

```python
age = 200
print(0 <= age <= 150)
print(10 / 2, -7 // 3, -7 % 3)
print(10 != 20 != 10)
```

**输出**

```text
False
5.0 -3 2
True
```

**解析**　Python 检查 `0 <= age` 和 `age <= 150`。在 JS 中，`0 <= 200 <= 150` 先算出 `true`，然后比较 `1 <= 150`，所以意外得到 `true`。Python 的 `10 != 20 != 10` 只比较相邻两对，首尾可以相等。

### 练习 11　0、None 和空字符串，该给谁填默认值？

```python
a, b, c = 0, None, ""
print(a or 100, b or 100, c or 100)
print(a if a is not None else 100)
print(b if b is not None else 100)
print(repr(c if c is not None else 100))
print(a and b or 100)
```

::: details 查看输出与解析

**输出**

```text
100 100 100
0
100
''
100
```

**解析**　`or` 会替换所有假值，包括 0 和空串。要保留这些有效输入，就只判断 `is None`。最后一行先算 `a and b`，得到 0，再算 `0 or 100`。JS 的 `??` 处理 `null` 和 `undefined`，这里用显式的 `None` 判断表达缺失。

:::

### 练习 12　函数被调用了几次，输出顺序如何？

```python
def test():
    print("执行了test")
    return 100

a = False and test()
b = True or test()
c = None or test()
d = 10 and test()

print(a)
print(b)
print(c)
print(d)
```

::: details 查看输出与解析

**输出**

```text
执行了test
执行了test
False
True
100
100
```

**解析**　前两行赋值发生短路。给 `c`、`d` 赋值时必须调用函数，因此先打印两次提示，再输出四个变量。`print` 发生的时间与 `return` 交回的值要分开跟踪。

:::

## 实践　预计停线时间分级 {#downtime}

**把未知、非法、已知这三种输入分开。** 本题只看预计停线时间，约定输入为整数或 `None`。它只给出这一条规则的判断结果，不能代替完整的审批决定。

| 输入 | 含义 | 返回值 |
|---|---|---|
| `None` | 尚未提供预计时长 | 追问 |
| 负数 | 输入无效 | 错误 |
| 0 到 119 | 已知，未达到时长阈值 | 未触发 |
| 120 及以上 | 已达到时长阈值 | 重大 |

### 课堂示范　先排除空值，再比较数值

```python
minutes = 0
print(not minutes)
print(minutes is None)
print(minutes is not None and minutes >= 120)

minutes = None
print(minutes is not None and minutes >= 120)
```

**输出**

```text
True
False
False
False
```

**解析**　先检查 `is not None` 后，短路求值会避免执行 `None >= 120`。但仅用一个布尔结果，无法区分“明确未达到阈值”和“尚不清楚”。本题需要四种返回值，因此要保留各自的分支。

### 练习 13　独立写出 solve，特别检查 0 和 120

先合上解析，根据上表重写 `solve(minutes)`。想一想，前面几个判断都用 `if`，为什么分支之间不会互相覆盖？

::: details 查看参考实现与解析

```python
def solve(minutes):
    if minutes is None:
        return "追问"
    if minutes < 0:
        return "错误"
    if minutes >= 120:
        return "重大"
    return "未触发"

for minutes in (None, -1, 0, 119, 120):
    print(minutes, solve(minutes))
```

**输出**

```text
None 追问
-1 错误
0 未触发
119 未触发
120 重大
```

**解析**　每次命中 `return` 都会结束当前函数。先处理 `None`，保证后面只比较数字。`>= 120` 包含 120。最后剩下的就是 0～119。

**面试回答**　0 是申请人确认不需要停线，`None` 表示还没提供信息。如果用 `if not minutes`，两种输入都会走“追问”分支，填了 0 的人仍然会被要求补材料。

:::

## 1.7.1–2　函数、返回值与参数绑定 {#functions}

**看函数时分清三件事。** `def` 定义函数，`fn = add` 让另一个名字指向这个函数，`fn(10, 5)` 才会调用它。函数名和参数名通常用小写加下划线，如 `get_last_chars`。避免把 `str`、`list`、`len` 等内置名称当变量名。

- `print(x)` 在执行到这一行时显示内容，返回 `None`。`return x` 结束本次调用并交回结果。
- 走到函数末尾没有执行带值的 `return`，调用结果是 `None`。JS 中对应的默认结果是 `undefined`。`pass` 只占位，不结束函数。
- `return a, b` 把两个值打包成一个元组。调用者既可接收整个元组，也可写 `x, y = fn()` 解包。

### 课堂示范　给函数换个名字，再接收两个结果

```python
def calculate(a, b):
    print("正在计算")
    return a + b, a - b

fn = calculate
result = fn(10, 5)
total, diff = result
print(fn is calculate)
print(result, type(result))
print(total, diff)
```

**输出**

```text
正在计算
True
(15, 5) <class 'tuple'>
15 5
```

**解析**　给 `fn` 赋值时没有执行函数体。计算 `result` 时才会打印“正在计算”。`result` 是一个元组，类似于 JS 中返回一个数组后用 `const [total, diff] = result` 解构。

### 练习 14　哪些参数使用了默认值？

```python
def test(a, b=10, c=20):
    return a + b + c

print(test(1))
print(test(1, 2))
print(test(1, c=3))
print(test(c=3, b=2, a=1))
```

::: details 查看输出与解析

**输出**

```text
31
23
14
6
```

**解析**　普通位置参数按顺序绑定。`test(1, c=3)` 将 1 交给 `a`，显式指定 `c`，只有 `b` 使用默认值 10。关键字参数可以调换顺序。JS 常用对象解构模拟按名传参，Python 在调用语法里就支持按名绑定。

| 独立调用 | 异常 | 为什么 |
|---|---|---|
| `test(1, a=2)` | `TypeError` | 第一个实参 1 已经绑定到 a，运行时又给 a 绑定了第二次 |
| `test(a=1, 2)` | `SyntaxError` | 普通位置参数出现在关键字参数后，代码无法通过语法分析 |
| `test()` | `TypeError` | a 没有默认值，调用时缺少必填参数 |

把语法错误和前面的正确代码写进同一个脚本，整份脚本会在执行前失败。若是运行时错误，报错之前的语句已经执行。实验时请把这些错误调用分别运行。

**异常速查**

| 异常 | 典型触发点 |
|---|---|
| `SyntaxError` | 把 `is not` 写成 `not is`，或把普通位置参数写在关键字参数之后 |
| `TypeError` | 用浮点数做字符串索引，或重复给同一个参数传值 |
| `ValueError` | 切片步长为 0，或 `int("18.9")` 无法把小数文本解析成整数 |
| `IndexError` | 对空字符串访问 `s[0]` |
| `AttributeError` | 输入为 `None`，却继续调用 `.lower()` |

:::

## 1.7.3　默认值的求值时机与空列表 {#defaults}

**执行一次函数定义，默认值表达式就求值一次。** 调用时没有传入对应参数，就使用已保存的默认对象。显式传入 `None`、0、`False` 都属于提供了参数。

**JS 对照**　JS 的 `function add(item, items = [])` 会在每次需要默认值时创建新数组。Python 的 `def add(item, items=[])` 会复用定义时创建的列表。若想模拟 Python 这段代码的行为，可以在 JS 函数外先定义 `const shared = []`，再用 `items = shared`。

### 课堂示范　省略参数和传入 None 的区别

```python
def show(value=100):
    return value

print(show(), show(None), show(0), show(False))
print(show.__defaults__)
```

**输出**

```text
100 None 0 False
(100,)
```

**解析**　`show.__defaults__` 保存这里的位置参数默认值。`(100,)` 是只有一个元素的元组，逗号不可省。JS 的默认参数还会在显式传入 `undefined` 时生效。

### 练习 15　为什么第一次调用得到的 a 也出现了 2？

```python
def add_item(item, items=[]):
    items.append(item)
    return items

a = add_item(1)
b = add_item(2)
c = add_item(3, [])

print(a)
print(b)
print(c)
print(a is b)
print(b is c)
```

::: details 查看输出与解析

**输出**

```text
[1, 2]
[1, 2]
[3]
True
False
```

**解析**　如果紧跟第一次调用立刻打印 `a`，会看见 `[1]`。题目等到三次调用结束后才打印。第二次调用给共享列表追加了 2，`a` 和 `b` 都能看到。第三次调用显式传入 `[]`，因此 `c` 单独指向另一个列表。

:::

### 练习 16　调用者明明传了空列表，为什么没收到修改？

```python
def add_item(item, items=None):
    if not items:
        items = []
    items.append(item)
    return items

data = []
result = add_item(100, data)
print(data)
print(result)
print(data is result)
```

::: details 查看输出与解析

**输出**

```text
[]
[100]
False
```

**解析**　刚进入函数时，`items` 与 `data` 共享列表 A。Python 中空列表为假，`if not items` 成立，函数创建列表 B 并将局部变量 `items` 重新绑定到 B。追加操作落在 B 上，外部的 A 仍为空。在 JS 里，`Boolean([])` 和 `Boolean({})` 都是 `true`，这一点尤其容易混淆。

**修复**　如果约定传入列表就修改它，只有省略或显式传入 `None` 才创建列表，将判断改成 `if items is None:`。其余代码完全不动，三行结果会变成 `[100]`、`[100]`、`True`。写成 `items = items or []` 也会丢掉外部传入的空列表。

:::

## 1.7.6　函数参数传递与对象共享 {#sharing}

**调用时，形参和实参可以指向同一个对象。** 对象被原地修改，所有仍指向它的名字都能观察到变化。只给局部形参重新赋值，调用者的变量仍指向原对象。

| 在函数里执行 | 对列表的作用 | 调用者能否看到变化 |
|---|---|---|
| `data.append(10)` | 追加一个元素 | 能 |
| `data += [10]` | 内置列表原地扩展 | 能 |
| `data = data + [10]` | 拼接出新列表，局部变量改指向 | 原列表不变 |
| `data.clear()` | 清空已有列表 | 能 |
| `data = []` | 创建新空列表，局部变量改指向 | 原列表不变 |

**JS 对照**　`data.push(10)` 会改动传入的数组。`data = [100]` 只改变形参在函数里的绑定。JS 数组上的 `+=` 则会发生类型转换，不能照搬 Python 列表的原地扩展写法。

### 课堂示范　同样是加一个值，为什么结果不同？

```python
def extend_in_place(data):
    data += [3]

def rebind(data):
    data = data + [4]
    return data

a = [1, 2]
extend_in_place(a)
b = rebind(a)
print(a)
print(b)
print(a is b)

s = "Hello"
old = s
s += " Python"
print(s, old, sep=" / ")
```

**输出**

```text
[1, 2, 3]
[1, 2, 3, 4]
False
Hello Python / Hello
```

**解析**　`+=` 的行为由对象类型决定。内置列表会原地扩展，字符串则保留原值，`s` 绑定到拼接结果。读代码时先确认接收者的类型，再看操作有没有修改原对象。

### 练习 17　连续调用两次 process，四个列表各自保存了什么？

先找出第一个 `append` 改了谁，再看 `data = [100]` 发生在什么时刻。预测八行输出，最后检查每个 `is` 和打印结果能否相互印证。

```python
def process(data, result=[]):
    data.append(10)
    result.append(20)
    data = [100]
    return data, result

a = [1, 2]
b, c = process(a)
d, e = process(a)

print(a)
print(b)
print(c)
print(d)
print(e)
print(a is b)
print(b is d)
print(c is e)
```

::: details 查看输出与解析

**输出**

```text
[1, 2, 10, 10]
[100]
[20, 20]
[100]
[20, 20]
False
False
True
```

**解析**　给四个列表分别记一个字母。A 和 B 在调用前就存在，C 和 D 是两次执行 `data = [100]` 时分别创建的。

| 执行时刻 | A · 外部列表 | B · 默认列表 | C 和 D · 两次新建的列表 |
|---|---|---|---|
| 初始状态 | `a → [1, 2]` | `result` 的默认值为 `[]` | 尚未创建 |
| `b, c = process(a)` 后 | `a → [1, 2, 10]` | `c → [20]` | `b → C [100]` |
| `d, e = process(a)` 后 | `a → [1, 2, 10, 10]` | `c`、`e` 都指向 `[20, 20]` | `b → C [100]`，`d → D [100]` |

1. **为什么 a 多了两个 10？** 两次传入的都是 A。每次先执行 `append(10)`，之后 `data = [100]` 才让局部变量离开 A。重新绑定不会撤销已经完成的修改。
2. **为什么 c 也有两个 20？** 两次都省略了 `result`，所以两次追加都落到默认列表 B。`c` 保留对 B 的引用，到最后打印时就能看到第二个 20。
3. **为什么 b 和 d 都是 `[100]`，但身份不同？** 函数体里的 `[100]` 每执行一次就创建一个新列表，分别是 C 和 D。因此 `b == d` 为 `True`，`b is d` 为 `False`。

**复查方法**　先写名字指向的对象，再在对象旁更新内容。像这道题一样，若 `c is e` 为真，且两次打印之间没有修改列表，那么打印出来的内容就应当相同。

:::
