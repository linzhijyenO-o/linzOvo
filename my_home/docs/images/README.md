# 🖼️ 素材替换指南

> 这个文件夹用来存放网站的各种图片素材。  
> 不知道怎么改？直接看对应条目的「替换方法」。

---

## 📸 欢迎页背景图片

| 项目 | 说明 |
|------|------|
| **文件路径** | `docs/images/1.jpg`（你正在用的照片） |
| **CSS 位置** | `docs/stylesheets/extra.css` 第 38 行 |
| **当前代码** | `background: url('/images/1.jpg') center/cover no-repeat;` |

**替换方法：**
1. 把你的新照片放进 `docs/images/` 文件夹（比如叫 `bg.jpg`）
2. 打开 `docs/stylesheets/extra.css`，找到第 38 行
3. 把 `/images/1.jpg` 改成 `/images/你的新照片名.jpg`
4. 保存，刷新浏览器即可看到效果

**推荐图片尺寸：** 1920×1080 像素以上，横版照片效果最好。

---

## ❄️ 光标拖尾雪花图标

| 项目 | 说明 |
|------|------|
| **JS 位置** | `docs/javascripts/minecraft-effects.js` 第 22 行 |
| **配置变量** | `CONFIG.snowflakeEmoji` |

**替换方法：**
1. 打开 `docs/javascripts/minecraft-effects.js`
2. 找到第 22 行的 `snowflakeEmoji: '❄️'`
3. 把 `❄️` 换成你喜欢的 emoji，例如：
   - `⭐` — 星星拖尾
   - `✨` — 闪光拖尾
   - `💎` — 钻石拖尾（配合 Minecraft 主题）
   - `🌿` — 叶子拖尾
   - `🟢` — 史莱姆拖尾

也可以改成文字，比如 `*` 或 `.`

---

## 💥 苦力怕爆炸粒子

| 项目 | 说明 |
|------|------|
| **JS 位置** | `docs/javascripts/minecraft-effects.js` |
| **配置变量** | `CONFIG.creeperGrowTime`（膨胀时间） |
| | `CONFIG.creeperExplodeTime`（爆炸时间） |
| | `CONFIG.particleCount`（粒子数量） |
| | `CONFIG.creeperMaxSize`（苦力怕大小） |

**调整方法：**
1. 打开 `docs/javascripts/minecraft-effects.js`
2. 找到 `CONFIG` 对象（大约第 15-24 行）
3. 修改数字：
   - `creeperGrowTime: 800` → 改大 = 苦力怕膨胀更久，改小 = 更快爆炸
   - `particleCount: 80` → 改大 = 更多粒子（可能卡），改小 = 更少粒子
4. 保存，刷新浏览器即可

**粒子颜色修改（进阶）：**  
在 JS 文件的 `spawnParticles` 函数中（大约第 158 行），`colors` 数组里可以添加/删除颜色。

---

## 🟩 Minecraft 主题配色

| 项目 | 文件 | 位置 |
|------|------|------|
| **主色调（亮色模式）** | `mkdocs.yml` | `primary: green` |
| **强调色（亮色模式）** | `mkdocs.yml` | `accent: deep orange` |
| **主色调（暗色模式）** | `mkdocs.yml` | `primary: teal` |
| **强调色（暗色模式）** | `mkdocs.yml` | `accent: lime` |
| **苦力怕绿色** | `extra.css` | 各处 `#5b8731` / `#3a6e1a` / `#7ec850` |
| **草方块棕色** | `extra.css` | `#6b4226` / `#8b6914` |

**替换方法（配色）：**
1. 打开 `mkdocs.yml`
2. 找到 `palette` 下面的 `primary` 和 `accent`
3. 可用颜色：`red, pink, purple, deep purple, indigo, blue, light blue, cyan, teal, green, light green, lime, yellow, amber, orange, deep orange, brown, grey, blue grey`

---

## 🎨 自定义图标（网站 Logo）

| 项目 | 说明 |
|------|------|
| **位置** | `mkdocs.yml` 中的 `theme.icon.logo` |
| **当前** | `material/github` |

可以使用 [Material Icons](https://material.io/icons) 中的任意图标名。

---

## 📁 文件夹结构一览

```
docs/
├── images/              ← 你现在看的这个文件夹
│   ├── README.md        ← 就是本文
│   └── 1.jpg            ← 你的背景照片
├── javascripts/
│   ├── mathjax.js
│   └── minecraft-effects.js  ← 苦力怕 + 雪花特效
├── stylesheets/
│   └── extra.css        ← 所有自定义样式
├── overrides/
│   └── main.html        ← 首页全屏模板
├── index.md             ← 欢迎页
├── about.md             ← 关于页
└── about-site.md        ← 这是？页
```

---

*有问题就打开对应文件，里面有中文注释告诉你每个数字是干什么的 ✨*
