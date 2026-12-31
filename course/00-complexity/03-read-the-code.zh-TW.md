---
title: 從程式碼看出複雜度
slug: read-the-code
order: 3
summary: 看到迴圈和遞迴，算出它會跑幾次。
problems: [best-gain]
---

知道名字之後，下一步是**看到一段程式，就說得出它是哪一種**。方法只有三步：

1. 先說清楚 n 是什麼
2. 每一行會執行幾次
3. 留下執行最多次的那一行

下面照著常見的樣子一個一個看。

## 一個接一個：相加

```python
for num in nums:       # n 次
    print(num)

for num in nums:       # n 次
    print(num * 2)
```

前一個跑完才輪到下一個，總共 n + n = 2n 次。拿掉固定的倍數，是 **O(n)**。

所以兩個迴圈不一定是 O(n²)，要看它們是**排成一列**還是**一個包一個**。

## 一個包一個：相乘

```python
for a in nums:         # n 次
    for b in nums:     # 每次都再跑 n 次
        print(a, b)
```

外層每跑一次，內層就完整跑一輪。n × n，是 **O(n²)**。

## 內層越跑越短

```python
for i in range(len(nums)):
    for j in range(i + 1, len(nums)):
        print(nums[i], nums[j])
```

內層第一輪跑 n − 1 次，第二輪 n − 2 次，最後一輪 0 次。看起來省了很多，實際上只省了一半：平均每輪大約 n ÷ 2 次，總共大約 n² ÷ 2 次。

一半是固定的倍數，拿掉之後還是 **O(n²)**。

## 內層和 n 無關

```python
for num in nums:       # n 次
    for base in 'ACGT':  # 永遠 4 次
        print(num, base)
```

總共 4n 次，是 **O(n)**。兩層迴圈不等於 O(n²)，要問的是：**資料變多時，這一層會不會跟著變長？**

## 有兩份資料

```python
for a in first:        # n 次
    for b in second:   # m 次
        print(a, b)
```

兩份的長度可能差很多，要用兩個字母，寫成 **O(n × m)**。都寫成 n 的話，就看不出「一份很長、一份很短」時其實不慢。

一前一後的話是 O(n + m)。

## 每次砍掉一半

```python
while n > 1:
    n = n // 2
```

一次減 1 要走 n 步，一次砍一半只要 **O(log n)** 步。看到變數一直乘 2 或除以 2，通常就是 log n。

外面再包一層 n 次的迴圈，就是 O(n log n)。

## 提早離開

```python
for num in nums:
    if num == target:
        return True
return False
```

運氣好第一個就找到，運氣不好要看完。照上一章的約定，算最壞情況，是 **O(n)**。

`break` 和 `return` 可以讓程式平常跑得比較快，但是不會改變最壞情況。

## 遞迴：畫出呼叫了幾次

遞迴沒有迴圈可以數，改成數兩件事：**總共呼叫幾次**、**每一次自己做多少事**。

### 每次只呼叫自己一次

```python
def countdown(n):
    if n == 0:
        return
    print(n)
    countdown(n - 1)
```

n、n − 1、n − 2……一路到 0，呼叫 n + 1 次，每次只印一行。**O(n)**。

### 切成兩半，兩半都要處理

```python
def sort(nums):
    if len(nums) <= 1:
        return nums
    middle = len(nums) // 2
    left = sort(nums[:middle])
    right = sort(nums[middle:])
    return merge(left, right)  # 把兩份排好的合成一份，每個數字走一次
```

一層一層看。最上層合併 n 個；下一層有兩份，各合併 n ÷ 2 個，加起來還是 n 個；再下一層四份，加起來也是 n 個。

**每一層都是 n 步，總共 log n 層**，所以是 **O(n log n)**。這就是合併排序。

### 每次呼叫自己兩次，但只少一點點

```python
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

和上面一樣是呼叫兩次，差別在於它沒有砍半，只少了 1 和 2。呼叫的次數幾乎每一層都加倍：

| n | 呼叫次數 |
|---:|---:|
| 10 | 177 |
| 20 | 21,891 |
| 30 | 2,692,537 |
| 40 | 331,160,281 |

n 多 10，次數就變成一百多倍。這種成長寫成 **O(2ⁿ)**，叫做指數成長，比 O(n²) 可怕得多。n 是 100 的時候，永遠等不到它跑完。

（精確地說，底數大約是 1.6，寫成 O(2ⁿ) 是取一個好記的上限。）

它慢的原因是同樣的東西一直重算：`fib(40)` 會算 `fib(38)` 兩次、`fib(37)` 三次，越往下重複越多次。第 5 章會把它變成 O(n)。

## 小練習：看程式，說複雜度

**第 1 題**

```python
for a in nums:
    print(a)
for a in nums:
    for b in nums:
        print(a, b)
```

<details>
<summary>看答案</summary>

**O(n²)。** 前面 n 次，後面 n² 次，一前一後相加是 n² + n，留下長得最快的 n²。

</details>

**第 2 題**

```python
i = 1
while i < len(nums):
    print(nums[i])
    i = i * 2
```

<details>
<summary>看答案</summary>

**O(log n)。** i 是 1、2、4、8……每次加倍，很快就超過 n。

</details>

**第 3 題**

```python
for num in nums:
    left, right = 0, len(nums) - 1
    while left < right:
        left += 1
        right -= 1
```

<details>
<summary>看答案</summary>

**O(n²)。** 內層的 `left` 和 `right` 每圈各走一步，走到相遇要 n ÷ 2 圈。它不是砍半：距離每次只少 2，不是少一半。外層再乘上 n。

</details>

**第 4 題**

```python
def total(nums, i=0):
    if i == len(nums):
        return 0
    return nums[i] + total(nums, i + 1)
```

<details>
<summary>看答案</summary>

**O(n)。** 每次往後走一格，呼叫 n + 1 次，每次做一次加法。

如果改成 `total(nums[1:])` 就不一樣了：切片每次都要抄一份剩下的數字，會變成 O(n²)。第 6 章會再談這種陷阱。

</details>

**第 5 題**

```python
def count(n):
    if n <= 1:
        return 1
    return count(n // 2) + count(n // 2)
```

<details>
<summary>看答案</summary>

**O(n)。** 每一層呼叫次數變 2 倍，總共 log n 層：1 + 2 + 4 + … + n，加起來大約 2n。

和合併排序比較：那邊每一層都要做 n 步，這裡每次呼叫只做一次加法，所以少了 log n。

</details>
