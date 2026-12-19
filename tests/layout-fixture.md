---
cssclasses:
  - refined-layout-test
---

# H1 后紧邻正文
这一段与 H1 之间没有空行，用于测试“标题后首元素”的正文补偿。

## H2 后有空行

这一段与 H2 之间有一个空行，用于测试空行高度。

### H3 后紧邻列表
- 无序列表第一项
- 无序列表第二项

#### H4 后紧邻引用
> 引用块第一段。
>
> ##### 引用块内 H5
> 引用块标题后的正文。
>
> 1. 引用块列表第一项
> 2. 引用块列表第二项
>
> | 引用表格 A | 引用表格 B |
> | --- | --- |
> | 1 | 2 |
>
> #### Quote 内 H4 后图片
> ![[refined-layout-test-image.png]]

##### H5 后紧邻代码块
```text
第一行代码

空行后的代码
```

###### H6 后紧邻 Callout
> [!note] Callout 标题
> # Callout 内 H1
> Callout 标题后紧邻正文。
>
> ## Callout 内 H2 后列表
> - 列表第一项
> - 列表第二项
>
> ### Callout 内 H3 后表格
> | Callout 表格 A | Callout 表格 B |
> | --- | --- |
> | 1 | 2 |
>
> #### Callout 内 H4 后图片
> ![[refined-layout-test-image.png]]

> [!info] 只有标题的 Callout

> [!warning]- 默认折叠的 Callout
> 折叠时标题下内边距应当归零。

## 标题后紧邻表格
| 正文表格 A | 正文表格 B |
| --- | --- |
| 1 | 2 |
| 3 | 4 |

## 标题后紧邻图片
![[refined-layout-test-image.png]]

## 标题后紧邻视频
![](https://www.youtube.com/watch?v=dQw4w9WgXcQ)

> [!note] Callout 内嵌入式视频
> Callout 内部视频使用「Callout → Callout 内部视频」的独立参数。
>
> ![](https://www.youtube.com/watch?v=dQw4w9WgXcQ)

### 网页 iframe 嵌入与本地视频示例

<iframe src="//player.bilibili.com/player.html?bvid=BV1xx411c7mD&page=1" scrolling="no" border="0" frameborder="no" framespacing="0" allowfullscreen="true"></iframe>

![[refined-layout-test-video.mp4]]

## 列表条目间距与整体间距

下面三组用于区分「列表条目上/下间距」和「列表整体上/下间距」：只调条目参数时，条目之间张开而列表与前后段落的距离不变；只调整体参数时，列表整体上下拉开而条目之间不变。两组嵌套子列表都不应当吃到整体间距。

列表前的正文段落，用来观察列表整体上间距。

- 正文列表第一项
- 正文列表第二项
    - 嵌套子列表第一项
    - 嵌套子列表第二项
- 正文列表第三项

列表后的正文段落，用来观察列表整体下间距。

> 引用块中列表前的正文段落。
>
> - 引用块列表第一项
> - 引用块列表第二项
>     - 引用块嵌套子列表
> - 引用块列表第三项
>
> 引用块中列表后的正文段落。

> [!note] Callout 中的列表
> Callout 中列表前的正文段落。
>
> - Callout 列表第一项
> - Callout 列表第二项
>     - Callout 嵌套子列表
> - Callout 列表第三项
>
> Callout 中列表后的正文段落。

> [!tip] 以列表结尾的 Callout
> 这个 Callout 以列表收尾，用于测试「末尾列表整体下间距」是否覆盖了「列表整体下间距」。
>
> - 末尾列表第一项
> - 末尾列表第二项

## 长文档光标定位

请复制下面这组“标题 + 紧邻正文”至少 30 次，在 Live Preview 中依次点击每段第一行，确认光标没有随文档长度逐渐向下偏移。

### 光标测试标题
光标测试正文。点击这一行开头、中间和结尾，确认点击位置与光标位置一致。
