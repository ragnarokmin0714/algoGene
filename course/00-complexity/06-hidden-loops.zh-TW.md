---
title: 常見陷阱
slug: hidden-loops
order: 6
summary: 只寫了一層迴圈，為什麼還是 O(n²)？
problems: [first-unique]
---

學會數迴圈之後，最容易算錯的是**看不見的迴圈**。

```python
for label in labels:
    if labels.count(label) == 1:
        return label
```

只有一個 `for`，看起來是 O(n)，其實是 O(n²)。`count` 要把整個 `labels` 走一遍才知道答案，它自己就是一個迴圈。

**一行程式不等於一個步驟。**

## 哪些動作裡面有迴圈

| 做什麼 | 要幾步 | Python | JavaScript |
|---|---|---|---|
| 在串列裡找 | O(n) | `x in nums` | `nums.includes(x)` |
| 找位置 | O(n) | `nums.index(x)` | `nums.indexOf(x)` |
| 數幾個 | O(n) | `nums.count(x)` | `nums.filter(…).length` |
| 最大、最小、加總 | O(n) | `max(nums)`、`sum(nums)` | `Math.max(...nums)`、`reduce` |
| 切一段出來 | O(切的長度) | `nums[a:b]` | `nums.slice(a, b)` |
| 整份抄一次 | O(n) | `list(nums)`、`nums + [x]` | `[...nums]`、`nums.concat(x)` |
| 從最前面放進去 | O(n) | `nums.insert(0, x)` | `nums.unshift(x)` |
| 從最前面拿出來 | O(n) | `nums.pop(0)` | `nums.shift()` |
| 排序 | O(n log n) | `sorted(nums)` | `nums.sort(…)` |

這些動作可以放心放進迴圈：

| 做什麼 | 要幾步 | Python | JavaScript |
|---|---|---|---|
| 用位置拿 | O(1) | `nums[i]` | `nums[i]` |
| 從最後面放、拿 | 平均 O(1) | `append`、`pop()` | `push`、`pop()` |
| 長度 | O(1) | `len(nums)` | `nums.length` |
| 查集合、查表 | 平均 O(1) | `x in seen`（`seen` 是 `set` 或 `dict`） | `seen.has(x)` |

第一張表裡的寫法不是不能用。只呼叫一次，O(n) 完全沒問題。**放進迴圈裡才會變成 O(n²)。**

## 陷阱一：在串列裡找

```python
seen = []
for label in labels:
    if label in seen:      # O(n)
        return label
    seen.append(label)
```

把 `[]` 換成 `set()`、`append` 換成 `add`，其他都不用動，就從 O(n²) 變成 O(n)。

同樣寫成 `x in …`，右邊是串列就從頭找，是集合就一步找到。看到 `in` 的時候，記得確認右邊是什麼。

## 陷阱二：集合放錯地方

```python
for label in labels:
    if label in set(known):   # 每一圈都重新做一個集合
        print(label)
```

用了集合還是很慢。做集合要把 `known` 整個走一遍，這裡每一圈都重做一次。

```python
known_set = set(known)        # 只做一次
for label in labels:
    if label in known_set:
        print(label)
```

我們實際量過，`known` 有 10 萬個、只查 100 次：放在迴圈裡大約 120 毫秒，移到外面大約 1 毫秒。

**不會變的東西，搬到迴圈外面。**

## 陷阱三：切片會抄一份

```python
def total(nums):
    if len(nums) == 0:
        return 0
    return nums[0] + total(nums[1:])
```

`nums[1:]` 看起來只是「去掉第一個」，實際上是把剩下的全部抄到新的串列。抄 n − 1 個、n − 2 個、n − 3 個……加起來是 O(n²)。

改成傳位置，不要傳切片：

```python
def total(nums, i=0):
    if i == len(nums):
        return 0
    return nums[i] + total(nums, i + 1)
```

## 陷阱四：從最前面放、從最前面拿

串列像一排坐滿的座位。第一個人離開，後面的每一個都要往前移一格。

```python
while waiting:
    sample = waiting.pop(0)   # 後面全部往前移
```

瀏覽器裡的 Python，10 萬個樣本用 `pop(0)` 拿完大約要 400 毫秒，用 `pop()` 從後面拿只要 3 毫秒。數量變成 10 倍，前者會變成大約 100 倍。

要從前面拿的時候，Python 用 `collections.deque` 的 `popleft()`。JavaScript 沒有內建的，常見做法是用一個變數記住「現在輪到第幾個」，不要真的拿走。

## 陷阱五：把字串一直接下去

字串不能修改。每次相加，照道理都要做一個新的，把舊的整個抄過去：

```python
text = ''
for base in bases:
    text = base + text      # 接在前面：每次都整個抄
```

接在**後面**（`text += base`）的時候，Python 和 JavaScript 常常會偷偷最佳化，所以不一定慢。但這是實作的細節，不要依賴它。比較穩當的寫法是先收集，最後一次接起來：

```python
parts = []
for base in bases:
    parts.append(base)
text = ''.join(parts)
```

JavaScript 是 `parts.join('')`。

## 陷阱六：每一圈都產生新的陣列

這種寫法在 JavaScript 很常見：

```js
const doubled = nums.reduce((result, num) => [...result, num * 2], [])
```

`[...result, x]` 每一圈都把目前的結果整個抄一遍。2 萬個數字大約要 500 毫秒，用 `push` 不到 1 毫秒。這裡直接用 `map` 就好：

```js
const doubled = nums.map((num) => num * 2)
```

物件的 `{ ...result, [key]: value }` 也是一樣的道理。

## 檢查清單

程式太慢，又看不出哪裡有第二層迴圈時，照順序看：

1. 迴圈裡有沒有 `in`、`includes`、`index`、`count`？右邊是不是串列？
2. 迴圈裡有沒有切片、展開、`concat`？
3. 迴圈裡有沒有 `max`、`min`、`sum`、`sorted`？
4. 有沒有從最前面放或拿？
5. 有沒有每一圈都重做、結果卻一樣的東西？

## 小練習：找出藏起來的迴圈

**第 1 題**

```python
result = []
for num in nums:
    if num not in result:
        result.append(num)
```

<details>
<summary>看答案</summary>

**O(n²)。** `not in` 也是從頭找。`result` 最長可以和 `nums` 一樣長。

另外用一個 `set` 記住放過哪些，`result` 還是照樣收集，就是 O(n)，順序也不會亂掉。

</details>

**第 2 題**

```python
for i in range(len(nums)):
    if nums[i] == max(nums):
        print(i)
```

<details>
<summary>看答案</summary>

**O(n²)。** `max(nums)` 每一圈都重算，結果卻永遠一樣。先算好放進變數，就是 O(n)。

</details>

**第 3 題**

```js
const queue = [start]
while (queue.length > 0) {
  const current = queue.shift()
  if (current < n) queue.push(current + 1)
}
```

<details>
<summary>看答案</summary>

**O(n)。** 這題是反過來的陷阱。`shift` 的步驟看的是佇列**當時**有多長，而這裡最多只有一個，所以每次都是一步。

如果佇列裡會累積很多個，就會變慢了。算步驟時要看實際的長度，不是看到 `shift` 就說 O(n)。

</details>

**第 4 題**

```python
words = text.split(' ')
for word in words:
    print(word.upper())
```

n 是 `text` 有幾個字元。

<details>
<summary>看答案</summary>

**O(n)。** `split` 走一遍是 n 步。`upper` 雖然也是迴圈，但是每次只走那個單字的長度，全部單字加起來最多就是 n。

判斷的方法是看**總共**走了多少，不是看到迴圈裡有迴圈就相乘。

</details>

## 複雜度入門到這裡結束

現在你可以看懂一支程式會不會隨資料變慢、慢在哪裡、要拿什麼去換。接下來的題目都會用到這些：每一題都附了一支正確但太慢的程式，先說出它的複雜度，再動手改。
