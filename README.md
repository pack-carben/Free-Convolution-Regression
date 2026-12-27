# 自由卷积回归 · Free Convolution Regression

**[交互式模型](https://pack-carben.github.io/Free-Convolution-Regression/)　·　[理论正文](GUIDE.md)　·　[扩展专题](https://pack-carben.github.io/Free-Convolution-Regression/#branches)**

给定多组输入和输出的谱分布，我们希望学到一条共享的系数分布，并预测新输入产生的整张输出谱。基础模型为

$$G_i=A\boxplus(H_i\boxtimes\beta).$$

输入 $H_i$ 和输出 $G_i$ 随实验改变。背景 $A$ 和系数 $\beta$ 由各组共享。自由乘卷积描述输入经过系数作用后的谱，自由加卷积再引入背景。

## 先看一个反例

输入为单位强度时，输出的双峰来自系数还是来自背景？[调整输入强度](https://pack-carben.github.io/Free-Convolution-Regression/)，比较两套训练数据完全相同的回归模型。再按以下五章读下去。

| 章节 | 核心问题 |
| --- | --- |
| [一　模型](GUIDE.md#ch1) | 怎样从矩阵作用得到分布之间的方程？ |
| [二　识别](GUIDE.md#ch2) | 为什么只看一个输入不够？何时两个强度可以唯一确定系数？ |
| [三　估计](GUIDE.md#ch3) | 如何从样本谱估计总体谱，再利用共同背景拟合系数？ |
| [四　误差](GUIDE.md#ch4) | 唯一性为什么不能保证有限样本精度？ |
| [五　预测](GUIDE.md#ch5) | 为什么预测输出可能比恢复整条系数更容易？ |

## 从样本到预测

[第 3.7 节](https://pack-carben.github.io/Free-Convolution-Regression/#chapter/3/7) 给出可复算的模拟数据。在仓库根目录运行 `node example.cjs`。程序仅使用 Node.js，按两档独立谱读数估计整条系数分布，输出候选节点、拟合残差与真实 Wasserstein 距离。

[第 4.4 节](https://pack-carben.github.io/Free-Convolution-Regression/#chapter/4/4) 从观测误差推到系数误差。[第 5.4 节](https://pack-carben.github.io/Free-Convolution-Regression/#chapter/5/4) 给出新输入下的预测集合。第 4 章的对数风险结论限定于指定的独立读数实验，单个随机矩阵的相关特征值需要单独的误差控制。

## 变更假设后的四个专题

- [同一输入重复测量](GUIDE.md#ch6)　增加条件观测后，何时三读可以消除二读歧义？
- [只记录谱带合并](GUIDE.md#ch7)　一个临界点能识别的是绝对系数还是相对尺度？
- [网络与反馈](GUIDE.md#ch8)　多层作用怎样合成，何时失去自由性？
- [自由假设的检验](GUIDE.md#ch9)　读谱行为本身会不会改变预测关系？

[延伸阅读 · 观测距离与自由响应](FRAMEWORK.md) 讨论不同分支可能共享的数学框架。[原始编号索引](INDEX.md) 用于追溯 181 条研究摘要与相互引用。

## 资料说明

本文集由 AI 辅助推导与编辑，仍需独立复核，未经同行评议，未确认首创性。不同章节的观测条件和风险目标不完全相同。公开版收录理论讲解、主线证明、模拟程序及研究摘要，不包含全部证明与原始实验。引用请注明章节、研究编号与 Git 版本。

站点可直接打开 index.html。修改 assets/book.js 或 assets/catalog.js 后运行 `node build.cjs`，可检查每条记录的章节归属并重建 Markdown 文档。阅读器使用 [Marked 15.0.12](assets/marked.LICENSE.md) 和 [KaTeX 0.16.22](assets/katex.LICENSE.txt)，公式由浏览器原生 MathML 排版。
