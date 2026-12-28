# 多线程编程
> 线程的执行顺序不确定。题目通常问：可能输出什么、一定输出什么、加了锁或信号量之后结果是什么。

## 进程 | ppt 4–19
为了提高资源利用率，现代操作系统让多个程序同时在系统中运行（多道程序）。硬件只有一份，操作系统给每个程序造出一台“虚拟计算机”，让它以为自己独占 CPU 和内存，就像《楚门的世界》。

**进程 = 正在执行的程序**。它包含：代码、数据、CPU 寄存器的值（如 PC，指向下一条指令）、堆、栈、一组系统资源（地址空间、打开的文件）。

程序是静态的代码；进程是动态的，是程序加上运行时的全部状态。同一个程序可以对应多个进程。

### 三种基本状态
- **运行 Running**：正占着 CPU。运行的进程数不超过 CPU 数。
- **就绪 Ready**：什么都准备好了，只差 CPU。
- **阻塞 Blocked**：在等某件事（如输入输出），**就算 CPU 空着也不能运行**。

[[state]]

## 线程 | ppt 20–28
**线程是进程中的一条执行流程。**为什么需要它？以 MP3 播放器为例，要读取、解压、播放：

- 单进程顺序执行：读文件时不能播放，声音会断断续续，效率低；
- 三个进程：能并发，但进程之间共享数据很麻烦；
- 三个线程：**既能并发执行，又共享同一块地址空间**。

进程 = 线程 + 资源平台。一个进程可以有多个线程；各线程共享全局变量和堆，但每个线程有自己的栈和寄存器。在 Python 里，线程执行的就是一个函数。

## Thread 类的用法 | ppt 30–34 | star
用法 1：直接创建 `threading.Thread` 对象，用 `target` 指定入口函数。用法 2：写一个 `Thread` 的子类，重写 `run` 函数。两种都要调用 `start()` 才会启动。

`Thread(group=None, target=None, name=None, args=(), kwargs=None, daemon=None)`

- `target`：要执行的函数，**只写名字，不加括号**；
- `args`：函数的参数，是元组，一个参数要写 `(x,)`；
- `kwargs`：关键字参数；
- `name`：线程名，默认 Thread-N；
- `daemon`：是否随主线程一起退出。

::: fix kwargs 的类型（第 31 页）
PPT 写的类型是“集合”，应该是**字典**，例如 `kwargs={'n': 3}`。
:::

```py id=egg t="先有鸡还是先有蛋" p=32 norun
import threading
class MyThread(threading.Thread):
    def run(self):
        for i in range(3):
            print("先有蛋")

thread1 = MyThread()
thread1.start()
for i in range(3):
    print("先有鸡")
```
>> `start()` 之后，主线程和 thread1 **并发执行**，谁先打印由系统调度决定，所以输出顺序**不确定**：可能先三个蛋再三个鸡，也可能交错。能确定的只有：一共 3 个蛋、3 个鸡。

::: trap start() 和 run() 不同
`thread1.start()` 启动新线程；`thread1.run()` 只是普通的函数调用，在当前线程里执行完才继续，没有并发，输出顺序就是确定的。
:::

### join：等它执行完
`t.join()` 让当前线程停下来，**直到线程 t 结束**才继续。

```py t="不加 join" p=34 notrace
import threading
import time
def rest():
    time.sleep(0.3)   #PPT 原文是 3 秒
    print("大梦谁先觉,平生我自知")

zhuge = threading.Thread(target=rest)
zhuge.start()
#zhuge.join()
print("主线程（刘备）走了。。。")
```

```py t="加上 join" p=34 notrace
import threading
import time
def rest():
    time.sleep(0.3)
    print("大梦谁先觉,平生我自知")

zhuge = threading.Thread(target=rest)
zhuge.start()
zhuge.join()
print("主线程（刘备）走了。。。")
```
>> 没有 join，刘备不等诸葛亮睡醒就走了；有 join，刘备等到他醒来才走。

::: trap sleep 不等于同步
`time.sleep` 只是让某个线程停一会儿，大多数情况下能得到想要的顺序，但并不保证。要保证顺序，用 `join` 或信号量。
:::

## 互斥：共享数据的竞争 | ppt 36–44 | star
**互斥**：多个线程访问共享资源时，保证它们不互相妨碍。问题的根源是线程宏观上并发、微观上轮流执行，一个线程可能在**读和写之间**被打断。

`count` 初值为 1，线程 1 要加 1，线程 2 要加 2，本来应该得到 4。但每个线程都分三步：读到临时变量、修改、写回。自己安排执行顺序，看看能得到几种结果：

[[race]]

```py t="Python 实现" p=43 norun
import threading
def run1():
    global count  #a global variable
    tmp1 = count
    tmp1 += 1
    count = tmp1
def run2():
    global count
    tmp2 = count
    tmp2 = tmp2 + 2
    count = tmp2
count = 1
t1 = threading.Thread(target = run1)
t1.start()
t2 = threading.Thread(target = run2)
t2.start()
print(count)
```
>> 两个线程都执行完后，count 可能是 **2、3 或 4**。而且这里没有 join，主线程执行 `print(count)` 时两个线程可能还没跑完，理论上连 1 都可能出现。实际运行多半是 4，因为函数太短，来不及被打断，但这只是运气。

解决办法：同一时刻只允许一个线程访问共享数据。

### 互斥锁
用 `threading.RLock()` 创建锁。访问共享数据前 `lock.acquire()` 上锁，用完 `lock.release()` 解锁。别的线程申请同一把锁时会被阻塞，直到锁被释放。

```py t="基于互斥锁的数据共享" p=46 notrace
import threading
import time
def run1():
    global count
    lock.acquire() #申请上锁
    tmp1 = count
    tmp1 += 1
    count = tmp1
    lock.release() #申请解锁
def run2():
    global count
    lock.acquire()
    tmp2 = count
    tmp2 = tmp2 + 2
    count = tmp2
    lock.release()
lock = threading.RLock() #创建锁对象
count = 1
t1 = threading.Thread(target = run1)
t1.start()
t2 = threading.Thread(target = run2)
t2.start()
time.sleep(0.2)
print(count)
```
>> 加锁后结果是 4。锁只保证“不会同时进入”，**不保证谁先谁后**，但先加 1 还是先加 2 结果相同。`sleep(0.2)` 是为了等两个线程结束，更可靠的做法是 `t1.join(); t2.join()`。

::: trap 忘记 release
`acquire` 之后如果没有 `release`，其他线程会一直等下去，程序卡住。
:::

## 同步与信号量 | ppt 49–59 | star
**同步**：多个线程的事件有先后关系，要互相配合。一句话区分：**互斥是竞争，同步是合作。**

Python 提供条件变量 Condition、信号量 Semaphore、事件 Event、屏障 Barrier。重点是信号量。

**信号量**（Dijkstra，1965）是一个计数器，表示当前可用资源的数量：

- **P 操作 = `acquire()`**：申请一个资源，计数减 1；没有资源就阻塞等待；
- **V 操作 = `release()`**：释放一个资源，计数加 1；有人在等就唤醒一个。

`threading.Semaphore(value=1)`，value 是初始的资源数，默认 1，相当于互斥锁。

::: more 信号量的值能不能是负数
PPT 讲的理论模型里，负数的绝对值表示正在等待的进程个数。Python 的 `Semaphore` 内部计数不会小于 0，等待的线程另外记录。做题时按“有就减 1 通过，没有就等”来推就行。
:::

### 用信号量保证先后
要让 A 先、B 后：信号量 S **初值设为 0**；A 做完后 `S.release()`；B 开始前 `S.acquire()`。就算 B 先运行，也会因为 S 是 0 而被挡住。

```py t="例程：不加信号量" p=52 norun
import threading
def order():
    print("1_点餐")
def cook():
    print("2_烹饪")
T1 = threading.Thread(target=order)
T1.start()
T2 = threading.Thread(target=cook)
T2.start()
T1.join()
T2.join()
print("3_味道不错。。。")
```
>> 有两个 join，所以第 3 句**一定最后**；但 1 和 2 谁先，没有保证。

```py t="同步例一：加上信号量" p=58 notrace
import threading
def order():
    print("1_点餐")
    S.release()
def cook():
    S.acquire()
    print("2_烹饪")

S = threading.Semaphore(0)
T1 = threading.Thread(target=order)
T1.start()
T2 = threading.Thread(target=cook)
T2.start()
T1.join()
T2.join()
print("3_味道不错。。。")
```
>> 现在顺序一定是 1、2、3，哪怕把 `T2.start()` 写在 `T1.start()` 前面也一样。

[[sem]]

## 生产者与消费者 | ppt 60–67 | star
缓冲区 buffer 只能放一个数据。生产者不断放入，消费者不断取出打印。正确的顺序是 P C P C …；`PPCC` 会丢数据，`PCCP` 会重复取。

```py t="没有同步" p=63 norun
import threading
def run_producer():
    global buffer
    for i in range(1,6):
        buffer = i
def run_consumer():
    for i in range(5):
        print(buffer)
buffer = 0
p = threading.Thread(target = run_producer)
p.start()
c = threading.Thread(target = run_consumer)
c.start()
```
>> 结果不确定。生产者很快就跑完，所以实际运行时常常看到五个 5。

分析同步关系有两条：放入之后才能取（**先存后取**）；取走之后才能放下一个（**先取后存**）。每条关系用一个信号量：

| 信号量 | 含义 | 初值 | 谁申请 | 谁释放 |
|---|---|---|---|---|
| `BufferNum` | 空闲缓冲区的个数 | 1 | 生产者放入前 | 消费者取走后 |
| `DataNum` | 缓冲区中数据的个数 | 0 | 消费者取出前 | 生产者放入后 |

```py id=pcsem t="参考代码" p=66 notrace
import threading
def run_producer():
    global buffer
    for i in range(1,6):
        BufferNum.acquire()
        buffer = i
        DataNum.release()
def run_consumer():
    for i in range(5):
        DataNum.acquire()
        print(buffer)
        BufferNum.release()
BufferNum = threading.Semaphore(1)
DataNum = threading.Semaphore(0)
buffer = 0
p = threading.Thread(target = run_producer)
p.start()
c = threading.Thread(target = run_consumer)
c.start()
```
>> 结果一定是 1 2 3 4 5，每行一个。口诀：**各自申请自己需要的，释放对方需要的。**

[[pcsim]]

::: tip 两个初值为什么不同
开始时缓冲区是空的：有 1 个空位，0 个数据。所以 `BufferNum = 1`，`DataNum = 0`，生产者先走。如果两个都设成 0，双方都在等，程序卡死；如果 `DataNum` 设成 1，消费者可能先打印出初始的 0。
:::
