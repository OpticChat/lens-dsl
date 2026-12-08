# `.lens` 语言规范 — Core Profile（v1.0-draft）

> **状态**：v1.0 草案 · **许可**：[CC BY 4.0](../LICENSE-SPEC)
> **English**: [SPEC.md](./SPEC.md) · **正式文法**：[`grammar/lens.ebnf`](../grammar/lens.ebnf)

---

## 1. 范围与设计原则

**`.lens`** 是一套面向**序列光学系统**的开放纯文本声明式语言。

核心设计原则：

1. **文本即唯一真源**：一份 UTF-8 `.lens` 文本即完整的设计状态。派生对象（追迹模型、solve 求解结果、出图）永不回写污染文本。
2. **一行一条语句**：每个有效行都是一条独立语句，天然支持 Git diff、代码评审与单 token 最小化编辑。
3. **沿用标准序列光学口径**：
   - 面号从物面 `OBJ`（`0`）连续编号至像面 `IMA`（`N - 1`）。
   - `glass=` 表示**面后**介质。
   - `T=` 表示当前面顶点到下一面顶点的轴向厚度。
   - 非球面系数按径向幂次命名（`a2` = $r^2$、`a4` = $r^4$ …）。
   - 默认内部单位：长度 `mm`、波长 `µm`、角度 `deg`、空间频率 `/mm`、温度 `°C`、气压 `atm`、质量 `g`。
4. **纯声明式安全**：`.lens` 不包含任意可执行脚本。`let`、`op EXPR`、`spec custom` 中的表达式按确定性白名单求值并受资源上限约束。
5. **解析从不抛异常**：兼容解析器应按行恢复错误，输出结构化诊断 `(severity, code, message, span, hint)`。

---

## 2. 词法与行语句结构

除 `let` 外（见 §2.4），所有语句共享统一的行语句结构：

```text
head  位置参数...  key=value...   # 注释
```

### 2.1 编码、换行与注释

- 文件须使用 UTF-8 编码（兼容 LF 与 CRLF）。
- `#` 到行尾为注释，以下两种情况**除外**：
  - 位于双引号字符串 `"..."` 内；
  - 位于裸词中间且紧跟数字（如 `from=LENS#3`），属于该词本身。
- 逗号 `,` 仅作分隔符，与空白等价。

### 2.2 取值种类

| 种类 | 示例 | 说明 |
| :--- | :--- | :--- |
| **数字（`Num`）** | `3.2`、`-1e-5`、`inf`、`550nm`、`0.55*`、`±0.02mm`、`+-0.05`、`1%` | 可选 `±`/`+-` 公差前缀、有符号浮点或 `inf`/`infinity`、可选物理单位后缀、可选 `*` 主标记。 |
| **标识（`Word`）** | `N-BK7`、`SCHOTT:F2`、`d*`、`R1` | 裸词，可含 `- . : / + @` 与尾随 `*`。 |
| **字符串（`Str`）** | `"Cooke Triplet"`、`"glass.agf"` | 双引号包裹，支持 `\"` 与 `\\` 转义。 |
| **调用（`Call`）** | `solve(marginal_height, 0)`、`pickup(1, scale=-1)` | 裸词**紧贴** `(`（中间无空白），括号内支持位置参数与 `key=value`。 |
| **元组（`Tup`）** | `(0, 14)`、`(1, 2, 3)` | `(` 前有空白或分隔符；内部仅允许位置值，不允许 `key=value`。 |
| **范围（`Range`）** | `1..6`、`R1..R6`、`-20C..60C` | 两个原子值由 `..` 连接，两侧无空白。 |
| **比较符（`Op`）** | `<=`、`>=`、`<`、`>`、`==` | 用于 `op` 与 `spec` 的界限表达。 |
| **关键字参数（`KwArg`）** | `R=22.01`、`glass=SCHOTT:N-SK16` | `identifier=value`；键名不区分大小写。 |

### 2.3 物理单位

带单位后缀的数值换算至对应维度的规范内部单位：

| 物理量 | 规范单位 | 支持后缀 |
| :--- | :--- | :--- |
| 长度 | `mm` | `mm`, `um`, `µm`, `nm`, `cm`, `m`, `in` |
| 角度 | `deg` | `deg`, `rad`, `arcmin`, `arcsec`, `mrad`, `urad`, `µrad` |
| 波长 | `um` | `um`, `µm`, `nm` |
| 百分比 | `%` | `%` |
| 质量 | `g` | `g`, `kg`, `mg` |
| 空间频率 | `/mm` | `/mm`, `lp/mm`, `cyc/mm`, `c/mm`, `/um` |
| 温度 | `C` | `C`, `degC` |
| 气压 | `atm` | `atm`, `kPa`, `Pa` |

> `spec` 语句中有量纲的指标**必须**显式写单位（如 `spec efl target=50mm`、`spec spot_rms max=15um`）。

### 2.4 `let` 表达式语句

```lens
let <名字> = <表达式>
```

`=` 之后（直到未加引号的 `#` 注释前）整体交由表达式文法解析：支持 MATLAB 风格四则与幂运算（`+ - * / ^`）、向量与区间（`0:0.25:1`）、逐元素运算、归约与数学函数（`max`、`min`、`mean`、`rms`、`sum`、`abs`、`sqrt` 等）、参数引用（`R3`、`T6`、`field@2`）、数据表查值（`interp`、`column`、`cell`、`nrows`）及操作数调用（`RSCE(ring=3, Hy=h)`）。

---

## 3. Core Profile 语句（27 条核心语句）

语句头不区分大小写。

### 3.1 系统设置

| 语句 | 别名 | 语法与说明 |
| :--- | :--- | :--- |
| `title` | `system` | `title "<名字>"` — 镜头名称。 |
| `units` | — | `units mm` — 镜头长度单位（`mm`）。 |
| `aperture` | — | `aperture <EPD\|FNO\|NA> <值> [telecentric]` 或 `aperture float` — 系统孔径定义。 |
| `field` | — | `field <angle\|object_height\|paraxial_image_height\|real_image_height> <y \| (x, y)>... [w=...] [vdx= vdy= vcx= vcy=] [norm=radial\|rect]` — 视场点与渐晕参数。 |
| `wave` | — | `wave <λ \| 谱线名>[*]... [w=...]` — 波长（默认 µm，或带单位如 `550nm`）或夫琅禾费谱线名（`i h g F' F e d D C' C r s t`）；`*` 标主波长。 |
| `catalogs` | — | `catalogs <厂商>...` — 玻璃库查找顺序，默认 `SCHOTT, OHARA, CDGM, HOYA, HIKARI, SUMITA`。 |
| `agf` | — | `agf "<路径>"` — 加载外部 `.agf` 玻璃库文件或目录。 |
| `ray_aim` | — | `ray_aim <off\|real\|robust\|real_stop>` — 光线瞄准模式。 |
| `semi_margin` | — | `semi_margin [<百分比>%] [<长度>]` — 自动半口径余量。 |
| `apodization` | — | `apodization <uniform \| gaussian <G> \| cosine_cubed>` — 光瞳切趾分布。 |
| `afocal` | — | `afocal image [unit=<urad\|mrad\|rad\|arcsec\|arcmin\|deg>]` — 无焦像方评价模式。 |
| `environment` | `env` | `environment [temp=<低>C..<高>C] [ref=<温度>C] [housing=<镜筒材料>] [pres=<气压>]` — 工作温压与镜筒材料环境。 |
| `sensor` | — | `sensor pixel=<像元> res=<宽>x<高> [from=<出处>]` — 传感器规格。 |
| `focus` | — | `focus <物距1>, <物距2>, ... [mode=whole]` — 单组态多物距调焦工况。 |
| `param` | — | `param <名> = <值>` — 具名参数（数值或玻璃），可在 `surf` 与表达式中按名复用。 |

### 3.2 光学面（`surf`）

```lens
surf <OBJ | 编号 | STO | IMA> [stop] [type=<面型>] [R=<值> | C=<值>] [T=<值>] [glass=<材料>] [k=<值>] [a4=<值> ...] [semi=<值>] [aperture=<口径>] [coat=<镀膜>] [comment="..."]
```

- 面号从 `0`（`OBJ`）连续编号至 `N - 1`（`IMA`）；有且仅有一个光阑面（`stop` 或 `STO`）。
- **玻璃精确解析**：以 `(厂商, 牌号)` 精确匹配，推荐写作 `厂商:牌号`（如 `SCHOTT:N-BK7`）；反射面写 `MIRROR`；模型玻璃写 `model(nd, vd[, dPgF])`；梯度折射率写 `grin(...)`。

#### 支持的 20 种核心面型（`type=`）

| `type=` | 说明 |
| :--- | :--- |
| `standard` | 标准球面 / 二次曲面（`R`、`k`），省略 `type=` 时的默认值 |
| `evenasph` | 偶次非球面：二次曲面 + $\sum a_{2n} r^{2n}$（`a2`、`a4`、`a6` …） |
| `oddasph` | 奇次非球面：二次曲面 + $\sum a_n r^n$（`a1`、`a2`、`a3` …） |
| `toroidal` | 托里克面 / 柱面（`R`、`k`、`rx`、`a2`、`a4` …） |
| `biconic` | 双锥面：X/Y 独立半径与圆锥系数（`R`、`k`、`rx`、`kx`） |
| `tilted` | 倾斜平面（`tanx`、`tany`），不影响后续面坐标系 |
| `paraxial` | 理想薄透镜（`f=`） |
| `grating` | 衍射光栅（`lines=`、`m=`） |
| `binary2` | 二元面 2 衍射相位面（`m=`、`norm=`、`p2`、`p4` …） |
| `zernike` | Zernike Standard（Noll）矢高面（`norm=`、`z1` … `z231`） |
| `zernike_fringe` | Zernike Fringe 矢高面（`norm=`、`z1` … `z37`） |
| `zernike_phase` | Zernike Standard（Noll）相位面（`m=`、`norm=`、`z1` … `z231`） |
| `zernike_fringe_phase` | Zernike Fringe 相位面（`m=`、`norm=`、`z1` … `z37`） |
| `qbfs` | Forbes Q-bfs 非球面（`norm=`、`q0` … `q99`） |
| `qcon` | Forbes Q-con 非球面（`norm=`、`q0` … `q99`） |
| `xypoly` | 扩展 XY 多项式自由曲面（`norm=`、`xy1` … `xy230`） |
| `gridsag` | 规则网格矢高面（`grid="..."`、`interp=bicubic\|linear`） |
| `cheby` | Chebyshev 多项式自由曲面（`normx=`、`normy=`、`ch1` … `ch224`） |
| `metalens` | 超透镜解析/查表相位面 |
| `coordbreak` | 坐标断点（`dx`、`dy`、`tx`、`ty`、`tz`、`order=0\|1`） |

#### 求解（`solve`）与跟随（`pickup`）

- **`solve(kind, args...)`**：
  - 挂在 `T=`：`marginal_height`、`chief_height`、`focus`、`edge_thickness`、`position`。
  - 挂在 `R=`：`marginal_angle`、`chief_angle`、`fnum`、`aplanatic`、`concentric_surface`、`concentric_radius`。
- **`pickup(面号[, scale=s][, offset=o])`**：令当前面参数或玻璃按比例/偏移跟随源面（在 `mc` 中写作 `pickup(引用[, config=k][, scale=s][, offset=o])` 跨组态跟随）。
- **表面口径（`aperture=`）**：`circular(...)`、`obscuration(...)`、`rectangular(...)`、`float`、`spider(...)`。

### 3.3 优化变量、评价函数与数据表

| 语句 | 语法与说明 |
| :--- | :--- |
| `var` | `var <引用> [in <下界>..<上界>] [...]` — 优化变量（`R1..R6`、`T6`、`k2`、`a4@5`、`aperture`、`field@2`）。 |
| `default` | `default <spot\|wave\|angular> [centroid\|chief] [rings=3] [arms=6] [glass_min=...] [air_min=...]` — 默认评价函数。 |
| `op` | `op <操作数> [面号\|范围] [参数=值 ...] [target=v \| <= v \| >= v] [weight=w] [config=k] [name=...]` — 评价函数行（共 115 个公开核心操作数，见 [`schemas/core-vocabulary.json`](../schemas/core-vocabulary.json)）。 |
| `let` | `let <名字> = <表达式>` — 中间表达式量，供 `op EXPR` 与 `spec custom` 引用。 |
| `table` | `table <名字> "<相对路径>.csv" [extrap=error\|clamp\|linear]` — 外部 CSV 一维插值数据表。 |

### 3.4 多重结构（变焦 / 热态 / 多模式）

| 语句 | 语法与说明 |
| :--- | :--- |
| `config` | `config <组态数> [monitor=k \| monitor=(k1, k2, ...)]` — 声明组态总数（从 1 编号）。 |
| `mc` | `mc <参数引用> <值1>, <值2>, ...` — 各组态的参数表（支持面参数、系统设置、`temp`/`pres` 与 `pickup(...)`）。 |

### 3.5 公差与鬼像路径

| 语句 | 语法与说明 |
| :--- | :--- |
| `tol` | `tol <种类> <面号\|a..b> <±公差 \| 下限..上限> [basis=standard\|fringe]` — 公差行（`radius`、`thick`、`sdecenter`、`stilt`、`decenter`、`tilt`、`index`、`abbe`、`conic`、`aN`、`irregularity`、`zernike`、`ripple` 等）及 `tol criterion ...`。 |
| `comp` | `comp <引用> [...]` — 公差补偿器（引用语法同 `var`）。 |
| `ghost` | `ghost <名字> [path <面号r|t...> ...] [rays=N] [detector=IMA\|<面号>]` — 具名多反射鬼像路径。 |

### 3.6 验收规格（`spec`）

```lens
spec <种类> [限定参数...] [target= | min= | max= | tol=] [config=k|all] [use=spec|mf|both|record] [status=confirmed|pending|inferred] [from=<出处>]
```

- `spec` 与 `op` 严格分离：`op` 驱动优化，`spec` 定义工程验收门槛。
- **渐进推断语义**：
  - 省略 `status=` 默认为 `status=confirmed`（进入硬验收门槛）。
  - `status=inferred` / `status=pending` 标识 AI 推断或待确认的软要求，在人工显式确认前**不进入硬门槛**。
  - `from=` 记录需求出处（如 `from=LENS#3`）。

---

## 4. 谱线表

`wave` 语句可直接使用的夫琅禾费谱线名：

| 谱线 | 波长 (µm) | 谱线 | 波长 (µm) |
| :--- | :--- | :--- | :--- |
| `i` | `0.365015` | `D` | `0.5892938` |
| `h` | `0.404656` | `C'` | `0.643847` |
| `g` | `0.435835` | `C` | `0.6562725` |
| `F'` | `0.479991` | `r` | `0.706519` |
| `F` | `0.4861327` | `s` | `0.85211` |
| `e` | `0.546074` | `t` | `1.01398` |
| `d` | `0.5875618` | | |

---

## 5. 厂商扩展与向后兼容原则

1. **未知扩展语句透传**：不在 27 条 Core 语句中的行（例如外壳机构、2D 加工图、报告模板、研究编排等特定应用扩展）属于 **Vendor Extensions（厂商扩展）**。
   - 兼容 Core 的解析器不得因遇到未知语句头而崩溃。
   - 兼容 Core 的格式化器与编辑器应在编辑或往返处理时原样保留扩展语句行及其注释。
2. **第三方命名空间建议**：第三方工具如需自定义扩展语句，建议使用厂商前缀（如 `x_vendor_...`），避免与未来 Core 版本关键字冲突。
3. **向后兼容保证**：已有 Core 语法与默认值在 `1.x` 演进中永不静默改变含义；新行为仅通过新关键字或显式参数引入。
