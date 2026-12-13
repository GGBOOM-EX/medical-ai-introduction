# CODON · 面向生物计算的开源基础设施

> **医学人工智能导论 — 课程项目**
> 一个以「科学仪器 / 编辑刊物」为视觉语言的生物计算平台前端实现。
> 无框架、无构建、无运行时依赖，双击 `index.html` 即可运行。

<p align="center">
  <img src="docs/screenshots/hero.png" alt="CODON 首屏" width="880">
</p>

---

## 目录

- [项目简介](#项目简介)
- [在线预览](#在线预览)
- [界面预览](#界面预览)
- [核心功能](#核心功能)
- [快速开始](#快速开始)
- [使用说明](#使用说明)
- [目录结构](#目录结构)
- [技术实现](#技术实现)
- [无障碍与质量验证](#无障碍与质量验证)
- [浏览器兼容性](#浏览器兼容性)
- [已知限制](#已知限制)
- [参考文献](#参考文献)
- [许可协议](#许可协议)

---

## 项目简介

生物计算领域长期存在一个结构性矛盾：**工具越来越多，可复现的结论却越来越少**。序列分析、结构预测、分子对接、通路建模各自成链，数据模型互不兼容，实验参数散落在脚本、笔记与环境变量中，导致同一份输入很难得到同一份输出。

CODON 提出以「**统一数据模型 + 可复现执行 + 开放接口**」重构这条链路的思路：

| 设计主张 | 具体表达 |
| --- | --- |
| 统一基底 | DNA / RNA / 蛋白质 / 小分子共享同一套类型系统与计算图，模块之间可直接串联 |
| 可复现优先 | 每次实验被固化为一份带 seed、引擎版本、数据集与校验和的 `experiment.yaml` |
| 开放优先 | 兼容 FASTA / PDB / SMILES / SBML 等开放格式，可接入 Python、R/Bioconductor、Nextflow、Snakemake、WASM |
| 无供应商锁定 | 不替换既有工作流，只在其上叠加可验证的计算能力 |

本项目是该理念的**前端实现与交互原型**：完成信息架构、视觉系统、交互逻辑与无障碍适配，并在浏览器本地实现了一套可运行的模拟分析流程。

> **说明**：仓库中的「实验台」是**纯前端演示**，所有计算在浏览器内以简化算法完成（GC 含量、序列长度、置信度打分等），不连接任何后端服务，也不上传用户数据。项目当前阶段为界面与交互原型的工程化落地，不包含真实的生物信息学计算引擎。

---

## 在线预览

部署于 GitHub Pages：

**https://ggboom-ex.github.io/medical-ai-introduction/**

仓库地址：**https://github.com/GGBOOM-EX/medical-ai-introduction**

> 仓库名使用英文 slug（GitHub 不支持中文仓库名），项目中文名见标题与仓库描述。
> 若链接暂未生效，Pages 首次构建通常需要 1–2 分钟。也可按下方「快速开始」在本地运行。

---

## 界面预览

| 首屏 | 基础设施区 |
| --- | --- |
| ![首屏](docs/screenshots/hero.png) | ![基础设施](docs/screenshots/platform.png) |

| 交互实验台（初始态） | 交互实验台（结果态） |
| --- | --- |
| ![实验台](docs/screenshots/lab.png) | ![结果](docs/screenshots/result.png) |

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="移动端首屏" width="300">
</p>

---

## 核心功能

### 1. 生成式首屏可视化

Canvas 绘制的分子状态空间，由四层叠加构成：CSS 网格背景、正弦骨架、碱基对连杆、数据节点。随滚动做视差位移，鼠标移动产生轻微引力偏移，`prefers-reduced-motion` 下自动静止并渲染单帧。

### 2. 交互实验台（Workbench）

浏览器本地完成的六步分析流程：

1. 输入序列（支持 FASTA 或纯序列，自动清洗非碱基字符）
2. 选择引擎（SCAN / FOLD / DOCK）
3. 选择模式（FAST / BALANCED / PRECISE）
4. 运行（进度环 + 分阶段日志输出）
5. 结构化结果（GC 含量、序列长度、置信度、结论判定）
6. 结果卡片按引擎类型差异化渲染

**快捷键**：`Ctrl` / `⌘` + `Enter` 直接运行分析。

### 3. 模块化信息架构

四个核心模块（Sequence / Structure / Molecule / Systems）以手风琴形式展开，采用 `grid-template-rows: 0fr → 1fr` 的高度过渡，避免 `max-height` 硬编码导致的动画跳变。

### 4. 分段控件（Segmented Control）

DNA / PROTEIN / MOLECULE 三类输入通过 `radiogroup` + 滑动指示块实现，支持方向键、`Home` / `End` 键切换，并维护 roving focus（仅当前选中项进入 Tab 序列）。

### 5. 全站交互细节

- 滚动进度条与章节导航联动（`IntersectionObserver`）
- 内容进入视口时的渐显动画（`.reveal`）
- 发布信息对话框（原生 `<dialog>`，含焦点陷阱与 `Esc` 关闭）
- Toast 通知（含类型区分与倒计时进度）
- 代码窗口标签切换与一键复制

---

## 快速开始

### 方式一：直接打开

```bash
git clone https://github.com/GGBOOM-EX/medical-ai-introduction.git
cd medical-ai-introduction
```

双击 `index.html` 即可。本地字体通过 `@font-face` 加载，`file://` 协议下同样有效。

### 方式二：本地静态服务器（推荐）

```bash
python -m http.server 4173 --bind 127.0.0.1
```

或：

```bash
npm start
```

然后访问 <http://127.0.0.1:4173>。

> 使用静态服务器的原因：部分浏览器对 `file://` 下的字体与 Canvas 有额外限制；另外 `python -m http.server` 的 MIME 推断更准确。

### 环境要求

| 项 | 要求 |
| --- | --- |
| 运行时（浏览页面） | 任意现代浏览器，无需 Node.js |
| 本地服务器 | Python 3.7+ 或 Node.js 16+ |
| 运行验证脚本 | Node.js 18+，需联网安装 Playwright 浏览器 |

---

## 使用说明

### 运行一次模拟分析

1. 页面滚动至 **02 / 交互实验台**。
2. 在 `INPUT SEQUENCE` 文本域中粘贴序列。默认已填入一段 64 bp 的示例序列；也可粘贴多行 FASTA（`>` 开头的描述行会被忽略）。
3. 选择 `ENGINE`（SCAN / FOLD / DOCK）与 `MODE`（FAST / BALANCED / PRECISE）。
4. 点击 **运行分析**，或按 `Ctrl` / `⌘` + `Enter`。
5. 观察 `OUTPUT CONSOLE` 的逐行日志与进度环；完成后右侧结果卡显示 GC 含量、长度、置信度与结论文本。

**输入约束**：仅接受 `A T C G U N`（不区分大小写），其余字符在提交前自动剔除；有效长度低于 8 bp 时提示序列过短。

### 切换输入类型

点击 `DNA / PROTEIN / MOLECULE` 分段控件。三种类型对应不同的默认样本、引擎可选项与结果字段。

### 导出与复现

界面演示不提供文件导出。若需复现性数据，实际项目中对应 `experiment.yaml` 的字段为：

```yaml
seed: 42
engine: fold@0.4.2
dataset: casp-14
checksum: 8f2a…c91d
```

### 修改视觉系统

全站颜色、字体、间距、圆角均由 `styles.css` 顶部的 CSS 自定义属性（设计令牌）统一管理：

```css
:root {
  --paper: #f4f1e8;      /* 纸张底色 */
  --ink: #191d18;        /* 墨黑 */
  --accent: #c7f36b;     /* 酸橙绿强调色 */
  --r-md: 16px;
  --r-pill: 999px;
}
```

修改令牌即可整体换肤，无需逐条改选择器。

---

## 目录结构

```
.
├── index.html              # 单页应用结构（语义化分区 + ARIA 标注）
├── styles.css              # 设计令牌与全部样式（含响应式与减少动效分支）
├── main.js                 # 交互逻辑：Canvas 动画、实验台、导航、对话框、Toast
├── assets/
│   └── fonts/              # 本地字体（Instrument Serif / Space Grotesk / IBM Plex Mono）
├── docs/
│   └── screenshots/        # README 展示截图（Chromium 2x 实拍）
├── verify.cjs              # Playwright + axe-core 自动化验证脚本
├── package.json            # 仅含开发期验证依赖，页面本身零依赖
├── LICENSE                 # MIT
└── README.md
```

---

## 技术实现

### 无框架、零构建

刻意不使用 React / Vue / Tailwind / 打包器。原因：

- 单页静态站点的交互复杂度未达到需要框架抽象的阈值；
- 零构建意味着任何人 `git clone` 后即可修改并立即看到结果，降低开源协作门槛；
- 首屏无 JS 框架运行时开销，`main.js` 为单个 22 KB 的普通脚本。

### 设计系统

所有可变量收敛为设计令牌：颜色、字体族、字号阶梯、行高、间距、圆角。组件（`.btn` / `.seg` / `.code-window` / `.release-dialog`）只消费令牌，不写裸值。按钮体系为「胶囊 + 末端圆点箭头」，几何语言与卡片圆角（`--r-md: 16px` 至 `--r-xl: 32px`）保持一致。

### 响应式

断点 1024px / 760px。移动端：导航折叠为抽屉、实验台由两栏转为单栏、代码窗口横向滚动、首屏可视化降采样。全站在 320px 宽度下无横向溢出。

### 图表与可视化

Canvas 2D 手绘，不引入 D3 / Chart.js。动画由 `requestAnimationFrame` 驱动，页面不可见时（`visibilitychange`）暂停，避免后台空转耗电。

---

## 无障碍与质量验证

按 **WCAG 2.1 AA** 实现：

- 语义化结构：`header` / `main` / `section` / `nav` / `footer`，`h1` 唯一
- 复合控件使用正确的 ARIA 模式：`tablist` + `tab`（代码窗口）、`radiogroup` + `radio`（分段控件）、原生 `<dialog>`（发布信息）
- 键盘可达：全站可 Tab 到达，焦点可见，对话框含焦点陷阱
- 动态区域使用 `aria-live="polite"` 播报实验台状态
- 文本对比度全部 ≥ 4.5:1（正文）/ 3:1（大字与图形）
- 尊重 `prefers-reduced-motion`：关闭视差、渐显与循环动画

### 运行验证

```bash
npm install
npx playwright install chromium
npm run verify
```

`verify.cjs` 会分别在 **1440×900** 与 **390×844** 两个视口下检查：

- 控制台错误与页面异常
- 横向溢出（`scrollWidth` vs `clientWidth`）
- axe-core 无障碍扫描（零违规为通过）
- 按钮边框、实验台流程、分段控件键盘操作、对话框开合、Toast 显示等交互断言
- 输出桌面端与移动端截图

通过时的典型输出：

```
OVERFLOW {s:1440,c:1440}
A11Y []
MOBILE_OVERFLOW {scroll:390,client:390}
MOBILE_A11Y []
```

---

## 浏览器兼容性

| 浏览器 | 版本 |
| --- | --- |
| Chrome / Edge | 105+ |
| Firefox | 121+ |
| Safari | 15.4+ |

使用了 `:has()`、`<dialog>`、`grid-template-rows` 动画、`color-mix()` 等现代特性；不支持 IE 与旧版内核浏览器。

---

## 已知限制

- **无后端**：实验台为前端模拟，不产生真实生物信息学计算结果，不构成科研依据。
- **订阅表单未接入服务**：邮箱提交仅做前端校验与 Toast 反馈。
- **GitHub 链接为占位**：站内 `GitHub` 按钮指向本仓库，其余文档链接为演示锚点。
- **字体体积**：为保证离线可用，字体以本地 `.ttf` 提供（合计约 530 KB），未做子集化。

---

## 参考文献

1. Jumper J, Evans R, Pritzel A, et al. Highly accurate protein structure prediction with AlphaFold[J]. Nature, 2021, 596(7873): 583-589.
2. Di Tommaso P, Chatzou M, Floden E W, et al. Nextflow enables reproducible computational workflows[J]. Nature Biotechnology, 2017, 35(4): 316-319.
3. Afgan E, Baker D, Batut B, et al. The Galaxy platform for accessible, reproducible and collaborative biomedical analyses: 2018 update[J]. Nucleic Acids Research, 2018, 46(W1): W537-W544.
4. Wilkinson M D, Dumontier M, Aalbersberg I J, et al. The FAIR Guiding Principles for scientific data management and stewardship[J]. Scientific Data, 2016, 3: 160018.
5. W3C. Web Content Accessibility Guidelines (WCAG) 2.1[S]. 2018.
6. 国家市场监督管理总局, 国家标准化管理委员会. 信息与文献 参考文献著录规则: GB/T 7714—2015[S]. 北京: 中国标准出版社, 2015.

---

## 许可协议

本项目采用 [MIT License](LICENSE) 开源。

页面中的字体文件（Instrument Serif、Space Grotesk、IBM Plex Mono）分别遵循 SIL Open Font License 1.1，版权归各自作者所有。

---

## 课程信息

| 项 | 内容 |
| --- | --- |
| 课程 | 医学人工智能导论 |
| 学院 | 计算机与大数据学院 |
| 专业 | 软件工程 |
| 作者 | 郭昱祺 |
| 学号 | 102400413 |
| 指导教师 | 胡桓 |
| 完成时间 | 2026 年 12 月 |
