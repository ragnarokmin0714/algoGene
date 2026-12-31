---
title: 空間複雜度
slug: space
order: 4
summary: 程式除了花時間，還會多佔多少記憶體。
problems: [missing-number]
---

前三章都在算時間。程式還會用到另一種資源：**記憶體**。算法和時間一樣，只是把「步驟」換成「要記住多少東西」。

## 只算額外用到的

輸入本來就在記憶體裡，不管哪種寫法都少不了，所以通常不算。我們要問的是：**除了輸入，還多用了多少？**

```python
def total(nums):
    result = 0
    for num in nums:
        result += num
    return result
```

不管 `nums` 有多長，都只多了 `result` 和 `num` 兩個變數。額外空間是 **O(1)**。

```python
def doubled(nums):
    result = []
    for num in nums:
        result.append(num * 2)
    return result
```

`result` 會變得和 `nums` 一樣長，是 **O(n)**。

這個 `result` 是要交出去的答案，不能不做。有些人不把答案算進額外空間，有些人會算。兩種都可以，**講的時候說清楚就好**。這個網站的解法分析遇到這種情況，都會註明有沒有算進去。

## 常見的東西佔多少

| 東西 | 額外空間 |
|---|---|
| 幾個數字、幾個索引 | O(1) |
| 新的串列、`dict`、`set`，裝 n 個 | O(n) |
| n × n 的表格 | O(n²) |
| 切片 `nums[a:b]` | O(切出來的長度) |
| `sorted(nums)`、`[...nums].sort()` | O(n)，另外做一份新的 |
| `nums.sort()` | 不做新的一份，但是排序途中可能暫時用到 O(n) |

迴圈跑幾次和空間沒有關係。同一個變數改一百萬次，還是一個變數。

## 遞迴也會佔空間

呼叫函式時，電腦要記住「等一下回到哪裡、剛才的變數是多少」。還沒結束的呼叫會一層一層疊起來。

```python
def total(nums, i=0):
    if i == len(nums):
        return 0
    return nums[i] + total(nums, i + 1)
```

這裡沒有建立任何串列，但是走到最後一個數字時，前面 n 層都還在等答案。所以額外空間是 **O(n)**。

**遞迴的空間看的是最深疊了幾層，不是總共呼叫幾次。** 上一章的 `fib(40)` 呼叫了 3 億多次，但是同一時間最多只疊 40 層，空間是 O(n)。

疊太多層會直接出錯。Python 預設大約 1,000 層就會停下來，丟出 `RecursionError`。n 可能很大的時候，用迴圈比較安全。

## 實際上是多大？

一百萬個整數，在 64 位元的 Python 裡：

- `list` 光是存位置就要大約 8 MB
- `set` 要大約 34 MB，大約是 `list` 的四倍，因為它要留很多空位才查得快

（數字本身還要另外算。）

現在的電腦有好幾 GB 的記憶體，一百萬筆放得下。所以大部分的題目裡，**空間不是最先要擔心的事**。這些情況才要特別注意：

- 資料多到記憶體放不下，例如好幾 GB 的紀錄檔
- 表格是 n × n：n 是 100,000 時就有 100 億格
- 程式跑在記憶體很小的地方，例如小型的感測器

## 同一題，三種組合

這一章的改寫題〈少了一支〉：編號 0 到 n 的樣本裡少了一支，要找出是哪一支。

| 做法 | 時間 | 額外空間 |
|---|---|---|
| 每個號碼都到整排裡找 | O(n²) | O(1) |
| 先放進集合再查 | O(n) | O(n) |
| 第三種：先不說 | O(n) | O(1) |

第一種省空間、花時間，第二種省時間、花空間。通常兩邊只能選一邊，這就是下一章的主題。

但是有時候題目藏著特別的條件，可以兩邊都省。寫的時候找找看。

## 小練習：額外空間是多少？

n 是 `nums` 的長度，要回傳的答案也算進去。

**第 1 題**

```python
highest = nums[0]
for num in nums:
    if num > highest:
        highest = num
```

<details>
<summary>看答案</summary>

**O(1)。** 時間是 O(n)，但是從頭到尾只有 `highest` 和 `num` 兩個變數。

</details>

**第 2 題**

```python
seen = set()
for num in nums:
    seen.add(num % 10)
```

<details>
<summary>看答案</summary>

**O(1)。** 看起來在往集合裡塞東西，但是 `num % 10` 只有 0 到 9 十種，集合最多 10 個，不會跟著 n 變大。

如果放的是 `num` 本身，最壞就是 O(n)。

</details>

**第 3 題**

```python
for i in range(len(nums)):
    part = nums[:i]
    print(len(part))
```

<details>
<summary>看答案</summary>

**O(n)。** 每一圈都抄一份新的，最長的一份接近 n。上一圈的 `part` 沒有人要用了，記憶體會被收回，所以不是全部加起來。

**時間**就不同了：每一份都要花時間抄，加起來是 O(n²)。

</details>

**第 4 題**

```python
def search(nums, target, left, right):
    if left > right:
        return -1
    middle = (left + right) // 2
    if nums[middle] == target:
        return middle
    if nums[middle] < target:
        return search(nums, target, middle + 1, right)
    return search(nums, target, left, middle - 1)
```

<details>
<summary>看答案</summary>

**O(log n)。** 每次砍掉一半，最深疊 log n 層。改成第 2 章那種迴圈寫法，額外空間就是 O(1)。

</details>
