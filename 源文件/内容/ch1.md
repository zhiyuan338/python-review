# Python 程序设计基础
> 数据类型、运算、分支、循环、函数。读代码题的基本功都在这里：整除、取余、循环边界、局部变量。

## 内存与数据类型 | ppt 5–10
程序运行时，**代码和数据都放在内存里**。内存由许多存储单元组成，每个单元放 1 个字节（8 个比特），并且有一个编号，叫**地址**。读写数据就是按地址找到单元。

为什么要分数据类型？两个原因：

- 不同数据需要的**空间大小**不同：1、300、70000 放进内存占的字节数可以不一样。
- 同样大小的空间，**编码方式**不同：整数 `3` 和实数 `3.0` 在内存里的比特完全不一样。

| 类型 | 名字 | 例子 |
|---|---|---|
| 布尔 | `bool` | `True`，`False` |
| 整数 | `int` | `10`，`-20`，`0` |
| 实数 | `float` | `1.314`，`3.14e-10`，`4E5` |
| 复数 | `complex` | `3+4j`，`3J` |
| 复合类型 | | 类、列表、元组、集合、字典 |

::: quick 看一眼就说出类型
type(520) ;; 不带小数点就是 int
type(3.0)
type(4E5) ;; 只要用了指数写法，就是 float，哪怕值是整数
type(True)
type(3+4j)
type('520') ;; 引号里的数字是字符串
:::

## 变量与命名规则 | ppt 11–14
通常的变量模型（C、Java）：变量是一个**盒子**，名字对应一块固定的内存，先定义、有固定类型、值可以改。Python 的模型不一样：变量是**指针**，贴在数据上。这一点留到[第 3 章](#ch3)细讲，它是很多考题的根源。

命名规则：

- 只能包含字母、数字和下划线；
- 第一个字符不能是数字；
- 不能用关键字，如 `if`、`True`、`class`；
- 区分大小写，`sum` 和 `SUM` 是两个变量。

| 合法 | 非法 | 为什么非法 |
|---|---|---|
| `_BandNames` | `Magic1+1` | 含 `+` |
| `TFBoys` | `183club` | 数字开头 |
| `S_H_E` | `S.H.E` | 含 `.` |
| `F4` | `Y-Star` | 含 `-`，会被当成减法 |
| `Twins` | `Robynn&kendy` | 含 `&` |
| `凤凰传奇` | `Angel Girl` | 含空格 |

::: more 关于中文变量名和你笔记里的一句话
Python 3 的标识符支持 Unicode，所以 `凤凰传奇 = 1` 可以运行。你在第一讲笔记里写“Unicode 编码（2 个字节）”，这个说法要改一下：Unicode 是给每个字符一个编号，**不是固定 2 个字节**。例如 UTF-8 里英文占 1 字节，常用汉字占 3 字节。
:::

## 整数与进制转换 | ppt 16–25
很多语言的整数有取值范围（例如 4 字节的 int 是 −2³¹ ～ 2³¹−1），超出就溢出。《吃豆人》的 Kill Screen（最多 255 级）就是这么来的。**Python 3 的整数没有范围限制，也没有无符号整型。**

### R 进制转十进制：按权展开
每一位数字乘以它的权（R 的幂），再相加：

- `0b11001010` = 2¹ + 2³ + 2⁶ + 2⁷ = 202
- `0o3407` = 7×8⁰ + 0×8¹ + 4×8² + 3×8³ = 1799
- `0x3C` = 12×16⁰ + 3×16¹ = 60

### 十进制转 R 进制：除 R 取余
不断除以 R，记下余数，**最后得到的余数是最高位**。例如 59 = `0b111011`。

### 二进制与十六进制
每 4 位二进制正好对应 1 位十六进制：`0b1011010` → `0101 1010` → `0x5A`；`0xF728` → `1111 0111 0010 1000`。

[[base]]

::: quick
0b11001010
0o3407
0x3C
bin(59) ;; bin() 返回的是字符串
hex(0b1011010)
int('1010', 2) ;; 第二个参数说明字符串是几进制
int('3C', 16)
2 ** 100 ;; 不会溢出
:::

## 实数与精度 | ppt 26–30
实数按 IEEE 754 标准存：符号位 S、指数位 E、小数位 F。单精度的值是 (−1)^S × 2^(E−127) × 1.F。

PPT 的例子，把 6.5 转成单精度：

1. 进制转换：6.5 = 110.1（二进制）
2. 规格化：110.1 = 1.101 × 2²
3. 指数位：2 + 127 = 129 = `10000001`
4. 拼起来：`0 10000001 10100000000000000000000`

[[ieee]]

整数与实数的区别：整数**精确**且没有范围限制；实数**不精确**，范围和精度都有限。需要精确小数时用标准库的 `decimal.Decimal`。

::: trap 浮点数不精确
`0.1 + 0.2 == 0.3` 是 `False`。读代码题里如果看到用 `==` 比较小数，要警惕。
:::

::: quick
0.1 + 0.2
0.1 + 0.2 == 0.3
1.0e8
-22.51e-6
:::

## 算术运算与类型转换 | ppt 33–37 | star
| 运算符 | 功能 | 结果类型 | 例子 |
|---|---|---|---|
| `+` `-` `*` `**` | 加减乘、乘方 | 两个 int 得 int，有 float 就得 float | `3 ** 2` 得 `9` |
| `/` | 除法 | **永远是 float** | `6 / 2` 得 `3.0` |
| `//` | 取整除法 | 两个 int 得 int，有 float 得 float | `5.6 // 2.0` 得 `2.0` |
| `%` | 求余 | 同上 | `12 % 7` 得 `5` |

PPT 的总结：相同类型做算术运算，除了 `/`，其他都不改变类型。

**自动转换**由窄到宽：bool → int → float。**强制转换**写作 `类型(表达式)`，例如 `int(2.6)` 得 2，是直接砍掉小数部分，不是四舍五入。

[[arith]]

::: trap // 是向下取整，不是去掉小数
`-7 // 2` 等于 −4（向数轴左边取整），不是 −3。取余满足恒等式 `a == (a // b) * b + a % b`，所以 `-7 % 2` 等于 1，**余数的符号跟除数走**。而 `int(-3.5)` 是向 0 截断，得 −3。
:::

```py t="PPT 的例子：圆面积" p=35
pi = 3.14
r = 2.0
#计算圆面积
area = pi * (r ** 2)
r = r + 1
area = pi * (r ** 2)
print(area)
```
@5 r 先取出旧值 2.0，加 1 得到 3.0，再让 r 指向 3.0
@6 重新计算，用的是新的 r
>> 赋值语句先算右边，再把结果交给左边的变量。`r = r + 1` 不会自动更新前面算好的 `area`，所以必须再写一次。

```py t="类型转换综合" p=37
print(5/-2 + int(5.0*(5.0/2)))
```
>> 一步一步来：`5/-2` 是 −2.5；`5.0/2` 是 2.5，乘 5.0 得 12.5，`int` 砍成 12；−2.5 + 12 = 9.5。

::: quick
7 / 2
6 / 2 ;; 注意是 3.0，不是 3
7 // 2
7.0 // 2 ;; 有 float，结果就是 float
-7 // 2
-7 % 3
7 % -3
int(2.9)
int(-2.9)
2 ** 3 ** 2 ;; 乘方从右往左结合：2 ** 9
-2 ** 2 ;; 乘方比负号优先
True + 2 ;; True 当 1 用
round(2.5) ;; 恰好一半时取偶数
round(3.5)
:::

## 输入与输出 | ppt 39–41
`print(数据1, 数据2, …)` 在一行里输出多个数据，**默认用一个空格隔开，结尾自动换行**。`end=''` 可以取消换行，`sep` 可以换分隔符。

`input("提示")` 先显示提示，再读入一行。**返回值永远是字符串**，要数字得自己转：`int(input())`。

```py t="输出多个数据" p=39
print("悬崖边上放了", 1, "个Warning")
print("的牌子，结果只有程序猿掉了下去")
```

```py t="输入举例" p=41 in="120"
print("黄忠60岁跟刘备")
print("姜子牙80岁为丞相")
print("孙悟空500岁西天取经")
y = input("知道白素贞几岁开始谈恋爱吗？")
print("白素贞", int(y), "岁才开始谈恋爱")
print("年轻人，你说你急神马急？")
```

::: trap 写答案时别丢空格
`print("a", 1, "b")` 输出 `a 1 b`，逗号处有空格；`print("a" + "b")` 输出 `ab`，没有空格。考试写结果时这两种要分清。
:::

::: quick
print('a', 1, 'b')
print('a' + 'b')
print(1, 2, sep='-')
print('a', end=''); print('b')
print('3' + '4')
'3' + 4 ;; 字符串不能和整数相加
:::

## 关系运算与逻辑运算 | ppt 43–48 | star
关系运算符：`<` `<=` `>` `>=` `==` `!=`，结果是 `True` 或 `False`。一个等号是赋值，两个等号才是比较。

```py t="关系表达式" p=45
y = 5
x = (y < 4)
print(x)

flower = "flower"
kong = 0
se = 1
print(flower != flower)
print(kong == se)
```
>> `flower != flower` 比较的是变量自己和自己，当然是 `False`。`kong == se` 比较 0 和 1，也是 `False`。

逻辑运算符：`and`（两边都真才真）、`or`（有一个真就真）、`not`（取反）。

| a | b | a and b | a or b | not a |
|---|---|---|---|---|
| 真 | 真 | 真 | 真 | 假 |
| 真 | 假 | 假 | 真 | 假 |
| 假 | 真 | 假 | 真 | 真 |
| 假 | 假 | 假 | 假 | 真 |

::: fix 连写比较的含义（第 43 页）
PPT 说 `a > b == c` 等价于 `(a > b) == c`，并把六个运算符分成高低两级优先级。这是 C 语言的规则。**在 Python 里六个关系运算符优先级相同，连写表示“同时成立”**：`a > b == c` 等价于 `(a > b) and (b == c)`。例如 `5 > 3 == True`，按 PPT 的说法是 True，Python 实际输出 False。考试如果出现，先按 Python 的真实规则算；拿不准可以提前问一下老师。
:::

[[chain]]

::: more and / or 返回的是操作数本身
`and`、`or` 不一定返回布尔值：`a or b` 在 a 为真时直接返回 a，否则返回 b；`a and b` 在 a 为假时直接返回 a，否则返回 b。而且能提前确定结果时，右边根本不会执行（短路）。
:::

::: quick
1 < 2 < 3
5 > 3 == True ;; (5 > 3) and (3 == True)
3 and 5
0 or 'a'
not 0
bool('') ;; 空串、0、空列表、None 都是假
bool('False') ;; 非空字符串就是真
not 1 == 2 ;; not 的优先级比 == 低
:::

## 分支结构 if | ppt 50–56
三种形式：单独的 `if`；`if … else`；`if … elif … else`。条件后面有冒号，语句块靠**缩进**确定范围。

```py t="程序员买包子" p=54 in="1||0" vl="看到西瓜||没看到西瓜"
see = int(input())

# what the wife thought
print("wife:")
print("BuyBaoZi(10)")
if see:
    print("BuyWatermelon(1)")

# what the husband thought
print("husband:")
if see:
    print("BuyBaoZi(1)")
else:
    print("BuyBaoZi(10)")
```
>> PPT 用 `see_watermelon()` 表示条件，这里换成输入，方便你切换两种情况看执行路线。

```py t="缩进决定归属" p=55 in="3||5" vl="猜中||没猜中"
target = 3          #PPT 原文是 random.randint(1, 5)
guess = input()
guess = int(guess)
if guess != target:
    print("Hello")
else:
    print("Good-bye")
print("World")
```
>> `print("World")` 没有缩进，不属于 `else`，所以**两种情况都会执行**。`random.randint(1, 5)` 取 1～5，两端都包含。

::: trap elif 只走第一个成立的分支
从上往下检查，遇到第一个为真的条件就执行它，后面的条件不再看，哪怕也成立。换成几个并列的 `if`，则每个都会检查。
:::

```py t="elif 与并列 if 的区别"
x = 95
if x >= 60:
    print('及格')
elif x >= 90:
    print('优秀')

if x >= 60:
    print('A')
if x >= 90:
    print('B')
```

## 循环结构 for / while | ppt 58–66 | star
`for x in 序列:` 逐个取出元素。最常见的是 `range(start, stop, step)`：从 start 开始，每次加 step，**到达或超过 stop 就结束，不包含 stop**。start 默认 0，step 默认 1，可正可负。

[[range]]

```py t="Frog lifetime（缩短版）" p=61
# Frog lifetime，PPT 原文从 155 开始
for days in range(3, 0, -1):
    print(days, ":")
    print("work all day")
    print("sleep all night")

print("die quietly")
```
>> `range(155, 0, -1)` 取 155、154、…、1，共 155 次，不包含 0。

`while 表达式:` 条件为真就一直循环，每轮开始前检查一次。PPT 第 63 页的段子说的就是死循环：妻子说“while you are out, buy some milk”，在外面这个条件一直成立，所以程序员再也没回家。

```py id=rev t="分析程序输出结果（PPT 原题）" p=64
x = 1536
y = 0
while x != 0 :
    y = y * 10 + x % 10
    x = x // 10

print (y)
```
@4 x % 10 取出最后一位，接到 y 的末尾
@5 x // 10 去掉最后一位
>> 这是“反转整数”的固定套路：`% 10` 取个位，`// 10` 删个位。考试时列一张表，每轮写下 x 和 y 的值，就不会错。点“变量表”可以看到标准写法。

```py t="break：青蛙 again" p=66
food = 0
fat = 0.5
for days in range(155, 0, -1):
    print("work all day")
    if(food+fat < 0.01):
        break
    print("sleep all night")
    fat = fat - 0.2   #为了看到 break 生效而加的一行

print("die quietly")
```
>> `break` 立刻跳出**最近的一层**循环。PPT 原文没有最后那句减法，`food+fat` 恒为 0.5，所以 `break` 永远不触发。

```py t="break 只跳出一层"
for i in range(3):
    for j in range(3):
        if j == 1:
            break
        print(i, j)
```

::: quick
list(range(5))
list(range(1, 10, 3))
list(range(5, 0, -1))
list(range(5, 0)) ;; 步长是 +1，起点已经超过终点，一次都不执行
list(range(0, 10, 5)) ;; 不包含 10
:::

## 位运算与例题：实数解码 | ppt 67–75 | star
| 运算 | 规则 | 例子 |
|---|---|---|
| `&` 与 | 都是 1 才得 1 | `3 & 5` = 1 |
| `¦` 或 | 有 1 就得 1 | `3 ¦ 5` = 7 |
| `^` 异或 | 相同为 0，不同为 1 | `57 ^ 42` = 19 |
| `~` 取反 | 每位翻转，等于 −x−1 | `~5` = −6 |
| `<<` 左移 | 低位补 0，等于乘 2ⁿ | `5 << 2` = 20 |
| `>>` 右移 | 低位丢弃，等于整除 2ⁿ | `37 >> 3` = 4 |

[[bits]]

```py id=bitcount t="代码分析（PPT 原题）" p=72
count = 0
num = 9999	  #0x270F
x = num
while x != 0 :
    count = count + 1
    x = x & (x - 1)
print(count)
```
@6 x & (x - 1) 会把 x 最右边的一个 1 变成 0
>> 关键结论：`x & (x-1)` 每次消掉一个 1，所以循环次数就是 **x 的二进制里 1 的个数**。9999 = `0x270F` = `0010 0111 0000 1111`，有 1 + 3 + 0 + 4 = 8 个 1。

### 例题：实数解码
规则：用 32 位整数描述一个实数，低 28 位是有效数字，高 4 位是指数部分 N。N 大于 8 时除以 10 的 (N−8) 次方，否则乘以 10 的 N 次方。

- 取低 28 位：`value & 0x0FFFFFFF`，用“与”把高 4 位清零；
- 取高 4 位：`value >> 28`，把低 28 位移走。

```py t="参考代码" p=75 in="0476909D||119FDEC7||9502786A||A668424F||B0000F32"
value = input()
value = int(value, 16)  #十六进制
N = value >> 28
result = value & 0x0FFFFFFF
if N > 8 :
    N = N - 8
    for i in range (1, N+1) :
        result = result / 10
else :
    for i in range(1, N+1) :
        result = result * 10
print(result)
```
>> 样例表里的 `9D 90 76 04` 是内存中的字节顺序（低字节在前），输入程序时要倒过来写成 `0476909D`。N = 0 时循环一次也不执行，`result` 保持 int，输出没有小数点；只要做过一次 `/`，就变成 float。

::: fix 最后一组样例（第 68 页）
PPT 表格写的解码结果是 3.89。实际运行这段参考代码，连续除以 10 三次，输出的是 `3.8899999999999997`，这是浮点误差的真实例子。
:::

::: quick
5 << 2
37 >> 3
6 ^ 3
~5
12 & 10
12 | 10
:::

## 函数、实参与形参 | ppt 77–81 | star
`def 函数名(参数):` 定义函数，`函数名(实参)` 调用。**定义时不执行函数体，调用时才执行。**实参可以是常量、变量、表达式；形参必须是变量名，相当于函数里的局部变量。

```py t="函数定义举例" p=78 call="print(WhoWin('S', 'J'))||print(WhoWin('S', 'B'))||print(WhoWin('J', 'S'))"
def WhoWin(child1, child2):
    if(child1 == child2):
        result = 0
    elif(child1 == 'S' and child2 == 'J'):
        result = 1
    elif(child1 == 'S' and child2 == 'B'):
        result = -1
    elif(child1 == 'J' and child2 == 'B'):
        result = 1
    return result
```
>> 这个函数只写了一半的情况。试试第三个调用 `WhoWin('J', 'S')`：所有条件都不成立，`result` 从来没有被赋值，执行 `return result` 时报 `UnboundLocalError`。

```py id=daydream t="实参与形参举例" p=80
def DayDreaming(salary, cars, houses):
    salary = salary * 3
    cars += 2
    houses += 1
def main():
    salary = 6000
    nCars = 0
    nHouses = 0
    DayDreaming(salary, nCars, nHouses)
    print(salary, nCars, nHouses)
main()
```
@2 只是让形参 salary 改指向 18000，main 里的 salary 不受影响
>> 输出 `6000 0 0`，果然是白日梦。`DayDreaming` 和 `main` 各有一个叫 `salary` 的变量，**同名但互不相干**。

**局部变量**：在函数里赋值的变量，只在本函数内有效；不同函数可以用相同的名字；形参也是局部变量。

::: trap 没有 return 就返回 None
函数没有执行到 `return`，返回值是 `None`。所以 `print(f())` 可能先输出函数内部打印的内容，再输出一行 `None`。
:::

```py t="return 与 print 的区别"
def f(x):
    print(x * 2)
def g(x):
    return x * 2
a = f(3)
b = g(3)
print(a, b)
```

## 内置函数与模块 | ppt 82–85
内置函数直接用：`round()`、`max()`、`pow()`、`int()`、`float()`、`bool()`、`input()`、`print()`。更多功能放在**模块**里（包含源代码的文件），先 `import`，再用模块名作前缀：`math.sqrt(2)`、`random.randint(0, 3)`。

```py t="使用 random 模块" p=85 notrace
import random
random.seed(1)   #固定随机序列，PPT 原文没有这一行
def talk_to_wife():
    words = ["恩!","好的!","然后呢?","有道理"]
    for times in range(10):
        i = random.randint(0,3) #0~3
        print(words[i])

talk_to_wife()
```
>> `random.randint(0,3)` **两端都包含**，正好对应下标 0～3。它和 `range(0,3)` 不含右端的规则不同，别混。

::: quick
import math; math.cos(0)
max(3, 7, 5)
pow(2, 10)
float('3.5')
int('3.5') ;; int 只能转整数样子的字符串
:::
