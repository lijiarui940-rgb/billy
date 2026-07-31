# 山岚 · 个人摄影作品集

3D 魔幻深色风格个人摄影作品集网站，融合 Three.js 粒子系统、自定义着色器与 CSS 3D 变换，打造沉浸式视觉体验。

## 特性

- **3D 魔幻粒子系统** — Three.js 驱动的首页粒子场景，含星座连线与魔法核心球体
- **全局魔法粒子背景** — Canvas 2D 星座连线背景，覆盖全站
- **极光流动层** — 三层极光带随鼠标移动产生视差
- **魔法光标** — 自定义光标与拖尾效果
- **3D 卡片悬浮** — 作品图片跟随鼠标产生 3D 倾斜与光泽扫过
- **3D 头像光环** — 关于我区域的双层旋转光环与浮动魔法符文
- **表单粒子爆发** — 提交联系表单时触发粒子爆炸特效
- **3D 翻转成功卡片** — 表单提交后的 3D 翻转动画
- **灯箱粒子轨道** — 图片灯箱打开时粒子环绕轨道动画
- **滚动进度条** — 顶部魔法渐变进度条
- **响应式设计** — 完美适配桌面端与移动端
- **深色模式** — 极简主义深色主题，营造高级感

## 快速开始

### macOS / Linux

```bash
./start.sh
```

### Windows

双击 `start.bat`，或在命令行执行：

```bat
start.bat
```

### 自定义端口

```bash
./start.sh 3000
```

## 访问网站

启动后，在浏览器打开：

```
http://localhost:8080
```

## 在线部署 (GitHub Pages)

### 一次性设置（仅需操作一次）

1. 打开仓库设置页面：https://github.com/lijiarui940-rgb/billy/settings/pages
2. **Source** 选择 **GitHub Actions**
3. 保存设置

设置完成后，每次推送到 `main` 分支将自动触发部署。

### 在线访问地址

部署完成后，网站将可通过以下地址访问：

```
https://lijiarui940-rgb.github.io/billy/
```

### 手动触发部署

在 GitHub 仓库页面，进入 **Actions** 标签页，选择 **Deploy to GitHub Pages** 工作流，点击 **Run workflow** 即可手动部署。

## 其他部署方式

### Vercel

```bash
npx vercel --prod
```

项目已包含 `vercel.json` 配置文件。

### Netlify

```bash
npx netlify deploy --prod --dir .
```

## 项目结构

```
/workspace/
├── index.html              # 主页面
├── .github/workflows/
│   └── deploy.yml          # GitHub Pages 自动部署工作流
├── start.sh                # macOS/Linux 启动脚本
├── start.bat               # Windows 启动脚本
├── vercel.json             # Vercel 部署配置
├── README.md               # 说明文档
├── .nojekyll               # 禁用 Jekyll
└── assets/
    ├── css/style.css       # 3D 魔幻样式
    ├── js/
    │   ├── main.js         # 3D 交互脚本
    │   └── three-scene.js  # Three.js 粒子场景
    └── images/             # 图片资源 (24张)
```

## 技术栈

- HTML5 + CSS3 (Grid / Flexbox / 3D Transforms)
- Three.js (r128) — 3D 粒子渲染与着色器
- Canvas 2D — 星座连线背景与粒子特效
- 原生 JavaScript (无框架依赖)
- GitHub Actions — CI/CD 自动部署
- 响应式设计，支持桌面端与移动端

## 浏览器要求

- 支持 WebGL 的现代浏览器 (Chrome / Firefox / Safari / Edge)
- 推荐桌面端浏览以获得最佳 3D 效果
- 移动端自动降级，隐藏魔法光标并简化动画
