# 测试、调试与编程规范
> 重点是异常处理的执行路线：出错后跳到哪里，哪些行被跳过，finally 什么时候执行。PPT 有两道 assert + try 的原题。

## 测试 | ppt 8–17
保证程序正确的三种手段：**测试**（检查有没有 bug）、**调试**（找出原因并修改）、**异常处理**（程序运行时主动应对错误）。

**单元测试**：设计一组输入，看输出是否符合预期。Dijkstra 的名言说的是：测试只能证明有 bug，不能证明没有 bug，因为输入是穷尽不完的。

设计样例的三条原则：

- 覆盖输入空间：各种类型的输入都要有；
- 覆盖执行路径（白盒测试）：每个分支都要走到；
- 考虑边界：0、大整数、空列表、只有一个元素的列表等。

**例子：判断回文。**按“长度、奇偶、是不是回文”组合设计：`X`（长度 1）、`AA`、`AB`、`eye`、`cry`、`Madam`（大小写）、`I'm Adam`（空格和标点）、`20200202`（数字）。

```py t="求绝对值：两条执行路径" p=15 call="print(abs(5))||print(abs(-2))||print(abs(0))"
def abs(a):
    if a > 0:
        return a
    else:
        return -a
```
>> 用 5 和 −2 就能覆盖两条路径。0 是边界，走 else，−0 仍是 0。

## 常见错误类型 | ppt 19–25、41 | star
| 错误类型 | 原因 | 例子 |
|---|---|---|
| IndexError | 下标越界 | `[1, 2][2]` |
| KeyError | 字典里没有这个键 | `{'a': 1}['b']` |
| TypeError | 对不合适的类型做操作 | `'3' / 4`，`len(3.14)`，`int([10])` |
| ValueError | 类型对，但值不合适 | `int('12a')` |
| NameError | 变量名不存在 | `bf = handsome` |
| AttributeError | 对象没有这个属性或方法 | `(1, 2).append(3)` |
| ZeroDivisionError | 除以 0 | `1 / 0` |
| SyntaxError | 语法错误，少括号、引号等 | `N = len([1, 2]` |
| IndentationError | 缩进不正确 | `def f():` 下一行没缩进 |
| IOError | 输入输出错误，如找不到文件 | `open('没有.txt')` |
| AssertionError | `assert` 的条件为假 | `assert 1 > 2` |

::: trap TypeError 和 ValueError 怎么分
`int('12a')`：int 能接受字符串，只是这个**值**不行，所以是 ValueError。`int([10])`：int 根本不接受列表这种**类型**，所以是 TypeError。
:::

::: more IOError 的真名
Python 3 里 `IOError` 只是 `OSError` 的别名。找不到文件时，实际显示的是它的子类 `FileNotFoundError`，用 `except IOError` 也能捕获到。
:::

```py t="IndexError 的例子" p=23
family = ['dad', 'mom',
          'peppa', 'george']
i = 1
N = len(family)
while i <= N :
    print(str(i)+ ': ' + family[i])
    i = i + 1
```
>> 两个错误：下标应该从 0 开始，而且条件应为 `i < N`。注意报错**之前**已经打印了三行，写答案时别漏。

::: quick 说出错误类型或结果
'3' / 4
'3' * 4 ;; 字符串可以乘整数
int([10])
len(3.1415926)
bf = handsome
int('12a')
int('3.5')
float('abc')
(1, 2).append(3)
{'a': 1}['b']
[1, 2][2]
1 / 0
open('没有.txt')
'2' + 3
:::

## 看懂 Traceback 与调试方法 | ppt 26–37
```py t="一个例子" p=26
#error.py

def func_1(x, y):
    return func_2(x, y)

def func_2(x, y):
    return func_3(x, y)

def func_3(x, y):
    return x / y;

print(func_1(1, 0))
```
>> 报错信息叫 **Traceback（函数调用回溯）**。从上往下是调用的顺序：`<module>` 第 12 行 → func_1 第 4 行 → func_2 第 7 行 → func_3 第 10 行。**最后一行**是错误类型和原因，倒数第二处就是真正出错的位置。所以读报错要**从下往上看**。

```text
Traceback (most recent call last):
  File "D:\error.py", line 12, in <module>      ← 解释器调用 func_1
    print(func_1(1, 0))
  File "D:\error.py", line 4, in func_1         ← func_1 调用 func_2
    return func_2(x, y)
  File "D:\error.py", line 7, in func_2         ← func_2 调用 func_3
    return func_3(x, y)
  File "D:\error.py", line 10, in func_3        ← 错误发生在这里
    return x / y;
ZeroDivisionError: division by zero             ← 错误类型和原因
```

调试的困难在于错误要能重现，而且程序很长。基本策略是**分而治之**：每次排除一部分，逐步缩小到几行。工具有：IDE 的单步调试、Python Tutor、`print` 语句。

### 例题：阿尔法乘积
个位数的阿尔法乘积就是它自己；否则把各位非 0 数字相乘，对结果再求阿尔法乘积。例如 4018224312 → 3072 → 42 → 8。

```py t="修正后的代码" p=39 in="4018224312||12||7"
s = 1
x = int(input())
q = x // 10
if q != 0:
    while q != 0:
        s = 1            #PPT 原文没有这一行
        while x != 0:
            r = x % 10
            x = x // 10
            if r != 0:
                s = s * r
        q = s // 10
        x = s
    x = s
print(x)
```

::: fix 参考代码里的 bug（第 39 页）
PPT 的代码只在最开头写了一次 `s = 1`，第二轮开始时 s 还是上一轮的乘积，没有重置。输入 4018224312 时，第二轮会从 3072 继续往上乘，结果越来越大，循环停不下来。每一轮开始都要把 s 重置为 1。这一页放在“调试”部分，也可能就是留给你找的错误。
:::

## try-except 的执行路线 | ppt 43–47 | star
```text
try:
    需要执行的代码块
except 异常类型1:
    异常类型1的处理代码
except 异常类型2:
    异常类型2的处理代码
except:
    其他异常的处理代码
```

规则只有四条：

1. try 里没出错：执行完 try，**所有 except 都跳过**。
2. try 里某行出错：**该行之后的代码不再执行**，立刻从上往下找匹配的 except，只执行第一个匹配的。
3. 处理完以后，从整个 try 语句的**后面**继续，不会回到出错的地方。
4. 没有匹配的 except：异常传给**调用者**，一层层往上找，都没有就终止程序。

```py id=try1 t="一个例子" p=45 in="16\n2||16a\n2||16\n0"
try:
    x = int(input())
    y = int(input())
    z = x / y
    print("x/y =", z)
except ValueError:
    print("input error")
except ZeroDivisionError:
    print("can't divide by 0")
except:
    print("something wrong")
```
>> 切换三组输入，看执行路线。输入 `16a` 时第 2 行就出错，**第二个数根本没有被读入**。

::: trap 一行输入两个数
PPT 把输入写成 `16 2`，意思是分两行输入 16 和 2。如果真的在一行里输入 `16 2`，`int('16 2')` 会报 ValueError，输出的是 input error。
:::

### finally：无论如何都执行
`finally` 里的代码**总会执行**：没出错执行，出错被捕获也执行，except 里有 `return` 也要**先执行 finally 再返回**。

```py id=fin t="finally" p=46 in="16\n2||16a\n2||16\n0"
def main():
    try:
        x = int(input())
        y = int(input())
        z = x / y
        print("x/y =", z)
    except ValueError:
        print("input error")
        return
    except ZeroDivisionError:
        print("can't divide by 0")
        return
    finally:
        print("garbage in garbage out")
main()
```

### 恢复模型：出错就重来
把 try 放进 `while True`，成功了才 `break`。

```py t="恢复模型" p=47 in="16a\n16\n0\n16\n2"
while True:
    try:
        x = int(input())
        y = int(input())
        z = x / y
        print("x/y =", z)
        break
    except ValueError:
        print("input error")
    except ZeroDivisionError:
        print("can't divide by 0")
    except:
        print("something wrong")
```
>> 输入依次是 16a、16、0、16、2。第一轮读到 16a 就出错，回到循环开头，**从下一行 16 重新开始读 x**。

## assert 与异常的传播 | ppt 48–52 | star
`assert 条件` 或 `assert 条件, 提示文字`：条件为真什么也不做；为假就抛出 AssertionError（带上提示文字）。

```py t="举例" p=50 call="print(average([90, 80]))||print(average([]))"
def average(grades):
    assert len(grades)!=0, 'no data'
    return sum(grades)/len(grades)
```

```py id=first t="代码分析（PPT 原题）" p=51 call="first(2)||first(0)"
def first(x):
    print('1_Starting first')
    try:
        second(x)
    except:
        print('2_Caught at first')
    print('3_Ending first')
def second(x):
    print('4_Starting second')
    try:
        third(x)
    except:
        print('5_Caught at second')
    print('6_Ending second')
def third(x):
    print('7_Starting third')
    assert x < 1
    print('8_Ending third')
```
@17 x = 2 时断言失败，third 里没有 try，异常传给 second
>> `first(2)`：third 的第 8 句不执行；异常在 second 被抓住（第 5 句），**到此为止**，second 正常结束（第 6 句）；first 看到的是一次正常返回，所以第 2 句不执行。`first(0)`：没有异常，第 2、5 句都不执行。

::: tip 异常题的画法
把每个函数写成一条竖线，标出哪些调用**被 try 包住**。异常沿着调用链往回走，遇到的第一个匹配的 except 就把它“消化”掉，从那个 try 语句后面恢复正常执行。
:::

```py t="没有被 try 包住的中间层"
def a():
    try:
        b()
        print('a 正常')
    except ValueError:
        print('a 捕获')
    print('a 结束')
def b():
    print('b 开始')
    c()
    print('b 结束')
def c():
    int('x')
    print('c 结束')
a()
```
@10 异常穿过 b，b 剩下的代码不再执行

## 编程规范 | ppt 54–69
**正确**的代码功能对；**专业**的代码还要可读、可维护、可扩展、简洁、可复用、可测试。

### 命名
- 描述性、简洁：`height_sum`、`average_weight`、`compute_avg(x, y, z)`；
- 多个单词用下划线隔开，一般用小写；
- 除了循环变量，尽量不用单个字母；
- 不用关键字。PPT 说世界上最糟糕的变量名是 `data`（东西），因为它什么也没说。

### 缩进与换行
用空格而不是 Tab，一级 4 个空格。**Python 的缩进是强制的，决定语句块的范围。**

一行太长时：用 `\` 续行（`\` 后面不能加注释），或者放在括号里直接换行。

```py t="两种换行方式" p=63
year, month, day = 2026, 12, 15
hour, minute, second = 8, 0, 0
if 1900 < year < 2100 and 1 <= month <= 12 \
   and 1 <= day <= 31 and 0 <= hour < 24 \
   and 0 <= minute < 60 and 0 <= second < 60:
       print('valid')
month_names = ['Januari', 'Februari', 'Maart',
               'April',   'Mei',      'Juni']
print(len(month_names))
```

第 62 页的缩进错误例子，四处错误分别是：第一行多了缩进、该缩进的没缩进、莫名多缩进、退回的位置对不上。改对以后它是一个求全排列的递归函数，很适合练读代码：

```py t="改正缩进后的 perm" p=62
def perm(l):
    if len(l) <= 1:
        return [l]
    r = []
    for i in range(len(l)):
        s = l[:i] + l[i+1:]
        p = perm(s)
        for x in p:
            r.append(l[i:i+1] + x)
    return r
print(perm([1, 2, 3]))
```
>> 依次把每个元素放到第一位，后面接上剩余元素的全排列。PPT 截图里没有前两行的结束条件和 `r = []`，这里补全了才能运行。

### 空行、空格与注释
- 函数定义前后、不同逻辑段之间用空行隔开；
- 赋值、算术、关系运算符两边加空格：`x = y + 1`；
- 注释写函数的功能和前提条件、设计决策、错误处理、复杂代码的思路。函数说明用三引号写在函数体第一行。

```py t="注释举例" p=69 call="print(abs(-3))" vl="abs(-3)"
def abs(x):
    """
    Assumes x is an int
    Returns x if x >=0 and –x otherwise
    """
    if x < 0:
        return -x
    else:
        return x
```

```py t="正确而不专业的代码" p=55 in="357"
x = int(input())
c = x%10
b = (x%100 - c) // 10
a = (x - ((b*10) + c)) // 100
print(a, b, c)
```
>> 功能是拆出三位数的各位数字，结果正确，但只能处理三位数。更好的写法是循环 `% 10` 和 `// 10`。
