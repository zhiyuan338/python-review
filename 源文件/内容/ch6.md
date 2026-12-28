# 图形用户界面 GUI
> 篇幅最长，但很难考成“写出运行结果”。优先掌握：坐标系、图形覆盖、事件绑定与回调、弹球的状态更新、StringVar，属性表不用背。

## GUI 概述与主窗口 | ppt 3–14
GUI 程序做两件事：**画图**和**用户交互**。Tkinter 是 Python 标准库自带的 GUI 接口，底层是 Tcl/Tk（Ousterhout 于 1988 年开发 Tcl，Tk 是它的图形工具箱；Guido 把它接进了 Python）。

```py t="绘制主窗口" p=13 norun
import tkinter
#用Tk类创建一个主窗口对象
root = tkinter.Tk()
#设置窗口标题
root.title('hello world')
#设置窗口大小：宽x高（中间是字母 x）
root.geometry('250x200')
#开启主循环，使窗口处于显示状态
root.mainloop()
```
>> `mainloop()` 是一个不断等待并处理事件的循环，**写在它后面的代码要等窗口关闭才执行**。

### 复习 import 的三种写法
| 写法 | 使用时 |
|---|---|
| `import math` | `math.cos(0)`，必须带前缀，直接写 `cos(0)` 报 NameError |
| `from math import pi` | 直接写 `pi`，只导入了这一个 |
| `from math import *` | `cos(pi)`，全部导入 |

::: quick
import math; math.cos(0)
import math; cos(0)
from math import *; cos(pi)
from math import pi; cos(pi) ;; 只导入了 pi
:::

**像素坐标**：左上角是 (0, 0)，x 向右增大，**y 向下增大**（和数学坐标系相反）。

## Canvas 绘图 | ppt 15–28 | star
`Canvas` 是画布控件：先创建，再 `pack()` 放到窗口里，然后在上面画图。`Canvas(父窗口, 属性…)`，常用属性 `bg`、`width`、`height`。

颜色可以用名字（`'red'`）或 `'#RRGGBB'`，每个分量 0～255，共 16777216 种，`'#0000FF'` 是蓝色。

| 函数 | 画什么 |
|---|---|
| `create_line(x0, y0, x1, y1, …)` | 线段或折线 |
| `create_rectangle(x0, y0, x1, y1)` | 矩形，给左上角和右下角 |
| `create_oval(x0, y0, x1, y1)` | 椭圆，给**外接矩形**的左上角和右下角 |
| `create_polygon(x0, y0, x1, y1, …)` | 多边形，至少三个点 |
| `create_arc(坐标, start, extent)` | 弧，从 start 度开始**逆时针**转 extent 度 |
| `create_text(x, y, text=…)` | 文字 |
| `create_image(x, y, image=…)` | 图片，默认 (x, y) 是图片**中心** |
| `create_bitmap(x, y, bitmap=…)` | 位图 |

常用选项：`fill` 填充色，`outline` 轮廓色，`width` 线宽，`dash=(3, 5)` 虚线（3 像素线、5 像素空），`arrow` 箭头，`state`（normal / disabled / hidden），`tags` 标签。`anchor = NW` 表示给出的坐标是左上角（North West）。

```py t="创建画布" p=18 norun
import tkinter
root = tkinter.Tk()
root.geometry('300x300')
canvas = tkinter.Canvas(root,
                bg = '#0000FF',
                width = 300,
                height = 300)
canvas.pack()
root.mainloop()
```

```py t="绘制线段" p=21 norun
from tkinter import *
root = Tk()
canvas = Canvas(root,
           bg = 'white',
           width = 300, height = 300)
points = [(15, 50), (250, 50)]
line = canvas.create_line(points,
                 fill = 'red', width = 5)
canvas.pack()
root.mainloop()
```

### 一行一行画出来
下面三个例子都来自 PPT，拖动滑块，看每一句画了什么。**后画的图形盖住先画的。**

[[draw]]

```py t="图形的重叠与覆盖：小汽车" p=24 norun
from tkinter import *
root = Tk()
canvas = Canvas(root, bg = 'white',
                width = 250, height = 200 )
rect = canvas.create_rectangle(50, 60,
          150, 110, fill='black')
oval = canvas.create_oval(60, 100,
           80, 120, fill='red')
oval = canvas.create_oval(120, 100,
           140, 120, fill='red')
rect = canvas.create_rectangle(120, 70,
          150, 90, fill='green')
canvas.pack()
root.mainloop()
```
>> 变量 `oval` 被赋值了两次，但两个圆都还在画布上。变量里存的只是图形的**编号**，重新赋值不会删除图形。

```py t="绘制图片与文本" p=25 norun
from tkinter import *
root = Tk()
canvas = Canvas(root, bg = 'white',
                width = 660, height = 460 )
img = PhotoImage(file = "programmer.png")
image = canvas.create_image(330, 230, image=img)
text = canvas.create_text(20, 50, anchor = W,
          text = '大师兄，听说二师兄的肉比师父的都贵了?',
          font = ('宋体', 12, 'bold'), fill = 'red')
canvas.pack()
root.mainloop()
```
>> 字体是三元组（名称, 大小, 风格），风格如 `'bold'`、`'italic'`。

::: quick 画布对象的编号与坐标（都用真实 tkinter 运行）
from tkinter import *; c = Canvas(Tk()); r = c.create_rectangle(30, 30, 80, 80); c.coords(r) ;; 返回 float 列表
from tkinter import *; c = Canvas(Tk()); r = c.create_rectangle(30, 30, 80, 80); c.move(r, 20, 0); c.coords(r) ;; move 是相对移动
from tkinter import *; c = Canvas(Tk()); a = c.create_line(0, 0, 9, 9); b = c.create_line(0, 9, 9, 0); print(a, b) ;; 编号从 1 开始
:::

## 事件处理 | ppt 38–51 | star
**事件**是某种输入，如点击、移动鼠标、按键。事件模型有三个要素：**事件源 source、事件 event、回调函数 callback**。程序员要做两件事：绑定，和写回调函数。

- `控件.bind("<事件>", 函数)`：给整个控件绑定；
- `canvas.tag_bind(图形, "<事件>", 函数)`：给画布上的某个图形绑定。

注意传的是函数名，**不加括号**：加了括号就变成立刻调用，把返回值绑上去了。

```py t="点击画布和矩形" p=42 norun
from tkinter import *
def canvas_clicked(event):
    print('canvas has been clicked!')
def rect_clicked(event):
    print('rect has been clicked!')
root = Tk()
canvas = Canvas(root, bg='white', width = 300, height = 200)
rect = canvas.create_rectangle(30, 30, 80, 80, fill = 'red')
canvas.bind('<Button-1>', canvas_clicked)
canvas.tag_bind(rect, '<Button-1>', rect_clicked)
canvas.pack()
root.mainloop()
```
>> 点红色矩形时，**两个函数都会执行**，先 rect 后 canvas（已用真实 tkinter 验证），因为矩形也在画布里面。点空白处只输出 canvas 那句。

[[event]]

### 事件的写法
`"<修饰符-类型-细节>"`，修饰符和细节可以省略。修饰符有 `Control`、`Alt`、`Shift`、`Lock`、`Double`、`Triple` 等。

| 事件 | 含义 |
|---|---|
| `<Button-1>` | 按下鼠标左键，2 是滚轮，3 是右键（全称 `<ButtonPress-1>`） |
| `<ButtonRelease-1>` | 释放左键 |
| `<B1-Motion>` | 按住左键移动 |
| `<Double-Button-1>` | 双击左键 |
| `<MouseWheel>` | 滚轮 |
| `<Enter>` / `<Leave>` | 鼠标**进入 / 离开**控件（不是回车键） |
| `<Key>` | 任意键；`<KeyPress-a>` 指定某个键 |
| `<Return>` | 回车键 |
| `<Up>` `<Down>` `<Left>` `<Right>` | 方向键 |
| `<FocusIn>` / `<FocusOut>` | 得到 / 失去焦点 |
| `<Configure>` | 控件大小等发生改变 |

回调函数的参数 `event` 带着事件的信息：`event.x`、`event.y`（相对控件左上角的坐标）、`x_root`、`y_root`（相对屏幕）、`char`（字符）、`keysym`（键名）、`num`（哪个鼠标键）、`widget`（哪个控件）。

::: fix 几个事件名（第 45、46 页）
空格键写作小写的 `<space>`，PPT 的 `<Space>` 会报 TclError。`<Shift>`、`<Control>`、`<Alt>` 单独用也会报错，它们是修饰符；要监听这些键本身，用 `<Shift_L>`、`<Control_L>` 等。
:::

### 例子：多色画笔
按住左键拖动时，不停在鼠标位置画小圆；点颜色块换颜色；点 Erase 清除。在下面直接画几笔：

[[paint]]

```py t="多色画笔" p=49 norun
from tkinter import *
def draw_point(event):
    x = event.x
    y = event.y
    canvas.create_oval(x, y, x+3, y+3, fill = color, outline = color, tags = ('drawings'))
def set_black(event):
    global color
    color = 'black'
def set_red(event):
    global color
    color = 'red'
def set_blue(event):
    global color
    color = 'blue'
def erase(event):
    canvas.delete('drawings')
root = Tk()
canvas = Canvas(root, bg='white', width = 500, height = 300)
black_rect = canvas.create_rectangle(20, 20, 60, 60, fill = 'black')
red_rect = canvas.create_rectangle(80, 20, 120, 60, fill = 'red', outline = 'red')
blue_rect = canvas.create_rectangle(140, 20, 180, 60, fill = 'blue', outline = 'blue')
erase_text = canvas.create_text(200, 30, anchor = 'nw', text='Erase', font = (48))
color = 'black'
canvas.bind("<B1-Motion>", draw_point)
canvas.tag_bind(black_rect, '<Button-1>', set_black)
canvas.tag_bind(red_rect, '<Button-1>', set_red)
canvas.tag_bind(blue_rect, '<Button-1>', set_blue)
canvas.tag_bind(erase_text, '<Button-1>', erase)
canvas.pack()
root.mainloop()
```
>> 两个关键点。第一，`set_red` 里要写 `global color`，否则只改了局部变量，颜色不会变（第 3 章的知识）。第二，所有笔迹都带标签 `'drawings'`，所以 `delete('drawings')` 能一次清掉笔迹，颜色块没有这个标签，不会被删。

也可以事后加标签：`canvas.addtag(新标签, 方法, 对象)`，方法有 `'withtag'`、`'all'`、`'above'`、`'below'`、`'closest'`、`'enclosed'`、`'overlapping'`。

## 动画与弹球游戏 | ppt 52–71 | star
Canvas 里的图形是**对象**，画好以后还能改：

| 函数 | 作用 |
|---|---|
| `itemconfigure(图形或标签, fill='red')` | 改属性 |
| `coords(图形, x0, y0, x1, y1)` | 改位置和大小 |
| `move(图形, dx, dy)` | **相对**移动 |
| `moveto(图形, x, y)` | 移到**绝对**位置 |

动画就是连续显示的图片（电影是 24 帧/秒）。框架：先初始化变量，然后在循环里**更新状态 → `canvas.update()` 刷新 → `time.sleep()` 暂停**。

```py t="坦克移动" p=59 norun
from tkinter import *
import time
root = Tk()
canvas = Canvas(root, bg='black', width = 480, height = 300)
canvas.pack()
img = PhotoImage(file = "tank.png")
tank = canvas.create_image(10,120, anchor='nw', image=img)
for i in range(40):
    canvas.move(tank, 5, 0)
    canvas.update()
    time.sleep(0.2)
root.mainloop()
```
>> 起点 x = 10，每次 +5，共 40 次，最后停在 x = 210，用时约 8 秒。

### 弹球游戏
两种运动方式：**小球**自己会动，用动画框架定时更新；**球拍**由按键控制，用事件处理。每个节拍，小球位置加上速度 `(xSpeed, ySpeed)`：

- 碰到左右墙：`xSpeed = -xSpeed`；
- 碰到上墙或球拍：`ySpeed = -ySpeed`；
- 到了球拍高度但不在球拍范围内：输。

用“走一拍”按钮一步步看变量怎么变，或者直接玩：

[[ball]]

```py t="弹球游戏完整代码" p=68 norun
from tkinter import *
import time
import random
def keyProcessor_left(event): # left key pressed
    global racketX
    if racketX >= 10:
        racketX -= 10
    elif racketX > 0:
        racketX = 0
    canvas.moveto(racket, racketX, RACKET_Y)
    canvas.update()
def keyProcessor_right(event):  # right key pressed
    global racketX
    if racketX <= TABLE_WIDTH-RACKET_WIDTH-10:
        racketX += 10
    elif racketX <= TABLE_WIDTH-RACKET_WIDTH:
        racketX = TABLE_WIDTH-RACKET_WIDTH
    canvas.moveto(racket, racketX, RACKET_Y)
    canvas.update()
root = Tk()
root.title('Bouncing Ball')
root.bind('<Left>', keyProcessor_left)
root.bind('<Right>', keyProcessor_right)
canvas = Canvas(root, bg='white', width = 300, height =400)
canvas.pack()
TABLE_WIDTH = 300
TABLE_HEIGHT = 400
RACKET_Y = 360
RACKET_HEIGHT = 20
RACKET_WIDTH = 60
BALL_SIZE = 16
ySpeed = 10
xyRate = random.random()-0.5  #-0.5~0.5
xSpeed = int(ySpeed * xyRate * 2)
ballX = random.randint(1,200) + 20 #initial position
ballY = random.randint(1, 10) + 20
ball = canvas.create_oval(ballX, ballY, ballX+BALL_SIZE,
        ballY+BALL_SIZE, fill='red', outline='red')
racketX = random.randint(1, 200) #initial position
racket = canvas.create_rectangle(racketX, RACKET_Y,
         racketX+RACKET_WIDTH, RACKET_Y+RACKET_HEIGHT,
         fill = '#5050C8', outline = '#5050C8')
isLose = False
while not isLose:
    # touch the left or the right wall
    if ballX <= 0 or ballX >= TABLE_WIDTH - BALL_SIZE:
        xSpeed = -xSpeed
    # out of range
    if(ballY + BALL_SIZE >= RACKET_Y and
      (ballX < racketX or ballX > racketX + RACKET_WIDTH)):
          isLose = True
    # touch the upper wall or the racket
    elif(ballY <= 0 or (ballY + BALL_SIZE >= RACKET_Y and
        ballX>racketX and ballX <= racketX+RACKET_WIDTH)):
          ySpeed = -ySpeed
    if isLose:
        canvas.create_text(50, 180, anchor='nw',
               text = 'game over!', fill='red',
               font=('Times', 30, 'bold'))
    else:
        ballY += ySpeed
        ballX += xSpeed
        canvas.moveto(ball, ballX, ballY)
        canvas.update()
    time.sleep(0.1)  #loop every 0.1 second
root.mainloop()
```

## 部件、容器与 ttk 样式 | ppt 73–95
**部件 Widget** 是屏幕上看到的所有东西，分为**容器**（Frame、Canvas、PanedWindow……）和**控件**（Button、Label、Entry、Checkbutton、Radiobutton……）。每个部件都是对象，创建时**第一个参数是父部件**，形成一棵树：`root → frame → button`。

配置选项的三种设置方法：创建时传参、`button['text'] = 'rich'`、`button.configure(text = 'rich')`。读取用 `button['text']`。部件还有一组 `winfo_` 开头的查询函数，如 `winfo_class()`、`winfo_children()`、`winfo_width()`、`winfo_x()`。

**Tk 主窗口**的常用函数：`title`、`geometry`、`config(background=…)`、`resizable(宽, 高)`、`minsize`、`maxsize`、`attributes`、`state`、`withdraw`（隐藏）、`update`、`quit`、`mainloop`。不设大小时，窗口按内含部件的大小自动决定。

**Frame** 是一块矩形区域，用来装别的部件。空的 Frame 必须指定 `width` 和 `height`，否则几乎看不见。

```py t="Frame 的大小与背景" p=85 norun
from tkinter import *
root = Tk()
root.config(background = 'yellow')
frame = Frame(root, width = 80, height = 80, bg = 'purple')
frame.pack()
root.mainloop()
```

### tkinter 和 ttk
`ttk` 是 tkinter 的子模块，更美观，并且**把样式和控制代码分开**：tkinter 部件可以直接写 `bg=…`；ttk 部件没有 `bg`，写了会报 TclError（unknown option），要通过 `ttk.Style()` 设置。

```py t="修改 ttk 样式" p=90 norun
from tkinter import *
from tkinter import ttk
root = Tk()
root.config(background = 'yellow')
s = ttk.Style()
s.configure('Cwj.TFrame', background = 'purple',  borderwidth = 5,
                    relief = 'raised')
frame = ttk.Frame(root, width = 80, height = 80, style = 'Cwj.TFrame')
frame.pack()
root.mainloop()
```
>> 样式名的格式是 `自定义名.默认样式名`。默认样式名大多是 T 加类名：`TFrame`、`TButton`、`TLabel`、`TEntry`、`TCheckbutton`、`TCombobox`；例外是 `Treeview`。PPT 的 `TLabelFrame` 实际拼写是 `TLabelframe`。

**Label** 显示文字、图片或两者一起（`compound` 控制相对位置），用户一般不与它交互。

```py t="Label 举例：三种设置属性的方法" p=94 norun
from tkinter import *
from tkinter import ttk
root = Tk()
frame = ttk.Frame(root)
frame.pack()
label = ttk.Label(frame, font = ('黑体', 60))  #method1
label['text'] = '鸡哥算了算了'   #method2
img = PhotoImage(file = 'jige.png')
label['image'] = img
label.configure(compound = LEFT)  #method3
label.pack()
root.mainloop()
```

## 布局：pack、place、grid | ppt 81、96–97、103–104、115–118
| 管理器 | 思路 | 适合 |
|---|---|---|
| `pack` | 按先后顺序靠边堆放，默认从上往下、居中 | 简单界面 |
| `place` | 直接指定坐标和大小 | 固定大小的窗口；缺点是窗口变化时不会跟着变 |
| `grid` | 想象成行列网格，每格放一个 | 复杂界面，最常用 |

- `pack` 的选项：`side`（TOP / BOTTOM / LEFT / RIGHT）、`fill`（X / Y / BOTH）、`expand`、`padx`、`pady`（外边距）、`ipadx`、`ipady`（内边距）。
- `place` 的选项：`x`、`y`、`width`、`height`（绝对）；`relx`、`rely`、`relwidth`、`relheight`（相对父部件的比例，0～1）；`anchor`。
- `grid` 的选项：`row`、`column`（从 0 开始）、`rowspan`、`columnspan`、`padx`、`pady`、`sticky`（靠哪边，如 `W`、`E`）。

::: fix relx、rely 的取值（第 104 页）
PPT 的表里写“正整数”。实际上它们是相对父部件宽高的**比例**，通常取 0 到 1 之间的小数，`relx=0.5` 就是正中间。
:::

[[layout]]

```py t="grid 布局：英尺转米" p=118 norun
from tkinter import *
from tkinter import ttk
root = Tk()
frame = ttk.Frame(root)
frame.grid(column = 0, row = 0)
entry_feet = ttk.Entry(frame, width = 7)
entry_feet.grid(row = 0, column = 1)
label_result = ttk.Label(frame)
label_result.grid(row = 1, column = 1)
ttk.Button(frame, text = "Calculate").grid(row = 2, column = 2)
ttk.Label(frame, text = "feet").grid(row = 0, column = 2)
ttk.Label(frame, text = "is equivalent to").grid(row = 1, column = 0)
ttk.Label(frame, text = "meters").grid(row = 1, column = 2)
entry_feet.focus()
root.mainloop()
```

## Entry、Button 与猜谜语 | ppt 98–108 | star
**Entry**：单行输入框。`get()` 读内容，`insert(位置, 文字)` 插入，`delete(0, 'end')` 清空。`show='*'` 用来显示密码。**Button**：点击时执行 `command` 指定的函数（同样不加括号，而且这个函数**没有 event 参数**）。

**StringVar / IntVar** 是“动态变量”：用 `textvariable` 或 `variable` 关联到控件后，`变量.set(值)` 会让界面自动更新，`变量.get()` 取当前值。

[[riddle]]

```py t="猜谜语" p=105 norun
from tkinter import *
from tkinter import ttk
def listenerSubmit():
    answer = textAnswer.get()
    if answer == strAnswers[index]:
        result_content.set("答对了！")
    else:
        result_content.set("答错了！答案是：" + strAnswers[index])
def listenerNext():
    global index
    index = (index + 1) % 4
    setupRiddle()
def setupRiddle():
    riddle_content.set(strRiddles[index])
    textAnswer.delete(0, 'end')
    result_content.set('');
strRiddles = ['一片绿草地(打一植物)',
              '来了一群羊(打一水果)',
              '又来了一群狼(打一水果)',
              '猪说："加油啊！"(打一食品)']
strAnswers = ['梅花',  '草莓',  '杨梅',  '朱古力']
root = Tk()
root.geometry('450x250')
root.title('猜谜语')
root.resizable(False, False)
frame = ttk.Frame(root)
frame.place(x = 0, y = 0, width = 450, height = 250)
index = 0
riddle_content = StringVar()
labelRiddle = ttk.Label(frame, font = ('隶书', 24, 'bold'), textvariable = riddle_content)
labelRiddle.place(x = 40, y = 20)

textAnswer = ttk.Entry(frame, font = ('宋体', 24))
textAnswer.place(x = 40, y = 70)
s = ttk.Style()
s.configure('Song.TButton', font = ('宋体', 24))
btnSubmit = ttk.Button(frame, text = '提交', style = 'Song.TButton', width = 8, command = listenerSubmit)
btnSubmit.place(x = 40, y = 120)

btnNext = ttk.Button(frame, text = '下一题', style = 'Song.TButton',  width = 8, command = listenerNext)
btnNext.place(x = 220, y = 120)

result_content = StringVar()
labelResult = ttk.Label(frame, font=('黑体', 24), foreground = 'red', textvariable = result_content)
labelResult.place(x = 40, y = 180)

setupRiddle()
root.mainloop()
```
>> `index = (index + 1) % 4` 让下标在 0、1、2、3 之间循环。`listenerNext` 要修改 index，所以写了 `global`；`listenerSubmit` 只读 index，就不用写。

## 状态按钮、组合框与登录界面 | ppt 109–131
- **Checkbutton** 复选按钮：点一下翻转。`variable` 关联的变量默认是 0 / 1，可以用 `offvalue`、`onvalue` 改。
- **Radiobutton** 单选按钮：**同一组的按钮共用一个 `variable`**，用不同的 `value` 区分，选中哪个，变量就等于哪个的 value。
- **Combobox** 组合框：下拉列表，是 Entry 的子类，只有 ttk 里有。`values` 是选项列表，`set()` 设置当前内容，`get()` 取内容，`current()` 返回选中项的下标，没有选中返回 −1。`state='readonly'` 表示只能选不能输入。

[[widgets]]

登录界面的做法分四步：先把界面粗分成几块（Frame）；再给每块划分网格；然后用动态变量处理数据；最后绑定事件（得到焦点时换提示文字，点“保护账号”时切换星号）。

```py t="登录界面：事件处理部分" p=127 norun
from tkinter import *
from tkinter import ttk
def account_got_focus(event):
    prompt_content.set('请输入账号信息！')
def password_got_focus(event):
    prompt_content.set('请输入密码信息！')
def validate_got_focus(event):
    prompt_content.set('请输入右边灰色图片中的四个数字！')

def change_protect_status():
    if protect_variable.get() == 1:
        comboAccount['show'] = '*'
    else:
        comboAccount['show'] = ''
```
>> `bind` 绑定的函数有 `event` 参数，`command` 指定的函数没有。

```py t="登录界面：界面部分" p=128 norun
root = Tk()
root.title('通达信网上交易V2.94')
frame = ttk.Frame(root)
frame.grid(row=0, column=0)
panel = Frame(frame, borderwidth = 5, relief = 'ridge')
panel.grid(row = 0, column = 0, padx = 7, pady = 5)
prompt_content = StringVar()
prompt_content.set('请输入密码信息!')
labelPrompt = ttk.Label(frame, font = ('黑体', 11), textvariable = prompt_content)
labelPrompt.grid(row = 1, column = 0, sticky = W, padx = 10, pady = 5)
#第 0 行：单选按钮，共用 trading_type
trading_type = IntVar()
trading_type.set(0)
radioOrdinary = ttk.Radiobutton(panel, text = '普通交易', variable = trading_type, value = 0)
radioOrdinary.grid(row = 0, column = 1)
radioCredit = ttk.Radiobutton(panel, text = '信用交易',  variable = trading_type, value = 1)
radioCredit.grid(row = 0, column = 2)
#第 1 行：账号类型
labelType = ttk.Label(panel, text = '账号类型: ', padding = (30,0,5,0), justify='right')
labelType.grid(row = 1, column = 0)
account_type_values = ['客户号', '资金账号', '深A股东', '沪A股东']
comboAccountType = ttk.Combobox(panel, values = account_type_values,  width=28, state='readonly')
comboAccountType.grid(row = 1, column = 1, columnspan = 3, pady = 3)
comboAccountType.set('客户号')
protect_variable = IntVar()
protect_variable.set(1)
checkProtect = ttk.Checkbutton(panel, text = '保护账号', variable = protect_variable,
       onvalue = 1, offvalue = 0, command = change_protect_status, padding = (3,0,8,0))
checkProtect.grid(row = 1, column = 4)
#第 2 行：客户号
ttk.Label(panel, text = '客户号: ', padding = (30,0,5,0), justify='right').grid(row = 2, column = 0)
account_values = []
comboAccount = ttk.Combobox(panel, values=account_values, width=28, show='*')
comboAccount.bind('<FocusIn>', account_got_focus)
comboAccount.grid(row = 2, column = 1, columnspan = 3, pady = 3)
remember_variable = IntVar()
remember_variable.set(1)
checkRemember = ttk.Checkbutton(panel, text = '记住账号',  variable = remember_variable, padding = (3,0,8,0))
checkRemember.grid(row = 2, column = 4)
#第 3 行：密码
ttk.Label(panel, text = '交易密码: ', padding = (30,0,5,0), justify='right').grid(row = 3, column = 0)
password = StringVar()
password.set('')
entryPassword = ttk.Entry(panel, textvariable = password, width=30, show='*')
entryPassword.bind('<FocusIn>', password_got_focus)
entryPassword.grid(row = 3, column = 1, columnspan = 3, pady = 3, sticky = W)
#第 4 行：验证方式
ttk.Label(panel, text = '安全方式: ', padding = (30,0,5,0), justify='right').grid(row = 4, column = 0)
validate_values = ['验证码', '优盾', '通信密码']
comboValidate = ttk.Combobox(panel, values = validate_values, width = 9)
comboValidate.grid(row = 4, column = 1, pady = 3, sticky = W)
comboValidate.set('验证码')
validate_code = StringVar()
validate_code.set('')
entryValidate = ttk.Entry(panel, textvariable = validate_code, width = 15)
entryValidate.bind('<FocusIn>', validate_got_focus)
entryValidate.grid(row = 4, column = 2, columnspan = 2)
img = PhotoImage(file = 'validate_code.png')
imageValidate = ttk.Label(panel, image = img)
imageValidate.grid(row = 4, column = 4)
#第 5 行：按钮
ttk.Button(panel, text = '确定', width = 7).grid(row = 5, column = 1,pady = 5,sticky=E)
ttk.Button(panel, text = '取消', width = 7).grid(row = 5, column = 2)
ttk.Button(panel, text = '帮助', width = 7).grid(row = 5, column = 3)
ttk.Label(panel, text = '通信设置').grid(row = 5, column = 4)

comboAccount.focus()
root.mainloop()
```
