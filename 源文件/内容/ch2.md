# 数据集合
> 字符串、列表、元组、集合、字典。考点最密集的一章：切片边界、引用与复制、哪些函数会改原对象。

## 五种集合怎么选 | ppt 25–30
很多数据需要组织起来一起管理。传统数组长度固定、元素类型相同、只有数据没有操作；Python 的集合（Collection，也叫容器 Container）更灵活，还自带各种函数。

| | 字符串 | 列表 | 元组 | 集合 | 字典 |
|---|---|---|---|---|---|
| 写法 | `'abc'` | `[1, 2]` | `(1, 2)` | `{1, 2}` | `{'a': 1}` |
| 能按位置取 | 是 | 是 | 是 | 否 | 按键取 |
| 可修改 | **否** | 是 | **否** | 是 | 是 |
| 允许重复 | 是 | 是 | 是 | **否** | 键唯一 |
| 空的写法 | `''` | `[]` | `()` | `set()` | `{}` |

PPT 用四个特点来描述集合：有序性（Ordered）、排序性（Sorted，按值的大小）、索引（Indexed）、独特性（Unique）。注意“有序”只是说元素有先后位置，不代表按大小排好。

## 字符串基础 | ppt 4–10
字符串用单引号或双引号括起来。下标从 0 开始，长度为 N 时下标范围是 0～N−1。`len(s)` 返回长度，空格和标点都算。

```py t="定义与输出" p=4
def main():
    riddle = "what is the longest word in the world"
    print(riddle)
    print('smile')
main()
```

**拼接**用 `+`，只能两边都是字符串，`"ab" + 2` 会报 TypeError。**拼接不会自动加空格。**

```py t="字符串拼接" p=7
s1 = "Smile "
s2 = "And Remain Smile"
s = s1 + s2
print(s)
```

```py t="拼接与不可变（猜猜 s3）" p=23
s1 = 'python programming'
s2 = 'A'
s3 = 'I got an' + s2 + 'in' +s1
print(s1)
print(s2)
print(s3)
```

::: fix s3 的内容（第 23 页）
PPT 画的 s3 是 `'I got an A in python programming'`，但代码里引号内没有空格，实际结果是 `I got anAinpython programming`。写答案时严格照引号里的字符抄。
:::

**比较**按字典序：从左往右逐个字符比编码，分出胜负就停；如果一个是另一个的前缀，短的更小。大写字母的编码都小于小写字母。

[[strcmp]]

```py id=lollipop t="代码分析（PPT 原题）" p=9
def main():
    word = "ijklmnop"
    s = ""
    length = len(word)
    for i in range(length // 2):
        if i < 2 :
            c1 = word[3]
            c2 = word[6-3*i]
        else :
            c1 = word[6*(i-2)]
            c2 = word[7]
        s = s + c1 + c2
    print(s)
main()
```
>> 先给 word 标下标：i0 j1 k2 l3 m4 n5 o6 p7。循环 4 次：i=0 取 l、o；i=1 取 l、l；i=2 取 i、p；i=3 取 o、p。拼起来是 lollipop。这类题**先标下标再算**，不要心算。

遍历字符串有两种方法，效果相同：

```py t="遍历字符串" p=10
s = "Do it!"
for i in range(len(s)):
    ch = s[i]
    print(ch, end='')
print()
for ch in s:
    print(ch)
```
>> `print(ch)` 每个字符占一行；加了 `end=''` 就不换行。

::: quick
len('Good job!')
'smile'[0]
'smile'[5] ;; 最大下标是 4
'smile'[-1] ;; 负数从右边数
"America" < "China"
"Love" > "Life" > "Freedom"
"Love" != "Possession"
"ab" < "abc"
'a' < 'B' ;; 小写字母编码大于大写字母
'10' < '9' ;; 字符串比较看字符，不看数值
'ab' * 3
:::

## 字符串函数与子串 | ppt 11–15 | star
设 `s = 'this is a Test '`（末尾有一个空格）：

| 函数 | 例子 | 结果 |
|---|---|---|
| split 分割 | `s.split(' ')` | `['this', 'is', 'a', 'Test', '']` |
| upper / lower | `s.upper()` | `'THIS IS A TEST '` |
| replace 替换 | `s.replace('is','e')` | `'the e a Test '` |
| find 查找 | `s.find('is')` | `2`（首次出现的下标，找不到得 −1） |
| strip 去首尾 | `s.strip()` | `'this is a Test'` |
| startswith / endswith | `s.startswith('th')` | `True` |
| title 首字母大写 | `s.title()` | `'This Is A Test '` |
| isalpha 全是字母 | `s.isalpha()` | `False`（有空格） |
| isdigit 全是数字 | `'520'.isdigit()` | `True` |
| isspace 全是空白 | `'   '.isspace()` | `True` |
| in 包含 | `'his' in s` | `True` |

::: fix split(' ') 的结果（第 11 页）
PPT 写的结果是 `['this', 'is', 'a', 'Test']`。因为 s 末尾有空格，`s.split(' ')` 实际会多一个空串：`['this', 'is', 'a', 'Test', '']`。不带参数的 `s.split()` 才是按连续空白分割，没有空串。
:::

::: trap 字符串函数不改原串
字符串**不可改变**。`s.upper()` 返回一个新字符串，s 还是原来的样子。要保留结果必须写 `s = s.upper()`。
:::

```py t="返回新串，原串不变"
s = 'Hello'
s.upper()
print(s)
t = s.replace('l', 'L')
print(s, t)
s = s.lower()
print(s)
```

### 子串（切片）
`s[m:n]` 取下标 m 到 n−1，**含头不含尾**，长度是 n−m。m 省略为 0，n 省略为末尾。越界不会报错，能取多少取多少。

[[slice]]

```py t="抽取第一个括号里的内容" p=15 call="s = 'Prof(Walker)White'\nprint(firstparens(s))" vl="Prof(Walker)White"
def firstparens(str):
    start = str.find('(')
    tail = str[start+1:]
    end = tail.find(')')
    return tail[:end]
```
>> `find` 找到左括号的下标 4，`tail` 从下标 5 开始是 `Walker)White`，再找右括号，切到它前面为止。

::: quick 设 s = 'Hello all'（第 14 页的题）
s = 'Hello all'; s[3:6] ;; 包含下标 5 的空格
s = 'Hello all'; s[:4]
s = 'Hello all'; s[6:]
s = 'Hello all'; s[-3:]
s = 'Hello all'; s[::-1] ;; 步长 −1，整串反转
s = 'Hello all'; s[5:100] ;; 切片越界不报错
s = 'Hello all'; s[3:3]
' a b '.strip()
'a,b,,c'.split(',')
'hello'.find('z')
'hello'.replace('l', '')
:::

## 字符编码与不可改变 | ppt 16–23
字符在内存里存的是编号。ASCII 用 7 位，最多 128 个字符；Unicode 给世界上的文字统一编号。`ord('A')` 得 65，`chr(65)` 得 `'A'`。`'0'` 的编码是 48，`'a'` 是 97。

转义字符：`'\n'` 换行，`'\t'` 制表，`'\\'` 反斜杠，`'\''` 单引号，`'\"'` 双引号。它们**各算一个字符**。

```py t="字符串不可改变" p=22
s = 'beef'
s[3] = 'r'
```
>> 报 TypeError。正确做法是创建一个新串再让变量指向它：`s = 'beer'`。

::: quick
ord('A')
chr(97)
ord('c') - ord('a')
len('a\nb') ;; \n 是一个字符
print('a\tb\\c')
'华'.isalpha() ;; PPT 说只包含 a-z，实际上汉字也算字母
:::

## 列表基础与函数 | ppt 32–42 | star
列表是一组**能按位置访问、可修改、允许重复**的数据，长度可以变化，元素类型可以不同。用 `[]` 创建，`L[i]` 访问，`L[1] = 965` 修改。下标越界报 IndexError。

列表比较也是逐个元素比，直到分出胜负：`['b', 1, 3.14, True] > ['a', 2, 3.15, True]` 是 `True`，因为第一个元素就分出来了。`+` 拼接得到**新列表**。

```py t="添加元素" p=39
family1 = ['dad']
family2 = ['mom']
family = family1 + family2
family.append('Peppa')
family.append('George')
print(family)
print(family1)
```

### 哪些改原列表，哪些返回新东西
设 `L = [10, 20, 30, 40]`：

| 操作 | 改不改 L | 返回值 |
|---|---|---|
| `len(L)` `max(L)` `min(L)` `sum(L)` | 不改 | 4、40、10、100 |
| `10 in L` | 不改 | `True` |
| `sorted(L)` | **不改** | 排好序的新列表 |
| `L.index(30)` `L.count(10)` | 不改 | 2、1 |
| `L.copy()` | 不改 | 新列表 |
| `del L[1]` | 改 | 是语句，没有返回值 |
| `L.append(50)` | 改 | `None` |
| `L.extend([50])` | 改 | `None` |
| `L.insert(1, 15)` | 改，其余右移 | `None` |
| `L.remove(20)` | 改，删首次出现的**值** | `None` |
| `L.pop()` / `L.pop(2)` | 改，删末尾 / 删下标 2 | **被删的元素** |
| `L.sort()` `L.reverse()` | 改 | `None` |

[[listplay]]

::: trap 把 sort 的结果赋给变量
`L = L.sort()` 之后 L 变成了 `None`。会修改列表的成员函数（除了 `pop`）都返回 `None`。想要新列表用 `sorted(L)`。
:::

::: trap append 和 extend
`L.append([1, 2])` 把整个列表当成**一个元素**放进去，长度 +1；`L.extend([1, 2])` 把元素一个个放进去，长度 +2。
:::

```py t="综合练习"
L = [10, 20, 30, 40]
L.append([1, 2])
L.extend([1, 2])
print(L, len(L))
x = L.pop(1)
L.remove(30)
L.insert(0, x)
print(L)
M = sorted([3, 1, 2])
N = [3, 1, 2].sort()
print(M, N)
```

::: trap 不要用 list、str、sum 当变量名
PPT 里为了好懂写了 `list = [10, 20, 30, 40]`，这会把内置的 `list` 盖掉，之后再调用 `list('abc')` 就报 TypeError。读代码时看到 `list`、`str`、`dict` 要先判断它是变量还是类型。
:::

::: quick
[1, 2] + [3]
[0] * 3
[1, 2, 3][1:]
print([1, 2, 3].append(4)) ;; append 返回 None
[10, 20, 30].index(20)
[3, 1, 2] < [3, 2]
L = [1, 2, 3]; L[3]
L = [1, 2, 3]; L[1:2] = [7, 8, 9]; L
max(['b', 'abc', 'B'])
:::

## 引用与复制 | ppt 43–49、73–75 | star
**全课最容易考的点。**列表对象放在堆里，变量里存的只是一个**引用**（地址）。`b = a` 复制的是引用，两个变量指向同一个列表；`a.copy()` 才会新建一个列表。

```py id=alias t="boy2 = boy1：同一个列表" p=44
boy1 = [26, 7, 1.72, 62.5]
boy2 = boy1
boy2[1] = 9  #去了一趟韩国
boy2.append('handsome')
print(boy1) #???
```
@2 只复制引用，没有新建列表
@3 通过 boy2 修改，boy1 看到的也变了

```py id=copy1 t="boy2 = boy1.copy()：两个列表" p=45
boy1 = [26, 7, 1.72, 62.5]
boy2 = boy1.copy()
boy2[1] = 9  #去了一趟韩国
boy2.append('handsome')
print(boy1) #???
```

### 嵌套列表的复制：浅层复制
`copy()` 只复制最外面一层。里层的列表还是共享的。

```py id=shallow t="二维列表的复制" p=74
a1 = [[5, 9, 6], [8, 8, 6]]
a2 = a1.copy()
a2[0][0] = 8
a2[0][1] = 8
print(a1) #???
```
@2 外层列表是新的，但两个元素仍指向原来的两个小列表
>> 逐步执行时看箭头：a1 和 a2 各有一个外层框，里面的箭头却指向同样的两个小列表。

```py t="浅复制后，换掉整行就互不影响"
a1 = [[5, 9, 6], [8, 8, 6]]
a2 = a1.copy()
a2[0] = [0, 0, 0]
a2[1][0] = 7
print(a1)
print(a2)
```
>> `a2[0] = …` 改的是 a2 自己的外层框；`a2[1][0] = …` 顺着箭头改到共享的小列表。**看等号左边有几层下标，走到哪一层就改哪一层。**

### 列表作为函数参数
传的是引用。函数里**修改元素**会影响外面；函数里给形参**重新赋值**不影响外面。

```py t="用列表作为参数：美梦成真" p=48
def DayDreaming(list):
    list[0] = list[0] * 3
    list[1] += 2
    list[2] += 1
def main():
    info = [6000, 0, 0] #salary,cars,houses
    DayDreaming(info)
    print(info[0], info[1], info[2])

main()
```

```py t="修改元素 和 重新赋值"
def f(a, b):
    a.append(4)
    b = b + [4]
    b.append(5)
x = [1, 2, 3]
y = [1, 2, 3]
f(x, y)
print(x)
print(y)
```
@3 b + [4] 是一个新列表，从这里开始 b 和 y 分家

::: tip 判断会不会互相影响，只问两个问题
第一，两个名字现在是不是指向**同一个对象**？第二，这条语句是在**改对象**（下标赋值、append、sort、`+=`），还是在**换指向**（`名字 = …`）？同一对象而且是改对象，才会互相影响。
:::

::: more 列表的 += 是就地修改
对列表，`b += [4]` 等于 `b.extend([4])`，会改到原对象；而 `b = b + [4]` 会新建列表。对整数、字符串、元组这些不可变对象，两种写法都是换指向。
:::

## 子列表与嵌套列表 | ppt 50–52、66–72
列表切片规则和字符串一样。**切片得到的是新列表**，`L[:]` 等于复制一份（也是浅复制）。

嵌套列表：元素也是列表。`a = [[5, 9, 6], [8, 8, 6]]`，`len(a)` 是 2（行数），`a[0]` 是第一行，`a[0][1]` 是 9。各行长度可以不同。

```py t="遍历二维列表：按下标" p=70
def main():
    a = [[10, 20], [40], [70, 80, 100]]
    for i in range(len(a)):
        for j in range(len(a[i])):
           print('a[' + str(i) +']['+str(j)
                  +'] = ' + str(a[i][j]))
main()
```
>> 空格处填 `len(a)` 和 `len(a[i])`。内层必须用 `a[i]` 的长度，因为每行长度不同。

```py t="遍历二维列表：按元素" p=71
def main():
    a = [[10, 20], [40], [70, 80, 100]]
    for row in a:
        for elem in row:
            print(elem)
main()
```

::: quick 设 L = ['a','b','c','d','e','f']（第 52 页的题）
L = ['a','b','c','d','e','f']; L[3:6]
L = ['a','b','c','d','e','f']; L[:4]
L = ['a','b','c','d','e','f']; L[3:]
a = [[5, 9, 6], [8, 8, 6]]; len(a)
a = [[5, 9, 6], [8, 8, 6]]; a[1][2]
a = [[5, 9, 6], [8, 8, 6]]; a[0] = 1; a ;; 元素可以换成任何类型
a = [[0] * 2] * 2; a[0][0] = 1; a ;; 两行是同一个列表
:::

## 例题：LRU 页面置换 | ppt 53–64 | star
**背景**：虚拟页式存储管理里，内存满了要选一个页面换出去。PPT 换成了化石的故事：桌上有 M 个盘子，依次研究一串化石。化石在桌上就直接用；不在就“缺蛋”一次，去储物间取。盘子满了要先放回一个，LRU 算法淘汰**最久没有用过**的那个。求缺蛋次数。

**思路**：用列表记录盘子里的化石，**最近用过的放最前面**，最后一个就是最久没用的。每访问一个化石：

- 已在列表里：取出来，插到最前面；
- 不在列表里：缺蛋数加 1，插到最前面；如果超过 M 个，删掉末尾。

[[lru]]

```py t="参考代码" p=63 in="4\n1 2 3 4 1 2 5 1 2 3 4 5||3\n1 2 3 4 1 2 5 1 2 3 4 5" vl="M=4||M=3"
def main():
    FN = int(input())
    s = input()
    pages = s.split(' ')
    for i in range(len(pages)):
        pages[i] = int(pages[i])

    FaultNum = 0
    list = []
    for p in pages:
        if p in list:
            i = list.index(p)
            element = list.pop(i)
            list.insert(0, element)
        else:
            FaultNum += 1
            list.insert(0, p)
            if len(list) > FN :
                del(list[FN])
    print('缺蛋次数：', FaultNum)
main()
```
@4 split 得到的是字符串列表，还要逐个转成整数
@13 pop(i) 删除并返回下标 i 的元素
@19 超出 M 个时，下标 FN 正好是最后一个

## 元组 | ppt 76–90 | star
元组和列表类似，能按下标访问，但**元素不可修改**：`time[1] = 30` 报 TypeError。常用来把一组相关的值绑在一起，如坐标、RGB。

能用：`len`、比较、`in`、`max`、`min`、`sum`、`sorted`（返回**列表**）、`index`、`+`、切片。不能用：`append`、`pop`、`remove`、`extend`、`insert`、`reverse`、`sort`。

```py id=swap t="分析运行结果：交换（PPT 原题）" p=84
x = 3
y = 5
(x, y) = (y, x)
print(x)
print(y)
```
>> 先算右边得到元组 `(5, 3)`，再分别赋给 x 和 y。不需要中间变量，括号也可以省略。

```py t="用变量创建元组后，互不影响" p=82
h = 19
m = 20
s = 0
time = (h, m, s)
h = 7
print(time)
(h, m, s) = (1, 2, 3)
print(h, m, s, time)
```

```py t="用元组作为参数" p=85
def DayDreaming(t):
    t = (1800, 2, 1)
    print('In DayDreaming:' + str(t))

def main():
    info = (6000, 0, 0) #salary,cars,houses
    DayDreaming(info)
    print('In main:' + str(info))

main()
```
>> `t = …` 是重新赋值，只改变 t 的指向，`info` 不变。而且元组本身不可改，想改也改不了。

```py t="函数返回元组" p=86
def quotient_and_remainder(x,y):
    q = x // y #integer division
    r = x % y
    return(q, r)

(quot,rem) = quotient_and_remainder(30,7)
print(quot, rem)
```

::: trap 只有一个元素的元组要加逗号
`(50)` 只是加了括号的整数，`(50,)` 才是元组。例题里 `scores + (t[1],)` 少了逗号就会报 TypeError。
:::

### 例题：跳绳比赛
记录是“元组的元组”，每条是（姓名, 次数）。求最高分、最低分和**不重复的**学生人数。

```py t="参考代码" p=88
def statistics(aTuple):
    scores = ()
    people = ()
    for t in aTuple:
        scores = scores + (t[1],)
        if t[0] not in people:
            people = people + (t[0],)
    max_s = max(scores)
    min_s = min(scores)
    Num = len(people)
    return(max_s, min_s, Num)

def main():
    records = (('li',90),('bai',95),('li',98))
    (high, low, N) = statistics(records)
    print('high score: ' + str(high))
    print('low score: ' + str(low))
    print('student number: ' + str(N))
main()
```
@6 li 出现两次，第二次不再加入

::: quick
t = (10, 20, 30, 40); t[1:3]
(1, 2) + (3,)
sorted((3, 1, 2)) ;; 返回列表
type((5))
type((5,))
t = (1, 2); t[0] = 9
t = ([1], 2); t[0].append(3); t ;; 元组里的列表本身仍可修改
(1, 2) < (1, 3)
:::

## 集合 set | ppt 91–101 | star
集合**无重复、无序**：`{3, 1, 4, 1, 5} == {3, 1, 4, 5}`，`{1, 2, 3} == {3, 2, 1}`。没有下标，不能写 `s[0]`。空集合是 `set()`，**`{}` 是空字典**。

可以从列表、元组、字符串创建，自动去重：`set([1, 1, 0])` 得 `{0, 1}`。第 93 页的问题：`set('东边日出西边雨，道是无晴却有晴。')` 共 16 个字符，“边”和“晴”各重复一次，所以长度是 14（标点也算）。

[[venn]]

| 操作 | 写法 | `odd={1,3,5}`，`prime={2,3,5}` |
|---|---|---|
| 属于 | `4 in prime` | `False` |
| 并集 | `odd ¦ prime` | `{1, 2, 3, 5}` |
| 交集 | `odd & prime` | `{3, 5}` |
| 差集 | `odd - prime` | `{1}` |
| 对称差集 | `odd ^ prime` | `{1, 2}` |

修改：`add` 添加（已有则不变）；`remove` 删除，**找不到报 KeyError**；`discard` 删除，**找不到不报错**。

```py t="集合访问举例" p=96 notrace
words = set()
words.add("Bats")
words.add("Ants")
words.add("Crabs")
words.add("Ants")
print(len(words))
for word in sorted(words):   #PPT 原文是 for word in words
    print(word)
```
>> 长度是 3。PPT 原文直接遍历集合，正确答案是 **Nondeterministic（顺序不确定）**，每次运行都可能不同。这里加了 `sorted` 才能得到确定的顺序。

```py t="拼写检查 SpellCheck" p=97 file="words.txt::i like python\nhello world\n" notrace
import re
def readWords(filename):
    words = set()
    file = open(filename)
    for line in file:
        line = line.lower()
        word_list = re.split('[^a-zA-Z]+', line)
        words = words | set(word_list)
    file.close()
    return words

def main():
    dictionaryWords = readWords("words.txt")
    documentWords = {'i', 'like', 'pyhton'}   #PPT 原文是 readWords("1.txt")
    for word in documentWords:
        if word not in dictionaryWords:
            print(word)

main()
```
>> 把词典和文档各读成一个集合，逐个检查文档里的词在不在词典中。`re.split('[^a-zA-Z]+', line)` 用所有非字母字符来分割。这里的 words.txt 内容是两行：`i like python` 和 `hello world`。

**数据查询**：在 20000 个数里随机查 20000 次，在你这台电脑上实测，用 list 约 0.7 秒，用 set 约 0.004 秒。list 的 `in` 从头逐个比，时间和长度成正比；set 用哈希表，直接算出位置。

```py t="查询速度对比" p=100 norun
import time
import random
length = 20000
myset = []              # 换成 set() 再试一次
for i in range(length):
    myset.append(i)     # 换成 myset.add(i)
t1 = time.time()
for i in range(length):
    e = random.randint(0, length-1)
    result = e in myset
t2 = time.time()
print(t2 - t1)
```

::: quick
type({})
len({1, 1, 2})
{1, 2, 3} == {3, 2, 1}
{1, 2} | {2, 3}
{1, 2, 3} - {2}
s = {1, 2}; s[0]
s = {2, 3, 5}; s.remove(4)
s = {2, 3, 5}; s.discard(4); s
len(set('hello'))
:::

## 字典 | ppt 102–115 | star
字典是“键 → 值”的集合。键唯一、不可修改（必须是不可变对象，如数字、字符串、元组）；值可以重复、可以修改。给一个键能立刻找到值，不需要逐个比较。

PPT 用电影评分对比了三种做法：

```py t="列表法：两个列表靠下标同步" p=104
titles = ['The Shawshark Redemption',  'Liu Lang Di Qiu']
scores = [9.3, 8.0]
movie = 'Liu Lang Di Qiu'
i = titles.index(movie)
print(scores[i])
```
>> 缺点：每种信息一个列表，要同时更新；只能用整数索引。

```py t="对象列表法：要逐个遍历" p=105
class Movie :
    def __init__(self, t, s):
        self.title = t
        self.score = s
m1 = Movie("The Shawshark Redemption", 9.3)
m2 = Movie("Liu Lang Di Qiu", 8.0)
movies = [m1, m2]
query = "Liu Lang Di Qiu"
for m in movies:
    if(m.title == query):
        print(m.score)
```
>> 优点是同一部电影的信息放在一起，缺点是查询要逐个遍历。用字典 `{'Liu Lang Di Qiu': 8.0, …}` 就能一步查到。

### 常用操作
设 `D = {'k':'a', 'm':'b', 'p':'c', 'n':'b'}`：

| 操作 | 写法 | 结果 |
|---|---|---|
| 查值 | `D['k']` | `'a'`，键不存在报 KeyError |
| 插入 | `D['x'] = 'e'` | 键不存在就新增 |
| 修改 | `D['k'] = 'f'` | 键存在就覆盖 |
| 删除 | `del D['n']` | 键不存在报 KeyError |
| 个数 | `len(D)` | 4 |
| 键是否存在 | `'k' in D` | `True`，**只看键，不看值** |
| 最大 / 最小键 | `max(D)` / `min(D)` | `'p'` / `'k'` |
| 键排序 | `sorted(D)` | `['k', 'm', 'n', 'p']` |
| 所有键、值、键值对 | `D.keys()` `D.values()` `D.items()` | 见下面的勘误 |

[[dictplay]]

::: fix 字典的顺序和 print 的样子（第 112 页）
PPT 说键的“顺序不定”，并把 `D.keys()` 的结果写成列表。从 Python 3.7 起，字典**按插入顺序**遍历；修改已有的键不改变它的位置。`print(D.keys())` 输出 `dict_keys(['k', 'm', 'p', 'n'])`，前面有 `dict_keys`，要写上。
:::

```py id=phone t="字典访问举例" p=113
phone = {}  #phone = dict()
phone["Mum"] = 999888
phone["Dad"] = 999888
phone["Bob"] = 123456
phone["Edward"] = 555353
phone["Bob"] = 110
print(len(phone)) # 4 or 5?
for name in phone.keys(): #keys()可省略
    print(name + "'s number: ")
    print(phone[name])

print(phone.values())
```
@6 Bob 已经存在，这里是修改，不是新增
>> Bob 的号码是 110，长度是 4。遍历字典得到的是**键**。

字典作为函数参数，传的也是引用，函数里的修改在外面有效。

```py t="字典作为参数" p=115
def change_num(dict, name, num):
    dict[name] = num

phone = {}
phone["Mum"] = 999888
phone["Dad"] = 999888
phone["Bob"] = 123456
phone["Edward"] = 555353
change_num(phone, "Bob", 110)
for name in phone.keys():
    print(name + "'s number: ")
    print(phone[name])
```

::: quick 设 D = {'k':'a', 'm':'b'}
D = {'k':'a', 'm':'b'}; 'a' in D ;; in 只查键
D = {'k':'a', 'm':'b'}; D['a']
D = {'k':'a', 'm':'b'}; print(D.values())
D = {'k':'a', 'm':'b'}; print(D.items())
D = {'k':'a', 'm':'b'}; list(D) ;; 遍历得到键
D = {'k':'a', 'm':'b'}; D['k'] = 'z'; D
{1: 'x', 1: 'y'} ;; 键重复，后面的覆盖前面的
D = {[1]: 2} ;; 列表不能当键
:::

## 例题：统计单词个数与哈希表 | ppt 116–128 | star
```py t="方案 1：count" p=118
def word_frequency(words):
    pairs = []
    for w in set(words): #why set()?
       pairs.append((w, words.count(w)))

    return sorted(pairs)

def main():
    words =['Momo','Momo','Koko','Noa','Momo','Koko']
    pairs = word_frequency(words)
    for p in pairs:
        print(p[0]+ ' = ' +str(p[1]))

main()
```
>> 用 `set` 是为了每个单词只统计一次。问题是 `words.count(w)` 每次都要把整个列表扫一遍：有 k 个不同单词、共 n 个单词，就要比较 k×n 次。

```py t="方案 2：字典" p=119
def word_frequency(words):
    zidian = {}
    for w in words:
        if w in zidian:  #时间复杂度?
            zidian[w] += 1 #改。复杂度?
        else:
            zidian[w] = 1  #新增
    return sorted(zidian.items())

words =['Momo','Momo','Koko','Noa','Momo','Koko']
print(word_frequency(words))
```
>> 只扫一遍，每次查询和修改字典平均都是 O(1)，百万单词也很快。`sorted` 对元组列表排序，先比第一个元素（单词）。

### 哈希表为什么快
字典和集合用数组加**哈希函数**实现。哈希函数把任意数据压缩成一个整数，再除以表长取余，得到下标，一步定位。两个数据映射到同一下标叫**冲突**，PPT 的办法是在该位置挂一个链表。

PPT 的简单例子：取姓名第 3 个字母（a=0, b=1, …），除以 6 取余。`"Bellers"` 的第 3 个字母是 l，11 % 6 = 5；`"Mike"` 是 k，10 % 6 = 4。

[[hash]]

```py t="查询性能对比：字典版" p=122 norun
import time
import random
length = 20000
zidian = {}
for i in range(length):
    key = random.randint(0, length-1)
    zidian[str(key)] = i
t1 = time.time()
for i in range(length):
    key = random.randint(0, length-1)
    if str(key) in zidian:
        value = zidian[str(key)]
t2 = time.time()
print(t2 - t1)
```
>> 第 121 页是列表版：用 `keys`、`values` 两个列表，查一次要 `in` 扫一遍、`index` 再扫一遍。在你这台电脑上实测，列表版约 2.9 秒，字典版约 0.008 秒。
