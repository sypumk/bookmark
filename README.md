# 📚 书签可视化管理器

> 一个现代化、优雅的Chrome书签管理扩展，让书签管理变得简单高效

[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/sypumk/bookmark)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Chrome](https://img.shields.io/badge/chrome-88%2B-brightgreen.svg)](https://www.google.com/chrome/)
[![Downloads](https://img.shields.io/github/downloads/sypumk/bookmark/total.svg)](https://github.com/sypumk/bookmark/releases)
[![Stars](https://img.shields.io/github/stars/sypumk/bookmark.svg)](https://github.com/sypumk/bookmark/stargazers)

<div align="center">

### 🚀 [快速安装](#-快速安装) | 📖 [使用指南](#-使用指南) | 📋 [详细安装](INSTALL.md) | 🐛 [问题反馈](https://github.com/sypumk/bookmark/issues)

</div>

---

## 📦 快速安装

### 方式一：一键安装脚本（最简单）

**macOS / Linux:**
```bash
curl -fsSL https://raw.githubusercontent.com/sypumk/bookmark/main/install.sh | bash
```

或者手动运行：
```bash
git clone https://github.com/sypumk/bookmark.git
cd bookmark
./install.sh
```

**Windows:**
```cmd
git clone https://github.com/sypumk/bookmark.git
cd bookmark
install.bat
```

脚本会自动：
- ✅ 克隆项目（如果需要）
- ✅ 打开 Chrome 扩展页面
- ✅ 复制项目路径到剪贴板
- ✅ 显示详细的安装步骤

### 方式二：手动安装

```bash
# 1. 克隆项目
git clone https://github.com/sypumk/bookmark.git
cd bookmark

# 2. 在 Chrome 中加载
# - 打开 chrome://extensions/
# - 开启「开发者模式」
# - 点击「加载已解压的扩展程序」
# - 选择 bookmark 文件夹
```

### 方式三：从 Release 安装

1. 前往 [Releases](https://github.com/sypumk/bookmark/releases) 页面
2. 下载最新的 `bookmark-v1.0.0.zip`
3. 解压到本地文件夹
4. 在 Chrome 中加载（同上）

---

## ✨ 特性亮点

### 🎨 现代化界面
### 🔍 智能搜索
### 📊 智能分类
### 📤 分享与导入
### 📥 灵活导出
### ⚙️ 个性化设置

---

## 🚀 快速开始

### 💻 系统要求

| 项目 | 要求 |
|------|------|
| 浏览器 | Chrome 88+ / Edge 88+ / Chromium 内核浏览器 |
### 🎯 安装步骤

#### 方法一：从源码安装（开发者）

```bash
# 1. 克隆仓库
git clone https://github.com/sypumk/bookmark.git
cd bookmark

# 2. 在 Chrome 中加载
# - 打开 chrome://extensions/
# - 开启「开发者模式」
# - 点击「加载已解压的扩展程序」
# - 选择 bookmark 文件夹
```

#### 方法二：从 Release 安装（推荐）

1. 访问 [Releases](https://github.com/sypumk/bookmark/releases) 页面
2. 下载最新的 `bookmark-v1.0.0.zip`
3. 解压到本地文件夹
4. 在 Chrome 中加载（同上）

#### 方法三：Chrome 商店安装（即将推出）

```
🔜 即将上架 Chrome Web Store
届时可一键安装，自动更新
```

---

## 📖 使用指南

### 🎯 基础操作

#### 查看书签
1. 点击浏览器工具栏的扩展图标
2. 书签会以列表或网格形式显示
3. 点击任意书签即可打开网站
![alt text](<simple1.png>)

![alt text](<simple2.png>)
#### 搜索书签
1. 在顶部搜索框输入关键词
2. 支持搜索标题和URL
3. 按ESC键清空搜索

#### 过滤书签
- **全部**：显示所有书签（可编辑删除）
- **最近**：最近7天的书签（只读）
- **常用**：访问2次以上的书签（只读）

> 💡 提示：在"最近"和"常用"视图中只能查看，如需编辑或删除请切换到"全部"

#### 添加书签
使用Chrome浏览器自带的书签功能：
- 按 `Ctrl+D`（Mac用`Cmd+D`）添加当前页面
- 或点击地址栏右侧的星标图标
- 或右键点击页面选择"将此页加入书签"

#### 编辑书签
1. 切换到"全部"过滤器
2. 鼠标悬停在书签上
3. 点击编辑按钮（铅笔图标）
4. 修改标题后保存

#### 删除书签
1. 切换到"全部"过滤器
2. 鼠标悬停在书签上
3. 点击删除按钮（垃圾桶图标）
4. 确认删除

### 🎨 个性化设置

#### 切换主题
1. 点击右上角的设置按钮（齿轮图标）
2. 在"主题"选项中选择：
   - **自动**：跟随系统主题
   - **浅色**：明亮的白色主题
   - **深色**：优雅的深色主题
   - **蓝色**：清新的蓝色主题
   - **绿色**：自然的绿色主题

#### 切换布局
1. 打开设置面板
2. 在"布局"选项中选择：
   - **紧凑模式**：单列列表，节省空间
   - **网格模式**：3列卡片，视觉化展示

#### 动画设置
1. 打开设置面板
2. 切换"启用动画"开关
3. 关闭可提升低配设备性能

### 📤 分享书签

#### 选择要分享的书签
1. 按住 `Ctrl`（Mac用`Cmd`）点击书签
2. 可以选择多个书签
3. 底部会出现选择工具栏

#### 生成分享
1. 点击"分享"按钮
2. 选择分享方式：
   - **JSON文件**：下载文件，适合备份
   - **分享链接**：生成链接，方便传播
3. 填写标题和描述（可选）
4. 点击"生成分享"

#### 分享链接使用
- 链接会自动复制到剪贴板
- 发送给其他人
- 对方点击链接或使用导入功能即可导入

### 📥 导入书签

#### 从文件导入
1. 点击菜单 → 导入书签
2. 切换到"从文件导入"标签
3. 点击或拖拽JSON文件
4. 预览导入内容
5. 点击"导入书签"

#### 从链接导入
1. 点击菜单 → 导入书签
2. 切换到"从链接导入"标签
3. 粘贴分享链接
4. 点击"解析链接"
5. 预览后点击"导入书签"

> ✅ 自动去重：导入时会自动检测并跳过已存在的书签

### 📥 导出书签

1. 点击菜单 → 导出书签
2. 选择导出格式：
   - **JSON**：适合备份和分享
   - **HTML**：兼容浏览器导入
   - **CSV**：适合Excel分析
3. 选择导出范围：
   - **全部书签**
   - **最近书签**
   - **常用书签**
4. 选择是否包含元数据（访问统计）
5. 点击"导出"

### ⌨️ 键盘快捷键

| 快捷键 | 功能 |
|--------|------|
| `Ctrl/Cmd + K` | 聚焦搜索框 |
| `Esc` | 清空搜索 |
| `Tab` | 在书签间导航 |
| `Enter` | 打开选中的书签 |
| `Ctrl/Cmd + ,` | 打开设置 |

### 📊 访问统计

#### 查看访问次数
- 书签图标右上角的红色徽章显示访问次数
- 鼠标悬停可查看详细信息
- 例如：×2 表示访问了2次

#### 常用书签规则
- 访问2次以上自动归入"常用"
- 按访问次数排序
- 帮助快速找到常用网站

#### 清除统计
1. 点击菜单 → 清除缓存
2. 会清除所有访问统计数据
3. 书签本身不会被删除

---

### 🤝 贡献指南

1. Fork本项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 提交Pull Request

---

## 🔒 隐私与安全

### 数据处理
- ✅ **本地处理**：所有数据仅在本地处理
- ✅ **无数据上传**：不会向任何服务器发送数据
- ✅ **无追踪**：不收集任何用户行为数据
- ✅ **开源透明**：代码完全开源，可审查

### 权限说明
- **bookmarks**：读取和管理书签
- **storage**：保存用户设置
- **activeTab**：获取当前标签页信息（用于添加书签）

### 数据存储
- 用户设置：`chrome.storage.sync`（同步到Chrome账户）
- 访问统计：`chrome.storage.local`（仅本地存储）
- 书签数据：Chrome原生书签系统

---

## 🐛 故障排除

### 常见问题

#### Q: 扩展无法加载？
A: 
1. 确认已开启"开发者模式"
2. 检查项目文件是否完整
3. 查看控制台错误信息
4. 尝试重新加载扩展

#### Q: 书签不显示？
A:
1. 确认Chrome中有书签数据
2. 检查扩展权限是否正常
3. 尝试刷新扩展
4. 查看控制台是否有错误

#### Q: 搜索不工作？
A:
1. 检查是否输入了有效关键词
2. 尝试清空搜索重新输入
3. 确认书签标题或URL包含关键词

#### Q: 主题切换不生效？
A:
1. 等待几秒钟让变化生效
2. 尝试重新打开扩展
3. 检查浏览器是否支持CSS变量

#### Q: 导入失败？
A:
1. 确认文件格式为JSON
2. 检查文件内容是否有效
3. 查看控制台错误信息
4. 尝试使用其他导入方式

### 性能优化

#### 如果遇到卡顿
1. 关闭动画效果（设置 → 启用动画）
2. 使用紧凑布局模式
3. 清除访问统计缓存
4. 关闭其他占用资源的标签页

#### 如果内存占用过高
1. 重新加载扩展
2. 清除浏览器缓存
3. 重启浏览器

### 获取帮助
- 📖 查看本文档
- 🐛 [提交Issue](https://github.com/sypumk/bookmark/issues)
---

## 📄 许可证

本项目采用 [MIT License](LICENSE) 开源协议

---

### 灵感来源
那天我点开acg网站发现万花渐欲迷人眼，一个个书签包含那么多我要收藏的游戏，当时找不到过后空悲切，不愿意再发生这种事情所以有此插件
---

## 📞 联系方式

- **项目主页**：[GitHub](https://github.com/sypumk/bookmark)
- **邮箱**：[Issues](trendwolftotem@gmail.com)

---

<div align="center">

**让书签管理变得简单高效！** 🚀

如果这个项目对你有帮助，请给它一个 ⭐️

[安装使用](#-快速开始) • [查看文档](#-使用指南) • [参与贡献](#-贡献指南)

</div>
