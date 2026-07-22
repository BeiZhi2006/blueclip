# 🟦 蓝剪贴板 (BlueClip)

> 天蓝色极简风格的历史剪贴板 — 记录你所有的复制内容，文字和图片一个不落。

<p align="center">
  <img src="assets/icon.png" alt="BlueClip" width="128" />
</p>

<p align="center">
  <b>Windows 10/11 专属 · 完全本地 · 开机自启 · 系统托盘 · 5种主题色</b>
</p>

---

## ✨ 功能特性

| 功能 | 说明 |
|------|------|
| 🔍 **剪贴板监听** | 后台持续监控，自动记录文字和图片复制 |
| 📋 **历史卡片** | 时间降序排列，文字截断预览，图片缩略图展示 |
| 📌 **置顶** | 重要记录一键置顶，始终排在最前 |
| 🗑️ **删除** | 滑出动画删除，操作丝滑 |
| 🔎 **搜索** | 关键词实时搜索历史文字记录 |
| 🖼️ **图片预览** | 缩略图 + 点击放大查看原图 |
| ⏱️ **自动清理** | 可选 1天 / 3天 / 7天 保留期限 |
| 🚀 **开机自启** | 安装后默认开启，可在设置中关闭 |
| 📥 **系统托盘** | 最小化到任务栏托盘，后台静默运行 |
| 🎨 **多主题** | 天蓝 / 薰衣草紫 / 薄荷绿 / 珊瑚橙 / 玫瑰粉 |
| ✨ **丝滑动画** | 卡片入场、悬浮、删除均有细腻过渡动画 |
| 🔒 **完全本地** | 所有数据存储在本地，不上传任何服务器 |

---

## 🎨 主题色预览

| 天蓝 | 薰衣草紫 | 薄荷绿 | 珊瑚橙 | 玫瑰粉 |
|:---:|:---:|:---:|:---:|:---:|
| `#0ea5e9` | `#8b5cf6` | `#10b981` | `#f97316` | `#f43f5e` |
| 🔵 | 🟣 | 🟢 | 🟠 | 🔴 |

---

## 📸 界面截图

```
┌─────────────────────────────────┐
│ 📋 蓝剪贴板           ─  ✕  │  ← 自定义标题栏（可拖拽）
│                                 │
│  [📄] 蓝剪贴板          ⚙️    │  ← 应用标题 + 设置入口
│                                 │
│  🔍 搜索复制过的内容...         │  ← 实时搜索框
├─────────────────────────────────┤
│  📌 置顶                       │
│  ┌─────────────────────────┐   │
│  │ 📋 复制的文字内容...      │   │  ← 文字卡片（可点击复制）
│  │    2分钟前      📌  🗑️  │   │
│  └─────────────────────────┘   │
│  ─────── 历史记录 ───────      │
│  ┌─────────────────────────┐   │
│  │ 🖼️ 图片缩略图           │   │  ← 图片卡片（点击放大）
│  │    5分钟前               │   │
│  └─────────────────────────┘   │
└─────────────────────────────────┘
```

---

## 🛠 技术栈

| 层 | 技术 |
|----|------|
| **桌面框架** | Electron 28 |
| **前端 UI** | React 18 + TypeScript |
| **样式方案** | Tailwind CSS + CSS 变量主题系统 |
| **状态管理** | Zustand |
| **本地数据库** | SQLite（sql.js WASM 版） |
| **构建工具** | Webpack 5 + electron-builder |
| **打包格式** | NSIS 安装包（.exe） |

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18
- **npm** >= 9
- **Windows 10/11** (仅支持 Windows)

### 开发调试

```bash
# 克隆项目
git clone https://github.com/your-username/blueclip.git
cd blueclip

# 安装依赖
npm install

# 启动开发模式
npm run build
npm start
```

### 打包为安装程序

```bash
# 生成 EXE 安装包（输出到 release/ 目录）
npm run pack
```

安装包位于 `release/蓝剪贴板 Setup x.x.x.exe`，双击安装即可。

---

## 📁 项目结构

```
blueclip/
├── src/
│   ├── main/                  # Electron 主进程
│   │   ├── main.ts            # 应用入口 + IPC 通信
│   │   ├── clipboard.ts       # 剪贴板监听 (500ms 轮询)
│   │   ├── tray.ts            # 系统托盘管理
│   │   ├── database.ts        # SQLite 数据库 + API 适配
│   │   ├── icon.ts            # 程序化图标生成
│   │   ├── autostart.ts       # 开机自启动
│   │   └── cleanup.ts         # 过期数据清理
│   ├── preload/
│   │   └── preload.ts         # 安全 IPC 桥接
│   └── renderer/              # React 前端
│       ├── App.tsx             # 主应用组件
│       ├── types.ts            # TypeScript 类型定义
│       ├── components/
│       │   ├── Header.tsx      # 自定义标题栏 + 搜索
│       │   ├── CardList.tsx    # 卡片列表 (置顶/历史分区)
│       │   ├── ClipboardCard.tsx # 单条记录卡片
│       │   ├── ImagePreview.tsx  # 图片放大预览
│       │   ├── SettingsPanel.tsx # 设置面板 (含主题选择)
│       │   └── EmptyState.tsx  # 空状态提示
│       ├── store/
│       │   └── useAppStore.ts  # Zustand 状态管理
│       └── styles/
│           └── index.css       # Tailwind + 主题 CSS 变量
├── scripts/
│   └── generate-icons.js      # 图标生成脚本
├── assets/                    # 图标资源
├── package.json
└── tailwind.config.js
```

---

## ⚙️ 配置说明

| 设置项 | 默认值 | 说明 |
|--------|--------|------|
| 保留天数 | 7 天 | 超过期限的未置顶记录自动删除 |
| 开机自启 | 开启 | 系统启动时自动运行 |
| 主题色 | 天蓝 | 5 种配色可选，即时切换 |

数据存储位置：`%APPDATA%\BlueClipData\`

- `blueclip.db` — SQLite 数据库文件
- `images/` — 复制的图片文件

---

## 📄 开源协议

MIT License © 2024 BlueClip

---

<p align="center">
  <sub>Made with ❤️ for Windows users who copy & paste a lot.</sub>
</p>
