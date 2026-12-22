---
date: 2026-12-22
tags: [Python]
summary: "写在 if False 里的赋值为什么还能让函数报错？用 6 个例子对照 JavaScript，理解 Python 的作用域、LEGB 查找顺序和 global 的作用。"
---

# 第 1 天 · Python 运行机制与作用域

一个函数原本能读到模块里的 `mode`。后来在函数里加了一个 `if False` 分支，只在分支里写了一句 `mode = "调试"`。这行代码永远不会执行，原来的 `print(mode)` 却开始报 `UnboundLocalError`。

要解释这个现象，先把两个问题分开看。

1. **名字属于哪一层作用域？** 编译函数时，Python 会分析整个函数体。
2. **读取之前，这个名字有值吗？** 这取决于本次调用实际执行了哪些语句。

## Python 是怎么运行的？

Python 是编程语言，CPython 是它的一种实现。两者的关系可以类比 JavaScript 和 V8。下面的示例使用 CPython 3.12.10。

```text
.py 源代码 → 词法、语法分析 → 抽象语法树（AST）→ 编译成字节码 → 解释器执行
```

**为什么说 Python 是解释型语言，却还有编译过程？** 编译和解释发生在不同环节。CPython 先把源代码编译成字节码，再由解释器执行字节码。导入模块时，可能在 `__pycache__` 中生成 `.pyc`，供下次导入时复用。缓存里存的是编译结果，程序的输出不会被缓存。

| 对比 | JavaScript · V8 | Python · CPython 3.12 |
|---|---|---|
| 起步 | 可以先生成字节码，由 Ignition 解释执行 | 生成字节码，由解释器执行 |
| 重复执行同类操作时 | 可以通过 JIT 把热点代码编译成机器码 | 可将通用字节码特化，例如针对整数加法使用专用指令 |
| 试一行表达式 | 浏览器 Console 或 Node REPL | 终端输入 `python`，用 `exit()` 退出 |
| 运行脚本 | `node hello.js` | `python hello.py` |

## 从 JavaScript 到 Python 的语法对照

```python
# 每层缩进推荐 4 个空格
def greet(user_name):
    if user_name:
        print("你好", user_name)
    print("欢迎")

greet("小林")
```

第一条 `print` 属于 `if`，第二条仍在函数内，但已经离开 `if`。最后一行顶格，表示在模块中调用函数。

| 用途 | JavaScript | Python |
|---|---|---|
| 代码块 | `{ ... }` | 语句头末尾用 `:`，同一层保持相同缩进 |
| 单行注释 | `//` | `#` |
| 变量与函数 | `userName`、`getUserInfo()` | `user_name`、`get_user_info()` |
| 赋值 | `let age = 18` | `age = 18` |
| 常量 | `const MAX_COUNT = 10` | `MAX_COUNT = 10`，大写是约定，仍可重新赋值 |
| 布尔值与空值 | `true`、`false`、`null` | `True`、`False`、`None` |
| 类名与文件名 | `UserInfo`、`userService.js` | `UserInfo`、`user_service.py` |

## 作用域的四条规则

1. **`if`、`for`、`while` 不创建独立作用域。**
2. **函数会创建局部作用域。**
3. **Python 遵循 LEGB 变量查找规则。**
4. **函数内对变量进行赋值，默认会使其成为局部变量，即使赋值语句没有执行。**

下面的例题都在独立的 Python 环境中运行。先看代码，预测哪些语句会执行，再对照结果。遇到异常时，结果框只保留异常发生前的输出和异常信息的最后一行。

### 规则一　`if`、`for`、`while` 不创建独立作用域

缩进决定哪些语句属于同一个代码块。离开这三种语句的缩进块后，仍然可以在原来的作用域中读取已经赋过值的变量。

#### 例 1　离开 `if` 后，还能读取分支里创建的变量吗？

```python
online = True

if online:
    status = "在线"

print(status)
```

**运行结果**

```text
在线
```

**解释**　条件为真，Python 执行了 `status = "在线"`。这个 `if` 写在模块顶层，`status` 就属于模块。最后一行虽然已经离开了 `if`，仍能读到它。

**换个条件**　如果把第一行改成 `online = False`，分支中的赋值会被跳过。独立运行时，模块中从未给 `status` 赋值，最后一行会抛出 `NameError`。

#### 例 2　`for` 循环结束后，循环变量还在吗？

```python
for letter in "Vue":
    print(letter)

print("循环结束后", letter)
```

**运行结果**

```text
V
u
e
循环结束后 e
```

**解释**　`for` 依次把 `"V"`、`"u"`、`"e"` 赋给同一个名字 `letter`。循环结束后，`letter` 仍然保留最后一次赋给它的值 `"e"`。前三行来自循环体，第四行来自循环外的 `print`。

#### 例 3　`while` 循环体里新建的变量，循环结束后是什么值？

```python
step = 1

while step <= 2:
    last_step = step
    step = step + 1

print(last_step)
print(step)
```

**运行结果**

```text
2
3
```

**解释**　每一轮都先保存当前的 `step`，再把 `step` 加 1。

| 执行时刻 | `last_step` | `step` |
|---|---:|---:|
| 进入循环前 | 还没有值 | 1 |
| 第 1 轮结束 | 1 | 2 |
| 第 2 轮结束 | 2 | 3 |

当 `step` 变成 3，条件不再成立。`last_step` 虽然第一次赋值发生在循环体内，但它和 `step` 都属于模块，所以循环后可以依次读到 `2` 和 `3`。

**JS 对照**　在 JavaScript 的 `if` 或循环体的花括号里用 `let`、`const` 声明的名字有块级作用域。Python 上述三种语句的缩进块没有这层作用域。

### 规则二　函数会创建局部作用域

每次调用函数时，都会创建一个新的局部作用域。参数和函数体内普通赋值创建的名字默认属于本次调用。

#### 例 4　把例 1 的代码放进函数，在哪里还能读取 `status`？

```python
def show_status():
    online = True
    if online:
        status = "在线"
    print(status)

show_status()
print(status)
```

**运行结果**

```text
在线
NameError: name 'status' is not defined
```

**解释**

1. 函数内的 `print(status)` 已经离开 `if`，但仍在 `show_status` 内。它能读取局部变量 `status`，因此先打印 `在线`。
2. 函数返回后，最后一行 `print(status)` 在模块中执行。模块中没有定义 `status`，读取这个名字时抛出 `NameError`。

**对照例 1**　两次都执行了 `if` 里的赋值。例 1 把 `status` 绑定在模块中，例 4 把它绑定在函数内部。判断变量归属时，要看包住这段代码的函数或模块。

### 规则三　Python 遵循 LEGB 变量查找规则

对于普通函数里的名字，按 **L → E → G → B** 理解查找优先级。E 看函数定义时的嵌套关系，从最近的外层函数向外找。

| 层级 | 英文 | 从哪里找 |
|---|---|---|
| L | Local | 当前函数的参数和局部变量 |
| E | Enclosing | 包含当前函数定义的外层函数 |
| G | Global | 定义该函数的模块 |
| B | Built-in | Python 内置名称，例如 `len`、`print` |

#### 例 5　同一个函数里，四次读取的名字分别来自哪一层？

```python
course = "Python"
chapter = "模块中的章节"

def outer():
    chapter = "基础语法"

    def inner():
        topic = "作用域"
        print(topic)
        print(chapter)
        print(course)
        print(len(course))

    inner()

outer()
```

**运行结果**

```text
作用域
基础语法
Python
6
```

**解释**

| 表达式 | 取值位置 | 为什么得到这个结果 |
|---|---|---|
| `topic` | L | `inner` 自己给 `topic` 赋了值，得到 `作用域`。 |
| `chapter` | E | `inner` 没有绑定这个名字，最近的外层函数 `outer` 中有 `chapter`，因此读到 `基础语法`。模块中的同名变量被遮住了。 |
| `course` | G | 两层函数都没有绑定它，在模块里找到 `"Python"`。 |
| `len(course)` | B 和 G | `len` 来自内置作用域，`course` 来自模块。字符串 `"Python"` 有 6 个字符。 |

四次调用的 `print` 也都来自 B。这里的每个名字都要分别判断来源。

### 规则四　未执行的赋值也会影响作用域

Python 在编译函数时会分析整个函数体。只要当前函数中有给某个名字赋值的语句，且没有对它声明 `global` 或 `nonlocal`，这个名字默认就属于当前函数。运行时有没有走到赋值语句，是另一个问题。

#### 例 6　模块中已经有 `mode`，为什么函数内还是读不到？

```python
mode = "普通"

def show_mode():
    if False:
        mode = "调试"
    print(mode)

show_mode()
```

**运行结果**

```text
UnboundLocalError: cannot access local variable 'mode' where it is not associated with a value
```

**解释**

| 阶段 | 发生了什么 |
|---|---|
| 编译函数 | 函数体里有 `mode = "调试"`，所以整个 `show_mode` 中的 `mode` 都按局部变量处理。 |
| 执行分支 | `False` 使分支被跳过，局部变量 `mode` 没有获得值。 |
| 执行 `print(mode)` | 调用 `print` 前要先读取参数 `mode`。读取局部变量时抛出 `UnboundLocalError`，所以没有打印任何正常内容。 |

**为什么 LEGB 没有继续找全局的 `mode`？** 这个名字已经被确定为 L。局部变量还没值时，Python 会直接报错，不会改用 G 中的同名变量。

**只改一行做对照**　把分支里的 `mode = "调试"` 改成 `debug_mode = "调试"`，其余代码不动。

```python
mode = "普通"

def show_mode():
    if False:
        debug_mode = "调试"
    print(mode)

show_mode()
```

**运行结果**

```text
普通
```

**解释**　两段程序都跳过了分支。后一段函数里被赋值的名字是 `debug_mode`，函数只读取 `mode`，因此可以在模块中找到 `"普通"`。把赋值目标从 `mode` 换成 `debug_mode`，编译时被判定为局部变量的名字也跟着换了。

### 怎样区分两种异常？

| 异常 | 例题 | 定位思路 |
|---|---|---|
| `NameError` | 例 4 的最后一行 | 在模块中找不到 `status`。先检查拼写和定义位置。 |
| `UnboundLocalError` | 例 6 函数内的 `print(mode)` | 已确定 `mode` 是局部变量，读取时却没有值。检查本次调用是否在读取前执行了赋值。 |

`UnboundLocalError` 是 `NameError` 的子类，给出的错误信息更具体。

**JS 对照**　假设在同一函数体内，读取 `x` 的语句写在声明前。若后面写的是 `var x = 1`，提前读取会得到 `undefined`。若写的是 `let x = 1`，提前读取会因为暂时性死区而抛出 `ReferenceError`。Python 中，后面的普通赋值 `x = 1` 就足以让 `x` 成为局部变量，提前读取会抛出 `UnboundLocalError`。

## `global` 到底改变了什么？

**`global` 声明一个名字属于当前模块的全局作用域。** 它作用于写下声明的整个函数体。声明本身不会创建值，也不会执行赋值。

```python
theme = "light"

def show_theme():
    print(theme)          # 只读取，直接向外查找

def use_dark_theme():
    global theme          # 声明名字归属
    theme = "dark"        # 执行到这里，模块里的值才改变

show_theme()              # light
use_dark_theme()
show_theme()              # dark
```

如果只删掉 `global theme`，`use_dark_theme` 中的赋值就只影响它自己的局部变量。两次调用 `show_theme()` 都会打印 `light`。

| 你的意图 | 写法 |
|---|---|
| 仅读取模块里的名字 | 函数中没有同名局部绑定时，可以直接读取 |
| 创建或更新当前函数的局部变量 | 直接赋值 |
| 在函数中给模块变量重新赋值 | 先声明 `global theme`，再赋值 |
| 在嵌套函数中给外层函数已有的变量重新赋值 | 使用 `nonlocal` 声明这个名字 |

**语法细节**　在同一个函数体里，`global theme` 必须写在对 `theme` 的使用或赋值之前。先使用再声明会在编译时触发 `SyntaxError`。

**和 JS 的关键区别**　JS 函数内没有同名局部声明时，`theme = "dark"` 会沿作用域链给已有的外层绑定赋值。Python 在函数里写同样的赋值，默认会把 `theme` 认作局部变量。实际开发时，优先用参数和返回值传递数据，更容易看清谁改变了状态。

## 读代码的顺序

1. **圈范围**　区分模块、外层函数和当前函数。每个函数单独看。
2. **看归属**　检查当前函数的参数、赋值和 `global`、`nonlocal` 声明。
3. **走路径**　按调用顺序追踪本次实际执行的语句。每次调用都重新记录局部变量。
4. **记结果**　按顺序写下已输出的内容。出现异常时，标出具体表达式、异常类型和原因。未捕获的异常会中断后续执行。

### 四个复习问题

- Python 既然要编译，为什么还常被称为解释型语言？
- 在 Python 中，代码块、作用域和实际执行路径分别决定什么？
- 为什么一个永远不执行的赋值仍可能影响函数中另一行代码？
- `global` 声明生效和模块变量的值发生变化，分别在什么时候？
