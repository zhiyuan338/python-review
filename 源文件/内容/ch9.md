# 网络编程
> 两台电脑上的程序怎样对话。读代码题容易考 TCP 两端的步骤和先后、`str` 与 `bytes` 的转换、聊天程序两个窗口各显示什么。

## 网络模型与通信模式 | ppt 4–14
**计算机网络**：用通信设备和线路，把地理位置不同的一组计算机连接起来，并使用**共同的协议**来交流信息。小写的 internet 泛指“互联的网络”，大写的 Internet（因特网）是其中最大的一个。

要传一张大图片，得解决一串问题：怎么分割、怎么定位地址、怎么选路径、丢了怎么办、怎么在电线上传。做法是**分层**：每层只负责一件事，上下层之间是服务与被服务的关系，同一层的两端按协议通信。

| OSI 参考模型（7 层） | TCP/IP 体系结构（4 层） | 例子 |
|---|---|---|
| 应用层、表示层、会话层 | 应用层 | HTTP、SMTP |
| 传输层 | 传输层 | TCP、UDP |
| 网络层 | 网络层 | IP |
| 数据链路层、物理层 | 物理接口层 | 以太网 |

**网络协议**：为进行数据交换而建立的规则、标准或约定的集合，例如消息的格式、各项活动的次序。

### 两种通信模式

| | 面向连接 Connection-oriented | 无连接 Connectionless |
|---|---|---|
| 开始之前 | 先建立连接，维持一条信道 | 不联系，直接发 |
| 数据怎么走 | 沿同一条信道依次发送 | 拆成数据包（packet），各走各的路，到了再组装 |
| PPT 的比喻 | 打电话；火车车厢按 P1、P2、P3 的顺序到 | 每个包自己选路线，先发的不一定先到 |
| 代表 | TCP | UDP |

## IP 地址与域名 | ppt 15–21 | star
**IP 地址**用来在主机之间定位。IPv4 地址是 **32 位**二进制，每 8 位写成一个十进制数，用点隔开，叫“点分十进制”，所以每一段都在 0～255 之间。IPv6 地址是 **128 位**，每 16 位写成一组十六进制，用冒号隔开，共 8 组。

[[ip]]

::: fix 二进制少了一位（第 15 页）
PPT 给的 `1010011001101110000010001110110` 只有 **31** 位。166.111.4.118 的正确写法是 `10100110 01101111 00000100 01110110`，少的是 111 那一段里的一个 1。
:::

```py t="32 位二进制转成点分十进制"
s = '10100110011011110000010001110110'
parts = []
for i in range(0, 32, 8):
    parts.append(str(int(s[i:i+8], 2)))
print('.'.join(parts))
```
>> 每次切 8 个字符，用 `int(…, 2)` 按二进制转成整数，再拼起来。能表示的地址：IPv4 有 2³² 个，约 43 亿；IPv6 有 2¹²⁸ 个。

### 域名和 DNS
数字不好记，所以有**域名**，例如 `mail.tsinghua.edu.cn`。它是层次结构，**从左到右，域的范围越来越大**：主机 mail → 清华 → 教育网 → 中国。最右边是顶级域名，分通用的（edu、com、gov、org、net）和地域的（cn、uk、kr）。

**DNS 服务器**负责把域名翻译成 IP 地址。有一个特殊的名字：`localhost` 就是 `127.0.0.1`，表示**本机**。在一台电脑上同时测试两端的程序，就用它。

::: more “你家的地址”（第 16 页的笑话）
别人问的是住址，程序员依次回答了 IP 地址、本机地址 127.0.0.1 和网卡的物理地址（MAC 地址，6 个字节，写成 `29:01:38:62:31:58` 这样的十六进制）。
:::

### socket 模块里的查询函数

| 函数 | 功能 |
|---|---|
| `gethostname()` | 当前主机名 |
| `gethostbyname(name)` | 主机名 → IP 地址 |
| `gethostbyaddr(ip)` | IP 地址 → 主机名 |
| `getservbyname(service)` | 服务名 → 端口号 |
| `getservbyport(port)` | 端口号 → 服务名 |

```py t="地址转换" p=21 in="localhost" notrace
import socket

name = input("input hostname:")
ip =  socket.gethostbyname(name)
print('IP of ' + name + ' is :' + ip)
```
>> 返回的 ip 是**字符串**，所以能直接用 `+` 拼接。域名不存在或者没有联网时，报 `socket.gaierror`。

::: quick 端口号是 int，其余是 str
import socket; socket.getservbyname('http')
import socket; socket.getservbyname('https')
import socket; socket.getservbyname('ftp')
import socket; socket.getservbyport(25) ;; 发邮件用的协议
import socket; socket.gethostbyname('127.0.0.1') ;; 已经是 IP，原样返回
:::

## socket、端口、TCP 与 UDP | ppt 23–34
**socket** 是给开发人员的抽象接口，让两台联网计算机上的**进程**可以对话，不用管底层细节。它像墙上的**插座**：发送进程把数据送进自己的插座，接收进程从自己的插座里取。用起来又像文件：可以读，可以写，用完要关。socket 以上归程序员管，socket 以下的 TCP、缓冲区归操作系统管。

### Client/Server 模型
- **客户 Client**：主动发起通信，请求服务。例如浏览器、Foxmail。
- **服务器 Server**：等着接收通信，提供服务。例如 Apache、邮件服务器。

客户要连上服务器，必须知道三样东西：对方的**域名或 IP 地址**、**端口号**、**传输协议**（TCP 或 UDP）。

### 端口
一台计算机通常只有一个网络连接，但同时有很多程序在用。数据到了这台计算机后，靠**端口号**决定交给哪个程序。IP 地址像楼的地址，端口号像房间号。

- 端口不是物理位置，是软件抽象，代表某一个服务；
- 16 位数字，范围 **0～65535**；
- **0～1023 是保留端口**，自己写程序用 1024 以上的。

| 服务 | 端口 | 服务 | 端口 |
|---|---|---|---|
| FTP | 21 | HTTP | 80 |
| TELNET | 23 | HTTPS | 443 |
| SMTP | 25 | POP3 / POP3 加密 | 110 / 995 |

### TCP 和 UDP

| | TCP 传输控制协议 | UDP 用户数据报协议 |
|---|---|---|
| 方式 | 面向连接，像打电话 | 无连接，像寄明信片 |
| 可靠性 | **可靠**：确认、重传、保证顺序 | **不可靠**：可能丢，程序自己处理 |
| 数据形式 | 连续的**字节流** | 一个个独立的数据包 datagram |
| 速度 | 额外开销大，较慢 | 快 |
| Python 里的类型 | `socket.SOCK_STREAM` | `socket.SOCK_DGRAM` |
| 例子 | HTTP、FTP、TELNET | DNS 查询、实时音视频 |

::: tip 用笑话记区别
TCP 的笑话每句话都要对方确认一遍，最后还是超时重来；UDP 的笑话是 “I'm telling a UDP joke, but you may not get it”，讲完就走，不管你收没收到。
:::

## TCP 两端的固定步骤 | ppt 35–49 | star
服务器比客户端多三步：`bind`、`listen`、`accept`。

| 顺序 | 服务器 Server | 客户端 Client |
|---|---|---|
| 1 | `sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)` | 同左 |
| 2 | `sock.bind((host, port))` 绑定地址 | |
| 3 | `sock.listen(backlog)` 开始监听 | |
| 4 | `connection, address = sock.accept()` **等**客户来 | `sock.connect((host, port))` |
| 5 | `connection.recv()` / `connection.sendall()` | `sock.sendall()` / `sock.recv()` |
| 6 | `connection.close()`，回到第 4 步等下一个 | `sock.close()` |

- `AF_INET` 表示 IPv4，`SOCK_STREAM` 表示 TCP 流；
- `accept()` 和 `recv()` 会**阻塞**：没有客户、没有数据，程序就停在那一行；
- `recv(n)` **最多**收 n 个字节，收到多少返回多少；
- `sendall(data)` 保证全部发完；`send(data)` 可能只发出一部分，返回实际发出的字节数。

[[tcp]]

```py id=tcpmini t="两端放在一个程序里，真实运行" notrace
import socket
import threading
def server():
    connection, address = sock.accept()
    buf = connection.recv(50)
    print("Client:", buf)
    connection.sendall(b'Hi there, client')
    connection.close()

sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.bind(("localhost", 6789))
sock.listen(1)
t = threading.Thread(target=server)
t.start()

client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
client.connect(("localhost", 6789))
client.sendall(b'Hi there, server')
buf = client.recv(50)
print("Server: " + buf.decode('UTF-8'))
client.close()
t.join()
sock.close()
```
@5 停在这里，直到客户端发来数据
@6 直接打印 bytes，所以有 b 和引号
@20 decode 之后是 str，没有 b 和引号
>> 虽然是两个线程，但输出顺序**确定**：客户端要等服务器回话才能往下走，而服务器是先打印再回话。两端的 `recv` 起到了同步作用，和第 8 章的信号量是一个道理。

::: trap 服务器有两个 socket
`sock` 只负责在门口等人（`accept`），真正和客户收发数据的是 `accept` 返回的 `connection`。`accept` 返回**二元组**：新的 socket 和客户的地址。每来一个客户，就得到一个新的 `connection`。
:::

::: trap connect 和 bind 的参数是一个元组
写 `sock.connect(("localhost", 6789))`，**两层括号**。少写一层就成了两个参数，报 `TypeError`。端口号要写整数，写成 `"6789"` 也是 `TypeError`。
:::

::: trap 必须先启动服务器
服务器还没有 `listen`，客户端就 `connect`，报 `ConnectionRefusedError`。
:::

::: fix 变量名容易误解（第 47 页）
PPT 写的是 `recvMsgSize = connection.recv(buffersize)`，但 `recv` 返回的是**收到的数据**（bytes），不是长度。要长度得写 `len(…)`。
:::

### 网络上只能传 bytes
`str` 要先编码成 `bytes` 才能发，收到后再解码回 `str`：

- 编码：`bytes(s, encoding="utf-8")` 或 `s.encode('utf-8')`；
- 解码：`buf.decode('utf-8')`。

直接 `sock.sendall("hi")` 报 `TypeError`。UTF-8 里一个英文字母占 **1** 个字节，一个常用汉字占 **3** 个字节。

::: quick str 和 bytes
bytes('bye', encoding='utf-8')
bytes('bye', encoding='utf-8') == 'bye' ;; 类型不同，永远不相等
b'bye'.decode('utf-8') == 'bye'
len('清华'), len('清华'.encode('utf-8'))
b'abc'[0] ;; 取一个字节，得到的是整数
b'abc'[0:1] ;; 切片得到的还是 bytes
'Client: ' + b'hi'
bytes('bye') ;; 字符串转 bytes 必须指明编码
:::

### TCP 是字节流，没有“一条消息”的概念

```py t="发两次，不等于收两次" notrace
import socket
sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.bind(("localhost", 6789))
sock.listen(1)

client = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
client.connect(("localhost", 6789))
client.sendall(b'Hello')
client.sendall(b'World')
client.close()

connection, address = sock.accept()
while True:
    buf = connection.recv(4)
    if buf == b'':
        break
    print(buf)
connection.close()
sock.close()
```
>> 两次发送的内容首尾相接，接收方按自己的 `recv(4)` 切。**对方关闭连接后，`recv` 不再阻塞，立刻返回空的 `b''`**，这是判断对方走了的标准写法。

[[recv]]

## 例子：聊天程序 | ppt 50–54 | star
规则：client 先说一句，server 显示出来并回一句，client 显示，如此交替，直到双方互道 bye。

```py t="Client 端程序" p=51 norun
import socket
sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.connect(("localhost", 6789))
strSocket = ""
while strSocket != "bye":
    strLocal = input()
    sock.sendall(bytes(strLocal, encoding="utf-8"))
    buf = sock.recv(50)
    strSocket = buf.decode('UTF-8')
    print("Server: " + strSocket)
sock.close()
```
@5 看的是**对方**说的话，不是自己说的
@8 阻塞，等 server 回话
>> 顺序是**先发后收**：键盘 → 发送 → 接收 → 显示。`strSocket` 是从 socket 来的（对方的话），`strLocal` 是从本地键盘来的（自己的话）。

```py t="Server 端程序" p=52 norun
import socket
sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.bind(("localhost", 6789))
sock.listen(1)
while True:
    connection, address = sock.accept()
    strSocket = ""
    while strSocket != "bye":
        buf = connection.recv(50)
        strSocket = buf.decode('UTF-8')
        print("Client: " + strSocket)
        strLocal = input()
        connection.sendall(bytes(strLocal, encoding="utf-8"))
    connection.close()
```
@5 外层循环：一个客户走了，再等下一个，永远不结束
@8 内层循环：和当前客户聊天
>> 顺序是**先收后发**，正好和 client 相反：接收 → 显示 → 键盘 → 发送。如果两端都先收，就会互相等，谁也走不了。

运行结果（第 53 页），两个窗口对照着看：

| 步骤 | Client 窗口 | Server 窗口 |
|---|---|---|
| 1 | 输入 `how are you?` | |
| 2 | | 显示 `Client: how are you?` |
| 3 | | 输入 `fine, thank you. and you?` |
| 4 | 显示 `Server: fine, thank you. and you?` | |
| 5 | 输入 `I'm fine too.` | |
| 6 | | 显示 `Client: I'm fine too.` |
| 7 | | 输入 `good` |
| 8 | 显示 `Server: good` | |
| 9 | 输入 `bye` | |
| 10 | | 显示 `Client: bye` |
| 11 | | 输入 `bye`，发出后退出内层循环 |
| 12 | 显示 `Server: bye`，退出循环 | 回到 `accept`，等下一个客户 |

下面把两端放进同一个程序真实运行，键盘输入按上面的次序依次给两端，用来核对每一行的先后：

```py t="聊天程序的完整过程" p=53 in="how are you?\nfine, thank you. and you?\nI'm fine too.\ngood\nbye\nbye" notrace
import socket
import threading
def server():
    connection, address = listener.accept()
    strSocket = ""
    while strSocket != "bye":
        buf = connection.recv(50)
        strSocket = buf.decode('UTF-8')
        print("Client: " + strSocket)
        strLocal = input()
        connection.sendall(bytes(strLocal, encoding="utf-8"))
    connection.close()

def client():
    sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    sock.connect(("localhost", 6789))
    strSocket = ""
    while strSocket != "bye":
        strLocal = input()
        sock.sendall(bytes(strLocal, encoding="utf-8"))
        buf = sock.recv(50)
        strSocket = buf.decode('UTF-8')
        print("Server: " + strSocket)
    sock.close()

listener = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
listener.bind(("localhost", 6789))
listener.listen(1)
t = threading.Thread(target=server)
t.start()
client()
t.join()
listener.close()
```
>> 为了能自己结束，这里去掉了 server 的外层 `while True`，只接待一个客户，其余和 PPT 相同。

::: trap 只有一方说 bye
每一端的循环都只看**对方**说的话。client 说 bye，server 却回了 `wait`：server 收到过 bye，发完 `wait` 就关闭连接；client 收到的是 `wait`，**还在循环里等键盘**。之后它再发一句，`recv` 会得到空的 `b''`，屏幕上显示 `Server: `，后面什么也没有。
:::

::: trap 直接按回车会卡住
空字符串编码后是 `b''`，`sendall(b'')` 等于什么都没发。于是 server 停在 `recv`，client 也停在 `recv`，双方互等。
:::

::: trap recv(50) 按字节算
一句话超过 50 个字节，一次收不完，剩下的会混进下一次。中文还可能从一个字的中间切断，`decode` 报 `UnicodeDecodeError`。50 个字节只够 16 个汉字。
:::

## URL 与 urllib | ppt 56–61
应用层协议：应用程序利用网络交换专用数据时使用的协议。

| 用途 | 协议 |
|---|---|
| 万维网 | HTTP、HTTPS |
| 发邮件 / 收邮件 | SMTP、MIME、PGP / POP3、IMAP |
| 上传下载 | FTP、TFTP |
| 远程登录 | Telnet |
| 域名解析 | DNS |

**URL（统一资源定位器）**是互联网上文件的地址，由五部分组成：`协议://主机[:端口][/路径/][文件名]`，方括号里的可以省略。端口省略时，用协议的默认端口：**http 是 80，https 是 443**。

[[url]]

### urllib：Python 自带
| 模块 | 作用 |
|---|---|
| `urllib.request` | 用各种协议打开 URL |
| `urllib.parse` | 解析 URL |
| `urllib.error` | 异常类 |
| `urllib.response` | 响应类 |
| `urllib.robotparser` | robots.txt 解析器 |

`urllib.request.urlopen(url)` 打开一个 URL，参数可以是字符串，也可以是 `Request` 对象，返回一个**类似文件的对象**，所以用 `read()` 读。

```py t="whoami.py：抓取网页" p=61 norun
import urllib.request
import os

url = "https://www.cs.tsinghua.edu.cn/info/1132/3612.htm"
response = urllib.request.urlopen(url)
content = response.read()   #return b""

html = content.decode("utf-8")
print(html)
#myfile = open("someone.htm", "wb")
#myfile.write(content)
#myfile.close()
```
@6 得到 bytes
@8 解码成 str
@10 存的是 bytes，所以要用二进制模式 'wb'

要联网才能运行，所以这里不给输出。下面换成不用联网的 data URL（把内容直接写在地址里，第 60 页提到过），看看返回的对象怎么用：

```py t="像文件一样读" notrace
import urllib.request
url = "data:text/html;charset=utf-8,%E6%B8%85%E5%8D%8E"
response = urllib.request.urlopen(url)
content = response.read()
print(content)
html = content.decode("utf-8")
print(html)
print(len(content), len(html))
print(response.read())
```
>> `%E6%B8%85` 是“清”的 3 个 UTF-8 字节在网址里的写法。第二次 `read()` 得到空的 `b''`，和[文件的读写指针](#ch7-2)一样：读到末尾就没有了。

::: trap 网址必须带协议
`urlopen('www.tsinghua.edu.cn')` 报 `ValueError: unknown url type`。浏览器会自动补 `http://`，Python 不会。
:::

## requests 模块 | ppt 62–71 | star
第三方库，不是 Python 自带的，要先安装：`pip install requests`。每个函数对应 HTTP 的一种请求：

| 函数 | 功能 |
|---|---|
| `request()` | 构造一个请求，下面几个都靠它 |
| `get()` | **获取**资源，最常用 |
| `head()` | 只获取头信息 |
| `post()` | 在资源后面**附加**新数据 |
| `put()` | 存储一个资源（整个覆盖） |
| `patch()` | 局部修改 |
| `delete()` | 删除 |

`r = requests.get(url, params=None, …)`：构造一个 Request 发给服务器，返回一个 **Response** 对象。

| Response 的属性 | 说明 | 类型 |
|---|---|---|
| `r.text` | 页面内容 | str |
| `r.content` | 页面内容的二进制形式 | bytes |
| `r.status_code` | 状态码，**200 成功，404 找不到** | int |
| `r.encoding` | 猜测的编码，可以修改 | str |
| `r.headers` | 响应头 | 字典 |
| `r.url` | 实际访问的地址 | str |
| `r.cookies` | cookies | 类似字典 |

::: fix json 和 auth（第 69 页）
`json` 是**函数**，要写 `r.json()`，它把响应内容按 JSON 格式解析成字典或列表。`auth` 不是 Response 的属性，它是发请求时的参数：`requests.get(url, auth=(user, pass))`。
:::

```py t="whoami(again!)" p=68 norun
import requests

url = "https://www.cs.tsinghua.edu.cn/info/1132/3612.htm"
r = requests.get(url)
print(r.text)
print(r.status_code)
print(r.headers)
```
@5 已经是 str，不用 decode
>> 和 urllib 版对比：少了 `read()` 和 `decode()`。如果中文显示成乱码，说明编码猜错了，先写 `r.encoding = 'utf-8'` 再取 `r.text`。

::: trap 网页不存在时，两个库表现不同
`requests.get` **不报错**，`r.status_code` 是 404，要自己检查。`urllib.request.urlopen` 会抛出 `HTTPError`。
:::

### 带参数的请求
在必应搜索 python，地址是 `http://cn.bing.com/search?q=python`。问号后面是参数，写成 `名字=值`，多个参数用 `&` 隔开。`requests.get` 的 `params` 接受字典，自动拼到网址后面：

```py t="向必应服务器发送请求" p=71 norun
import requests

url = "http://cn.bing.com/search"
kv = {'q' : '清华 谌卫军' }
r = requests.get(url,  params = kv)
print(r.text)

fp = open('1.html', 'wb')
fp.write(r.content)
fp.close()
```
@8 写的是 r.content（bytes），所以用 'wb'；要写 r.text 就用 'w'
>> 实际访问的是 `…/search?q=%E6%B8%85%E5%8D%8E+%E8%B0%8C…`。中文会转成 `%` 加十六进制，空格转成 `+`。

```py t="字典怎样变成网址参数" notrace
import urllib.parse
kv = {'q' : '清华 python', 'first' : 11}
print(urllib.parse.urlencode(kv))
```
>> requests 在内部做的就是这件事。一个汉字 3 个字节，所以变成 3 组 `%XX`。

### 服务器怎么知道对方是谁
请求头里的 `User-Agent` 写明了浏览器的型号。Python 程序默认会老实说自己是 `Python-urllib/3.x` 或 `python-requests/2.x`，有的网站会拒绝。改掉它，就能伪装成浏览器：

```py t="伪装为浏览器" p=67 norun
import urllib.request

url = "http://info.tsinghua.edu.cn/"
req = urllib.request.Request(url)
BROWSER = "Mozilla/5.0 (Windows NT 10.0;\
      Win64; x64) AppleWebKit/537.36 (KHTML, like\
      Gecko) Chrome/92.0.4515.107 Safari/537.36" 
req.add_header('User-Agent', BROWSER)
r = urllib.request.urlopen(req)
print(r.headers)
```
@5 行末的反斜杠表示字符串在下一行继续
>> 先造一个 `Request` 对象，加上请求头，再交给 `urlopen`。

::: fix 标题写反了（第 67 页）
PPT 的标题是“伪装为服务器”，代码做的是伪装成**浏览器**（客户端）。
:::

::: trap 字符串续行会带上缩进
用 `\` 在引号里换行时，下一行开头的空格也是字符串的一部分。所以上面的 `BROWSER` 中间多出了几个空格。
:::

## 收邮件：POP3 | ppt 72–76
**POP3（邮局协议第 3 版）只管收邮件**，发邮件用 SMTP。Python 自带 `poplib` 模块。清华的服务器是 `mail.tsinghua.edu.cn`。

| 函数 | 功能 | 返回 |
|---|---|---|
| `POP3(host, port)` | 连接，默认端口 110 | 邮箱对象 |
| `POP3_SSL(host, port)` | 加密连接，默认端口 **995** | 邮箱对象 |
| `getwelcome()` | 欢迎信息 | bytes |
| `user(名)` / `pass_(密码)` | 登录 | |
| `stat()` | 邮箱状态 | 二元组（邮件数, 总大小） |
| `list()` | 邮件列表 | 三元组 |
| `retr(which)` | 取第 which 封 | 三元组（响应, **各行的列表**, 字节数） |
| `quit()` | 关闭连接 | |

::: fix stat 少了括号（第 74 页）
表里写的是 `stat`，它是函数，要写 `stat()`，第 76 页的代码是对的。另外端口号的标准类型是整数，PPT 说“均为字符串”，其实写 `995` 更规范。
:::

```py t="查询邮箱" p=75 norun
import poplib
import getpass

MAIL_SERVER = 'mail.tsinghua.edu.cn'
mailbox = poplib.POP3_SSL(MAIL_SERVER,  '995')
username = input('Username: ')
mailbox.user(username)
password = getpass.getpass(prompt='password: ')
mailbox.pass_(password)
welcome = mailbox.getwelcome()
print(welcome.decode('utf-8'))

num_messages, size = mailbox.stat()
print("Total emails: %s total size: %s"
          % (num_messages, size))
for i in range(num_messages):
    response, lines, octets = mailbox.retr(i+1)
    print(str(i+1) + ' ' + lines[0].decode('utf-8'))

mailbox.quit()
```
@8 和 input 一样读键盘，但屏幕上不显示输入的内容
@9 函数名末尾有下划线，因为 pass 是关键字
@16 邮件从 1 开始编号，range 从 0 开始，所以要加 1
@17 lines 是 bytes 组成的列表，只打印每封信的第一行
>> 两处都用了序列解包：`stat()` 拆成两个变量，`retr()` 拆成三个。

::: tip 第 9 章怎么考
抓网页、搜索、收邮件的代码都要联网，输出每次不一样，很难出成“写出结果”。能出成确定答案的是：TCP 两端的步骤和谁先谁后，聊天程序两个窗口各显示什么，`bytes` 与 `str` 打印时有没有 `b` 和引号，以及端口号、协议这类概念选择。这是我的判断，不是老师的说法。
:::
