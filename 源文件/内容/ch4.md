# 面向对象编程
> 类变量和实例变量、构造函数的执行顺序、继承时去哪里找。PPT 里两道标着“阅读代码分析结果”的题都在这一章。

## 对象与类 | ppt 5–15
**对象**是具有状态、行为和标识的实体。状态 = 所有属性及其当前的值；行为 = 能做的操作；标识 = 即使属性完全相同，两个对象也是两个。

**类**是一组有相似属性和行为的对象的抽象，是模板；**对象**是类的实例，有自己的属性值，占用存储空间。类里面包括**成员变量**（属性）和**成员函数**（操作）。

例如 `Baby` 类：属性有姓名、性别、年龄、体重、便便次数；行为有吃、拉、笑、打招呼。

## 定义类与构造函数 | ppt 17–22 | star
构造函数 `__init__` 在创建对象时**自动调用**，用 `self.名字 = 值` 来定义并初始化成员变量。`self` 就是正在创建（或正在操作）的那个对象，调用时不用自己传。

```py t="完整的 Baby 类" p=17 classes
class Baby :
    #constructor
    def __init__(self,name,g,w):
        self.name = name
        self.gender = g
        self.age = 0
        self.weight = w
        self.numPoops = 0
    def poop(self):
        self.numPoops += 1
        print("Dear mother,", end="")
        print("I have pooped.")
    def sayHi(self):
        print("Hi,my name is ", end='')
        print(self.name)
    def eat(self, foodWeight):
        self.weight += foodWeight

# create a new object
dawa = Baby("大力士", "M", 20)
erwa = Baby("千里眼", "M", 16)
dawa.sayHi()  #把sayHi作用于dawa
erwa.eat(1)   #把eat(1)作用于erwa
erwa.poop()
print(erwa.weight, erwa.numPoops, dawa.numPoops)
```
>> 可以在创建时确定的值（姓名、体重）做成参数，一开始就固定的值（年龄 0）直接赋值。成员函数里访问自己的成员变量**必须写 `self.`**。

`dawa.eat(1)` 相当于 `Baby.eat(dawa, 1)`：点号前面的对象自动成为 `self`。所以每个对象有自己的数据，但共用一份代码。

```py id=money t="构造函数的执行过程" p=20
class Dollar :
    def __init__(self):
       self.n = 100
       print(self.n, "dollars come to my home")
class Money :
    def __init__(self):
        self.d = Dollar()
        print("All money come to my home")

m = Money()
```
@7 先去创建 Dollar 对象，执行它的构造函数，回来才执行下一行
>> 先打印美元那句，再打印 All money 那句。构造函数里又创建别的对象时，要先把里面的构造函数执行完。

```py t="访问成员变量和函数" p=27
class Player :
    def __init__(self):
        self.name = ' '
        self.age = 0
        self.height = ''
        self.weight = ''
    def say(self, s):
        print(self.name + ": " + s)
zhubajie = Player()
zhubajie.name = "猪八戒"
zhubajie.age = 800
zhubajie.height = "天一样高"
zhubajie.weight = "地一样重"
zhubajie.say("师傅，咱们别去西天了，改去月宫吧")
```

::: trap 忘写 self
方法定义时漏掉 `self`，调用 `obj.f()` 会报 TypeError（多给了 1 个参数）。方法里写 `name = name` 而不是 `self.name = name`，只是创建了局部变量，对象上没有这个属性，之后访问 `obj.name` 报 AttributeError。
:::

**类的设计**（第 26～29 页）：从问题里找“东西”作为类，找“特征”作为成员变量，找“动作”作为成员函数。例如画图程序可以设计 `Point`（x, y）、`Line`（start, end 两个 Point）、`Circle`（center 是一个 Point，加 radius）、`Rectangle`（p 是一个 Point，加 width、height）。一个类的成员变量可以是另一个类的对象。

## 引用类型与参数 | ppt 30–34 | star
对象放在堆里，变量里存的是引用。对自定义的对象，`==` 默认比较的是**是不是同一个对象**，不比较属性。

```py t="引用与对象" p=31
class Baby :
    def __init__(self,name,g,w):
        self.name = name
        self.gender = g
        self.weight = w
wukong1 = Baby("孙悟空", "M", 20)
wukong2 = Baby("孙悟空", "M", 20)
print(wukong1 == wukong2)
print(wukong1.name == wukong2.name)
wukong1 = wukong2
print(wukong1 == wukong2)
wukong1.weight = 99
print(wukong2.weight)
```
@10 wukong1 也指向第二个对象，第一个对象没人引用，被回收

```py id=ref t="对象引用作为函数参数" p=34
class Counter:
   def __init__(self):
      self.i = 0
class Reference:
    def plus1(self,i):
        i += 1
    def plus2(self,c):
        c.i += 1
    def create(self,c):
        c = Counter()
        c.i += 1;

i = 0
r = Reference()
r.plus1(i)
print(i)
c1 = Counter()
r.plus2(c1)
print(c1.i)
c2 = Counter()
r.create(c2)
print(c2.i)
```
@6 整数不可变，i += 1 只让形参 i 换指向
@8 顺着引用修改对象本身，外面看得到
@10 形参 c 改指向一个新对象，之后的修改和 c2 无关
>> 结果 0、1、0。三个方法正好对应三种情况：改形参、改对象、换对象。

## 类变量与实例变量 | ppt 35–40 | star
写在类里、方法外面的变量是**类变量**（PPT 叫静态变量），只有一份，所有对象共享，用 `类名.变量` 访问。在 `__init__` 里用 `self.` 定义的是**实例变量**，每个对象一份。

```py t="一个例子" p=36 classes
class Baby:
    numBabiesMade = 0  #class/static variable

Baby.numBabiesMade += 2
b1 = Baby()
b2 = Baby()
print(Baby.numBabiesMade)
print(b1.numBabiesMade)
print(b2.numBabiesMade)
```

```py t="另一个例子" p=37
class Counter:
    ourCount = 0  # class/static variable
    def __init__(self):
        self.myCount = 0  # instance variable
    def increment(self):
        self.myCount += 1
        Counter.ourCount += 1
counter1 = Counter()
counter2 = Counter()
counter1.increment()
counter1.increment()
counter2.increment()
print(Counter.ourCount, counter1.myCount, counter2.myCount)
```

### 读和写的规则不一样
- **读** `obj.x`：先找对象自己，没有再找类，再没有就找父类。
- **写** `obj.x = …`：**永远写在对象自己身上**，不会改到类变量。

```py id=cf t="阅读代码分析结果（PPT 原题）" p=40
class C:
    f = 0
    def __init__(self, k):
        self.f = k
a = 3
x = C(a)
C.f += 1
y = C(a+1)
x = y
print(x.f, C.f)
```
@4 在对象身上新建实例变量 f，盖住类变量 f
@7 改的是类变量
@9 x 改为指向 y 那个对象
>> 答案 `4 1`。`x.f` 是对象自己的 f（由构造函数写入 4），`C.f` 是类变量，只加过一次 1。同名的实例变量和类变量是**两个东西**。

```py t="obj.x += 1 会怎样"
class A:
    n = 0
a = A()
b = A()
a.n += 1
A.n += 5
print(a.n, b.n, A.n)
```
@5 读的时候从类里读到 0，写的时候写到对象自己身上，从此 a 有了自己的 n
>> 这是最常见的陷阱：`a.n += 1` 等于 `a.n = a.n + 1`，右边读类变量，左边写实例变量。

::: trap 类变量是列表时，又变了
如果类变量是列表，`self.items.append(x)` 没有给 `self.items` 赋值，只是改了共享的那个列表，所以**所有对象都会看到**。要各自独立，就在 `__init__` 里写 `self.items = []`。
:::

**静态成员函数**：前面加 `@staticmethod`，没有 `self`，用 `类名.函数名()` 调用。

```py t="静态成员函数" p=39
class Math:
    @staticmethod
    def sin(): # no 'self'
        print('sin')

Math.sin()
```

## 访问控制 | ppt 42–49 | star
抽象与封装：外部只看接口（能做什么），内部才关心实现（怎么做）。例如银行账户，外部只能存款、查余额，不该直接改余额。

| 谁能访问 | Java | Python |
|---|---|---|
| 所有人 | `public` | 默认 |
| 类本身和子类 | `protected` | 前缀 `_` |
| 只有类本身 | `private` | 前缀 `__` |

```py t="外部不能直接访问私有成员" p=48
class BankAccount:
    def __init__(self):
        self.__number = ''   #private
        self.__balance = 0.0 #private
        self.__password = '' #private
    def deposit(self, money):
        self.__balance += money
    def acc_balance(self):
        print(self.__balance)
    def resetPassword(self, pwd):
        self.__password = pwd

account = BankAccount()
account.deposit(1000000)
account.acc_balance()
print(account.__balance)
```
>> 最后一行报 AttributeError。通常用 `getXXX()` 查询、`setXXX()` 修改。

::: trap 在外面给 __balance 赋值不会报错
`account.__balance = 1000000` **不报错，但也没有改到真正的余额**：它只是给对象新加了一个叫 `__balance` 的普通属性。类里面的 `self.__balance` 会被 Python 改名为 `_BankAccount__balance`，两者不是同一个。逐步执行下面的代码，看对象里同时出现两个名字。
:::

```py t="私有成员的改名机制" p=49
class BankAccount:
    def __init__(self):
        self.__balance = 0.0
    def deposit(self, money):
        self.__balance += money
    def acc_balance(self):
        print(self.__balance)

account = BankAccount()
account.__balance = 1000000
account.deposit(5)
account.acc_balance()
print(account.__balance)
```

::: more 单下划线只是约定
PPT 把 `_` 对应到 protected。Python 并不会阻止外部访问 `obj._x`，它只是提醒“请不要在外面用”。
:::

## 继承 | ppt 51–68 | star
类之间有三种关系：**泛化**（is a，继承）、**聚合**（part of，整体与部分）、**关联**（有语义联系）。例如信用卡和借记卡都有卡号、持卡人、有效期，可以提取出父类“银行卡”，各自只写不同的部分。

`class Wizard(Dude):` 表示 Wizard 继承 Dude，拥有 Dude 的全部成员，只需再写新增的。**子类对象也是父类对象。**

```py t="Dude → Wizard → GrandWizard" p=60 classes
class Dude ():
    def __init__(self):
        self.name = ''
        self.hp = 100    # 血量
        self.mp = 0      # 魔力值
    def sayName(self):
        print(self.name)
    def punchFace(self, target):
        target.hp -= 10
class Wizard (Dude):
    def __init__(self):
        Dude.__init__(self)
        self.spells = []
    def cast(self, spell):
        self.spells.append(spell)
        self.mp -= 10
class GrandWizard (Wizard):
    def sayName(self):
        print("Grand wizard", self.name)

dude1 = Dude()
grandWizard1 = GrandWizard()
grandWizard1.name = "Flash"
grandWizard1.sayName()
grandWizard1.punchFace(dude1)
grandWizard1.cast('fire')
print(dude1.hp, grandWizard1.hp, grandWizard1.mp)
```
@12 显式调用父类构造函数，否则没有 name、hp、mp
@22 GrandWizard 没有写 __init__，沿继承链找到 Wizard 的
@25 沿 GrandWizard → Wizard → Dude 找到 punchFace
>> 在类里找不到的方法，就去父类找，一直往上。子类重新定义了同名方法，就用子类的（**覆盖**）。

[[lookup]]

```py t="父类不能用子类的东西" p=68
class Parent:
    x = 1
class Child(Parent):
    def __init__(self):
        self.name = ''
    def setName(self, s):
        self.name = s
a = Parent()
a.setName("悟空")
print(a.name)
```
>> 报 AttributeError。查找方向只能**从子类往父类**，反过来不行。

::: trap 子类写了 __init__ 却没有调用父类的
子类一旦定义自己的 `__init__`，父类的就**不会自动执行**。忘写 `Parent.__init__(self)`，父类该定义的成员变量就不存在，用到时报 AttributeError。子类没写 `__init__`，则自动用父类的。
:::

```py t="self 永远是真实的对象"
class A:
    def hello(self):
        self.who()
    def who(self):
        print('A')
class B(A):
    def who(self):
        print('B')
b = B()
b.hello()
```
@3 self 是 B 的对象，所以从 B 开始找 who
>> 输出 B。就算正在执行父类里的代码，`self.who()` 也是从对象**真实的类**开始查找。

## 子类对象的存储 | ppt 69–74 | star
子类对象是一个独立、完整的对象，里面包含一个“父类子对象”，像洋葱一层包一层。在 Python 里，所有成员变量都放在同一个对象的 `__dict__` 里。

```py t="示例：钢铁侠" p=73
class Man:
    def __init__(self):
        self.name = ' '
class IronMan(Man):
    def __init__(self):
        Man.__init__(self)
        self.nickname = ' ';
    def myprint(self):
        print("Man: " + self.name)
        print("Ironman: " + self.nickname)

im = IronMan()
im.nickname = "钢铁侠"
m = im
m.name = "Tony Stark"
im.myprint()
```
@14 m 和 im 是同一个对象，脱下盔甲还是他

```py id=pc t="阅读代码分析结果（PPT 原题）" p=74
class Parent:
    x = 1
    def __init__(self, n):
        self.y = n
        Parent.x += 1
class Child(Parent):
    x = 10
    y = 2
    def __init__(self, n):
        sum = self.y
        Parent.__init__(self, n)
        sum += self.y
        self.y = sum
        self.x = n
c = Child(5)
print(c.x, c.y, Child.x, Child.y, Parent.x)
```
@10 对象自己还没有 y，到类 Child 里找到 2
@4 在对象上写入 y = 5
@5 改的是 Parent 的类变量 x，从 1 变成 2
@12 现在对象自己有 y 了，读到 5，2 + 5 = 7
@14 在对象上写入 x = 5，不影响 Child.x
>> 答案 `5 7 10 2 2`。做法：画三个框（Parent 类、Child 类、对象 c），**每次写 `self.` 就写进 c 的框，每次写 `类名.` 就改类的框；读 `self.y` 时先看 c 的框，没有再看 Child，再看 Parent**。

## 对象的内存过程 | ppt 76–90
PPT 用 12 页图讲了 `Cat('kitty')` 的全过程：先在堆里创建一个空的 Cat 对象，再调用 `__init__`，`self` 指向这个对象，然后往里面加 name 和 times_meowed；构造函数结束后，对象的地址交给 `kitty`。调用 `kitty.meow()` 时，`self` 又指向同一个对象。

```py t="程序运行过程" p=79 classes py
class Cat:
  def __init__(self, new_name):
    self.name = new_name
    self.times_meowed = 0
    print(self.name)
  def meow(self):
    print('meow')
    self.times_meowed += 1
def main():
   kitty = Cat('kitty')
   kitty.meow()
   print(kitty.__dict__)
main()
```
@3 self 指向刚创建的对象，往它身上加属性 name
>> `kitty.__dict__` 是对象所有实例变量组成的字典，输出 `{'name': 'kitty', 'times_meowed': 1}`。PPT 还有 `print(kitty)`，输出类似 `<__main__.Cat object at 0x000001FB108D7DC0>`，后面是地址，每次运行不同，考试不会要求写具体数值。
