# 文件
> 读写模式、读写指针、os 模块的路径函数、正则表达式。读代码题容易考“读第二遍为什么是空的”和 findall 的结果。

## 文件的基本概念 | ppt 4–11
文件是一种抽象机制，把信息保存在磁盘等存储设备上，方便以后访问。操作系统里负责这件事的部分叫**文件系统**。

- **普通文件**：文本文件（一行行文字）和二进制文件（有特定内部结构，由相关程序解读）。
- **目录文件**：管理文件系统结构的系统文件。

除了名字和内容，每个文件还有**属性**：只读、隐藏、系统标志，创建、最后访问、最后修改时间，长度，创建者等。文件的全部管理信息放在 FCB（文件控制块）里。

**目录**（文件夹）是一张表，每个文件占一行（目录项）。实现有两种：直接法把 FCB 放在目录项里；间接法只放 FCB 的索引。

对文件的访问分两类：访问**属性**（创建、删除、改名、移动……，靠 `os` 模块）和访问**内容**（打开、读、写、关闭，靠 `open`）。

## os 模块与路径 | ppt 13–17 | star
先 `import os`。

| 函数 | 作用 |
|---|---|
| `os.rename(src, dst)` | 改名，也可以用来移动文件 |
| `os.remove(file)` | 删除文件 |
| `os.stat(path)` | 获取文件或目录的信息 |
| `os.path.getsize(path)` | 文件长度（字节） |
| `os.path.exists(path)` | 是否存在 |
| `os.path.isfile(path)` / `isdir(path)` | 是不是文件 / 目录 |
| `os.path.getatime` / `getmtime` / `getctime` | 访问 / 修改 / 创建时间（从新纪元开始的秒数，float） |
| `os.getcwd()` / `os.chdir(path)` | 查看 / 改变当前工作目录 |
| `os.listdir(path)` | 列出目录下的文件和子目录名 |
| `os.path.basename(path)` | 只要文件名 |
| `os.path.dirname(path)` | 只要目录部分 |
| `os.path.abspath(file)` | 绝对路径 |
| `os.path.split(path)` | 拆成（目录, 文件名）元组 |
| `os.path.join(p1, p2…)` | 拼成一个路径 |
| `os.mkdir()` / `os.makedirs()` | 创建一级 / 多级目录 |
| `os.sep` | 路径分隔符，Windows 是 `\` |
| `os.walk(path)` | 遍历所有子目录和文件 |

**绝对路径**从盘符开始写全；**相对路径**从当前工作目录算起，`.` 表示当前目录，`..` 表示上一级。就像别人问你住哪儿，在校内说“8 号楼”就够了，对外人要从国家说起。

[[path]]

```py t="路径函数" win
import os
p = os.path.join('E:\\Asia', 'China', '8.txt')
print(p)
print(os.path.basename(p))
print(os.path.dirname(p))
print(os.path.split(p))
```
>> `'\\'` 在字符串里是一个反斜杠，`print` 字符串显示一个；但打印元组时用的是 repr，会显示成两个。

## 读写文本文件 | ppt 19–23 | star
四步：打开、读或写、关闭。

| 模式 | 含义 | 文件不存在 | 文件已存在 |
|---|---|---|---|
| `'r'`（默认） | 只读 | 报错 | 从头读 |
| `'w'` | 写 | 创建 | **清空后重写** |
| `'a'` | 追加 | 创建 | 写在末尾 |
| 加 `'b'` | 二进制，如 `'rb'`、`'wb'` | | |

读的两种方法：`for line in myfile:` 每次一行；`myfile.read()` 一次读成一个大字符串。

[[filemode]]

```py id=poem t="文件只能读一次" p=22 file="poem.txt::轻轻的我走了，\n正如我轻轻的来；\n我轻轻的招手，\n作别西天的云彩。\n" notrace
myfile = open("poem.txt",encoding='utf-8')
for line in myfile:
    print(line.strip())
print('-------------')
for line in myfile:
    print(line.strip())
```
>> 第二个循环**什么也不输出**：文件里有一个读写指针，读完后停在末尾，不会自动回到开头。要读多次，可以重新 `open`，或用 `myfile.seek(0)` 把指针移回开头，或者一开始就把内容存进列表。

[[filepos]]

::: trap 每行末尾带着换行符
`for line in myfile` 得到的 line 末尾有 `'\n'`。直接 `print(line)` 会多出空行，因为 print 自己又换了一次行。所以例子里用了 `line.strip()`。
:::

```py t="写入文本文件" p=23 notrace call="print(open('每日作文.txt').read())" vl="写完再读出来"
myfile = open("每日作文.txt", "w")
myfile.write("最近陆老师喜得一子，")
myfile.write("为起名字绞尽脑汁\n")
myfile.write("我站起来说：\n")
myfile.write("中文名叫：陆由器\n")
myfile.write("英文名叫：WiFi\n")
myfile.write("小名就叫：猫儿")
myfile.close()
```
>> `write` **不会自动换行**，前两次写入在同一行。参数必须是字符串，写数字要先 `str()`。最后别忘了 `close()`，否则内容可能还没真正写进磁盘。

```py t="w 会清空，a 会追加" notrace
f = open('a.txt', 'w')
f.write('one\n')
f.close()
f = open('a.txt', 'w')
f.write('two\n')
f.close()
f = open('a.txt', 'a')
f.write('three\n')
f.close()
f = open('a.txt')
print(f.read())
f.close()
```
>> 第二次用 `'w'` 打开时，one 已经被清空。最后的空行来自文件末尾的 `\n` 加上 print 自己的换行。

## 例子：递归遍历目录 | ppt 24–27
PPT 的“病毒小程序”演示了文件操作的组合：递归遍历当前目录，找到所有 `.py` 文件，把自己的代码追加进去。值得学的是**递归遍历**这部分。

```py t="遍历部分（已改成只打印文件名）" p=25 norun
import os
def infect_dir(dir):
    list = os.listdir(dir)
    for item in list:
        abs_path = os.path.join(dir, item)
        if os.path.isdir(abs_path):
            infect_dir(abs_path)            #是目录，递归进去
        elif (os.path.isfile(abs_path) and
              item != cur_filename):        #是文件，而且不是自己
            N = len(item)
            postfix = item[N-3:]            #取最后 3 个字符
            if postfix == '.py':
                print(abs_path)             #PPT 这里调用 infect_file(abs_path)

cur_filename = os.path.basename(__file__)
cur_dir = os.getcwd()
infect_dir(cur_dir)
```
>> `os.listdir` 只返回名字，要用 `os.path.join` 拼成完整路径才能判断和打开。`item[N-3:]` 是切片取后缀的常用写法。

::: trap 不要直接运行 PPT 的原版
第 26～27 页的 `infect_file` 先把目标文件的内容读进列表 `content1`，再读出自己的源代码 `open(__file__)`，最后用 `'w'` 打开目标，把两部分一起写回去。它会真的改掉当前目录和所有子目录里的 `.py` 文件，包括你的作业和大作业。所以平台里没有放完整代码，读懂思路就够了。
:::

## 例子：从杂乱文本里提取气温 | ppt 28–30、37 | star
文件 weather.txt 里混着数字和文字，要算气温的平均值。

```py t="方法 1：逐个尝试转换" p=29 file="weather.txt::16.2   23.5\nTuesday   19.1   Wed 7.4   THURS. TEMP: 22.8\n\n18.5  -1.8  <-- Here is my data!  --Ally\n   14.9 :-)\n" notrace
def is_float(str):
    try:
        float(str)
    except ValueError:
        return(False)
    return True

myfile = open("weather.txt")
big_string = myfile.read()
myfile.close()
elements = big_string.split()
num = 0
sum = 0
for e in elements:
    if is_float(e):
        sum += float(e)
        num += 1

print("Average: " + str(sum/num))
```
>> `split()` 不带参数，按空格和换行切开。`is_float` 利用异常来判断能不能转成数，是 try 的巧妙用法。

```py t="方法 2：正则表达式，一行搞定" p=37 file="weather.txt::16.2   23.5\nTuesday   19.1   Wed 7.4   THURS. TEMP: 22.8\n\n18.5  -1.8  <-- Here is my data!  --Ally\n   14.9 :-)\n" notrace
import re
myfile = open("weather.txt")
content = myfile.read()
myfile.close()
list = re.findall(r"-?\d+\.?\d*", content)
print(list)
list =[float(e) for e in list]
n = len(list)
s = sum(list)
print("Average: " + str(s/n))
```
>> `re.findall` 返回所有匹配的**字符串**组成的列表，要算平均还得转成 float。PPT 原文没有写前面的 `r`，新版 Python 会警告 `\d` 不是合法转义，建议正则都写成 `r"…"`。

## 正则表达式 | ppt 31–36 | star
正则表达式是一个“模式串”，用来判断字符串是否匹配，或从中提取想要的部分。

| 符号 | 含义 |
|---|---|
| `.` | 任意一个字符（换行除外） |
| `^` / `$` | 字符串开头 / 结尾 |
| `*` / `+` / `?` | 前面的内容重复 0 次以上 / 1 次以上 / 0 或 1 次 |
| `{m,n}` | 重复 m 到 n 次 |
| `[ ]` | 字符集中的一个，`[^ ]` 表示不在其中 |
| `A¦B` | A 或 B |
| `( )` | 分组 |
| `\d` / `\D` | 数字 / 非数字 |
| `\s` / `\S` | 空白 / 非空白 |
| `\w` / `\W` | 字母数字下划线 / 其他 |
| `\b` / `\B` | 单词边界 / 非单词边界 |
| `\A` / `\Z` | 只在整个字符串的开头 / 结尾 |

[[regex]]

拆解 PPT 的实数模式 `-?\d+\.?\d*`：负号可有可无 → 至少一位数字 → 小数点可有可无 → 任意多位数字。

::: fix 两个模式写得不严格（第 36 页）
QQ 号 `^\d{5, 12}$`：大括号里**不能有空格**，有空格就不再是“重复次数”，`123456` 匹配不上，应写 `^\d{5,12}$`。手机号 `1[3|4|5|8]\d{9}`：方括号里的竖线就是普通字符，不表示“或”，`1|123456789` 也会匹配，应写 `1[3458]\d{9}`。
:::

::: quick 先 import re
import re; re.findall(r'\d+', 'a12b3c456')
import re; re.findall(r'\d', 'a12b3')
import re; re.findall(r'-?\d+\.?\d*', 'x=-3.5, y=7.')
import re; re.findall(r'[a-z]+', 'Hello World')
import re; re.findall(r'^\w+', 'one two three')
import re; re.split('[^a-zA-Z]+', 'I like it.') ;; 末尾的句号切出一个空串
import re; re.findall(r'^[a-zA-Z_]\w*$', 'S_H_E')
import re; re.findall(r'^[a-zA-Z_]\w*$', '183club')
:::

## 二进制文件 | ppt 38–41
二进制文件支持**随机存取**：把读写指针直接移到想要的位置再读写。

| 函数 | 作用 |
|---|---|
| `open(name, 'rb')` / `'wb'` | 以二进制方式打开 |
| `read(size)` | 从当前位置读 size 个字节，不写则读到末尾 |
| `write(bytes)` | 在当前位置写入 |
| `seek(offset, from)` | 移动指针，from 默认 0 从头算 |
| `tell()` | 当前指针位置 |
| `close()` | 关闭 |

```py t="seek、tell、read" notrace
f = open('t.bin', 'wb')
f.write(b'0123456789')
f.close()
f = open('t.bin', 'rb')
print(f.read(3), f.tell())
f.seek(7)
print(f.read(), f.tell())
print(f.read())
f.close()
```
>> 读出来的是 `bytes`，显示时前面有 `b`。读到末尾后再读，得到空的 `b''`。

### 例子：读 mp3 的歌名和歌手
mp3 文件最后 128 字节是标签：前 3 字节是标记，接着 30 字节是歌名，再 30 字节是歌手。

```py t="参考代码" p=41 norun
import os
length = os.path.getsize("unknown.mp3")
myfile = open("unknown.mp3", "rb")
myfile.seek(length-128)          #指针移到倒数第 128 字节
tagBuf = myfile.read(128)
myfile.close();
bytes = tagBuf[3:33]             #歌名：下标 3～32
song_title = bytes.decode('UTF-8')
print(song_title)
bytes = tagBuf[33:63];           #歌手：下标 33～62
artist = bytes.decode('UTF-8')
print(artist)
```
>> `decode` 把字节转成字符串，方向相反的是 `encode`。
