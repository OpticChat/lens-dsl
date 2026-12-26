# `.lens` DSL — 开放纯文本光学设计语言

[![License: Apache-2.0](https://img.shields.io/badge/代码与文法-Apache--2.0-blue.svg)](./LICENSE)
[![Spec: CC BY 4.0](https://img.shields.io/badge/规范文档-CC%20BY%204.0-lightgrey.svg)](./LICENSE-SPEC)
[![Core Spec](https://img.shields.io/badge/Core%20Spec-v1.0--draft-brightgreen.svg)](./spec/SPEC.zh-CN.md)

<p>
  <a href="./README.md"><strong>English</strong></a> ·
  <strong>简体中文</strong> ·
  <a href="./spec/SPEC.zh-CN.md"><strong>语言规范</strong></a> ·
  <a href="./grammar/lens.ebnf"><strong>EBNF 文法</strong></a> ·
  <a href="./examples/"><strong>标准样例</strong></a> ·
  <a href="https://optic.chat/"><strong>optic.chat / LensBench</strong></a>
</p>

---

**`.lens`** 是一套开放、人类可读、可 Git diff、且为 AI 时代原生设计的**序列光学镜头设计领域特定语言（DSL）**，由 **[optic.chat](https://optic.chat/)** 为 **[LensBench](https://optic.chat/product.html)** 发起并开源。

一份纯文本 `.lens` 文件即可完整表达一个现代光学设计：系统参数、面表（`OBJ = 0 … IMA`）、求解（solve）与跟随（pickup）、优化变量、评价函数与表达式、变焦多重结构、公差与补偿器、鬼像路径与验收规格——**不含可执行脚本**，也**没有隐藏的二进制状态**。

```lens
# Cooke 三片式：F/5、EFL ≈ 50 mm、半视场 20°
title "Cooke Triplet"
units mm
aperture EPD 10
field angle 0, 14, 20
wave F, d*, C

surf OBJ  T=inf
surf 1    R=22.01359    T=3.25896   glass=SCHOTT:N-SK16
surf 2    R=-435.76044  T=6.00755
surf 3    R=-22.21328   T=0.99997   glass=SCHOTT:F2
surf 4    stop  R=20.29192  T=4.75041   # 光阑在中间负透镜后表面
surf 5    R=79.6836     T=2.95208   glass=SCHOTT:N-SK16
surf 6    R=-18.39533   T=42.20778
surf IMA

var R1..R6 T6
default spot centroid rings=3 arms=6
op EFFL target=50 weight=10

spec efl target=50mm tol=1%
spec spot_rms max=15um
spec mtf freq=40/mm min=0.4
```

---

## 为什么选择 `.lens`？

- **文本即唯一真源**：一行一条语句，保留注释，天然适合 Git 版本控制、代码评审与最小化补丁。`solve` 在求值阶段动态求解，绝不污染原始处方文本。
- **沿用光学行业通行词汇与口径**：与 Zemax 等经典序列设计工具的光学约定一致（`OBJ=0 … IMA`、面后玻璃 `厂商:牌号`、显式物理单位 `mm` / `µm` / `°` / `/mm`、按幂次命名的非球面系数 `a4` = $r^4$），光学工程师与大模型几乎零学习成本。
- **专为「人 + AI」协同设计**：
  - **纯声明式安全设计**：表达式走白名单安全求值，文件不含任意代码，打开外部设计文件同样安全。
  - **渐进式规格声明（`spec`）**：在文件内明确区分已确认的硬门槛与 AI 推断的软目标（`status=inferred from=...`）。
  - **明确的参数寻址**：每个面参数与系统设置均有唯一引用名（`R3`、`T6`、`a4@5`、`field@2`），支持最小化精准编辑。
- **开放标准、无供应商锁死**：任何团队与工具都可基于开放的 Core Profile 实现解析器、校验器、格式化器或编辑器插件。

---

## 边界设计：Core Profile 与厂商扩展

`.lens` 规范清晰划分了**开放语言核心**与**应用专有扩展**：

```text
┌───────────────────────────────────────────────────────────────┐
│  .lens Core Profile（开放标准 —— 本仓库）                     │
│  • 27 条核心语句：系统、面表、变量、多组态、公差/补偿器、     │
│    评价函数/表达式、外部数据表、鬼像路径、验收规格            │
│  • 20 种光学面型 · 11 种 solve · 115 个公开操作数             │
│  • 正式 EBNF · Tree-sitter · VS Code/TextMate · 机器词汇表    │
├───────────────────────────────────────────────────────────────┤
│  Vendor Extensions（厂商扩展 —— Core 工具原样保留透传）       │
│  • 特定产品的工程工作流扩展（如外壳机构、2D 加工图、报告模板、│
│    研究编排等）                                               │
└───────────────────────────────────────────────────────────────┘
```

- **本仓库（`OpticChat/lens-dsl`）** 发布 **Core Profile** 规范、正式文法、编辑器高亮、机器可读词汇表与经过实测校验的标准样例。
- **兼容 Core Profile 的工具**应解析全部 Core 语句，并在格式化或编辑文件时原样保留不认识的扩展语句行。兼容与商标约定见 [TRADEMARKS.md](./TRADEMARKS.md)。

---

## 仓库目录

| 路径 | 说明 |
| :--- | :--- |
| [`spec/SPEC.zh-CN.md`](./spec/SPEC.zh-CN.md) · [`SPEC.md`](./spec/SPEC.md) | `.lens` 核心语言规范（v1.0-draft），提供简体中文与英文双版 |
| [`grammar/lens.ebnf`](./grammar/lens.ebnf) | 权威 EBNF 词法与行语句正式文法 |
| [`grammar/tree-sitter-lens/`](./grammar/tree-sitter-lens/) | Tree-sitter 文法、高亮查询（`highlights.scm`）与测试语料（支持 Neovim / Zed / Helix / Emacs） |
| [`editors/vscode/`](./editors/vscode/) | VS Code 语法高亮插件（`language-configuration.json` + TextMate `lens.tmLanguage.json`，同时可直接复用于 Shiki / VitePress / GitHub Linguist） |
| [`schemas/core-vocabulary.json`](./schemas/core-vocabulary.json) | 机器可读的 Core v1.0 词汇表（27 条核心语句、20 种面型、11 种 solve、单位换算表、谱线表、公差/规格类型与 115 个公开操作数） |
| [`examples/`](./examples/) | 9 份通过校验的经典光学设计样例（单透镜、Cooke、双高斯、广角、折转镜、非球面与表达式、变焦多组态、公差、鬼像路径） |

---

## 如何使用与运行 `.lens`

### 在 VS Code 中启用语法高亮

将 [`editors/vscode/`](./editors/vscode/) 复制或符号链接至 VS Code 扩展目录（`~/.vscode/extensions/opticchat.lens-dsl`），或在 VS Code 中打开该目录并按 `F5` 启动扩展调试窗口。

### 光学追迹、优化、公差与分析

若需对 `.lens` 文件执行光线追迹、优化、公差分析、出图或 `.zmx` / `.seq` 双向互操作（支持免登录的本地 MCP 与 CLI），请使用参考实现 **[LensBench](https://optic.chat/product.html)**：

- **桌面端下载（Windows x64）**：[LensBench 官网下载页](https://optic.chat/download.html)（签名安装包同步镜像于 [`OpticChat/lensbench-releases`](https://github.com/OpticChat/lensbench-releases)）
- **AI 代理接入（MIT 协议 MCP 启动器）**：[`OpticChat/lensbench-mcp`](https://github.com/OpticChat/lensbench-mcp)
- **官网与社区**：[optic.chat](https://optic.chat/) · [用户论坛](https://forum.optic.chat)

### 开源、免费与商业边界

- **开源层**：本仓库的 `.lens` 核心语言规范与正式文法（`OpticChat/lens-dsl`，Apache-2.0 / CC BY 4.0）以及轻量级 MCP 启动器（`OpticChat/lensbench-mcp`，MIT 协议，不含光学计算代码）。
- **免登录免费层**：LensBench 桌面端、CLI（`lb`）与 MCP（`lensbench-mcp`）基础序列光学计算全部**免登录本地运行并开放全部 CPU 核数**（免费版图框与 `.zmx`/`.seq` 导出保留「免费版 · 仅限学习与教学」水印）。
- **商业与云端层**：个人基础版 / 个人高级版 / 企业版解锁交付报告、公差蒙特卡洛、2D 工程图（`PDF` + `DXF`）与三维 STEP 结构、桌面端与内置 AI 场景模式、内置 AI 额度与云端镜头库一键拉取。详见[定价与档位](https://optic.chat/pricing.html)。
- **本地计算与隐私说明**：光学计算在本机进行，LensBench **永远不上传你的设计文件**（`.lens` 处方文本留在本地）。使用内置 AI、提议、诊断建议等联网功能时，程序会向 `optic.chat` 服务器或后台大模型服务商发送由设计计算出的诊断信息与分析结果；不排除黑客或后台大模型服务商据此逆向出部分或全部设计处方信息。详见[隐私政策](https://optic.chat/privacy.html)。

---

## 开源路线图

- **第一阶段（已上线）**：Core v1.0 开放规范、EBNF 正式文法、Tree-sitter、VS Code / TextMate 高亮、机器可读词汇表与标准样例集。
- **第二阶段（规划中）**：零数值依赖的独立参考解析/AST/格式化 SDK（Python & Rust）与 LSP 语言服务器。

---

## 许可协议

- **文法、词汇表、编辑器插件与代码**：[Apache License 2.0](./LICENSE)
- **规范文档（`spec/`）与样例说明**：[CC BY 4.0](./LICENSE-SPEC)
- **商标与兼容性政策**：见 [TRADEMARKS.md](./TRADEMARKS.md)

<p align="center">
  <sub>由 <a href="https://optic.chat/">optic.chat</a> 发起 · 联系：<a href="mailto:support@optic.chat">support@optic.chat</a></sub>
</p>
