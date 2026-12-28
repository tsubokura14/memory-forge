`@logger` を付けると、`add` は `logger` が返した `wrapper` に**置き換わる**。そのため、`add.__name__` は元の名前ではなく `"wrapper"` になる。デコレータは「関数を受け取って、別の関数を返す関数」で、`@logger` は次の書き方と同じ意味になる。

```python
def add(a, b):
    return a + b

add = logger(add)      # add は wrapper を指すようになる
print(add.__name__)    # wrapper
```

ほかの選択肢が違う理由：

- **A `add`**：元の名前が残るのは、`functools.wraps` を使ったときだけ。
- **C `logger`**：`logger` は飾る側の関数で、返しているのは中で作った `wrapper` のほう。
- **D `None`**：`logger` は最後に `return wrapper` をしている。書き忘れたときは `add` が `None` になり、`add.__name__` は `AttributeError` になる。

元の名前や説明を残したいときは、`functools.wraps` を使う。

| 見るもの | `wraps` なし | `wraps` あり |
| --- | --- | --- |
| `add.__name__` | `"wrapper"` | `"add"` |
| `add.__doc__` | ラッパーの説明 | 元の関数の説明 |
| `add.__wrapped__` | ない（`AttributeError`） | 元の関数 |
| 呼んだときの動き | 同じ | 同じ |

> [!tip] 覚え方
> `@` は「下の関数を、上の関数に渡して入れ替える」と読む。
>
> - 名前が変わるのは、中身ごと入れ替わったから
> - 内側のラッパーに `@wraps(func)` を付けると、名札だけ元に戻る

> [!warning] 間違えやすいところ
> `print("call add")` の表示は、`add` を**呼んだとき**に出る。この問題では呼んでいないので、名前だけが表示される。
