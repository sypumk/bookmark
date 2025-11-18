# 📦 安装指南

## 目录
- [快速安装](#快速安装)
- [详细步骤](#详细步骤)
- [常见问题](#常见问题)
- [卸载方法](#卸载方法)

---

## 快速安装

### 🚀 一键安装（推荐）

#### macOS / Linux

打开终端，运行：

```bash
curl -fsSL https://raw.githubusercontent.com/sypumk/bookmark/main/install.sh | bash
```

或者：

```bash
git clone https://github.com/sypumk/bookmark.git
cd bookmark
./install.sh
```

#### Windows

打开命令提示符或 PowerShell，运行：

```cmd
git clone https://github.com/sypumk/bookmark.git
cd bookmark
install.bat
```

---

## 详细步骤

### 步骤 1: 获取项目文件

#### 选项 A: 使用 Git（推荐）

```bash
git clone https://github.com/sypumk/bookmark.git
cd bookmark
```

**优点**：
- ✅ 方便更新（`git pull`）
- ✅ 可以查看历史版本
- ✅ 可以贡献代码

#### 选项 B: 下载 ZIP

1. 访问 https://github.com/sypumk/bookmark
2. 点击绿色的 "Code" 按钮
3. 选择 "Download ZIP"
4. 解压到任意文件夹

#### 选项 C: 从 Release 下载

1. 访问 https://github.com/sypumk/bookmark/releases
2. 下载最新版本的 ZIP 文件
3. 解压到任意文件夹

---

### 步骤 2: 在 Chrome 中加载扩展

#### 2.1 打开扩展管理页面

**方法 1**: 在地址栏输入
```
chrome://extensions/
```

**方法 2**: 通过菜单
```
Chrome 菜单 → 更多工具 → 扩展程序
```

**方法 3**: 使用快捷键
- Windows/Linux: `Ctrl + Shift + E`
- macOS: `Cmd + Shift + E`（部分版本）

#### 2.2 启用开发者模式

在扩展管理页面右上角，找到「开发者模式」开关，点击开启。

![开发者模式](https://via.placeholder.com/600x100/4CAF50/FFFFFF?text=开启「开发者模式」)

#### 2.3 加载扩展

1. 点击「加载已解压的扩展程序」按钮
2. 在弹出的文件选择器中，选择项目文件夹（包含 `manifest.json` 的文件夹）
3. 点击「选择」或「打开」

#### 2.4 确认安装成功

- ✅ 扩展列表中出现「书签可视化管理器」
- ✅ 工具栏出现扩展图标 📚
- ✅ 没有错误提示

---

### 步骤 3: 固定到工具栏（可选）

1. 点击工具栏右侧的拼图图标（扩展图标）
2. 找到「书签可视化管理器」
3. 点击图钉图标，将其固定到工具栏

---

## 常见问题

### Q1: 提示"无法加载扩展"

**可能原因**：
- 选择的文件夹不正确
- 文件损坏或不完整

**解决方法**：
1. 确保选择的文件夹包含 `manifest.json` 文件
2. 重新下载或克隆项目
3. 检查文件完整性

### Q2: 扩展图标不显示

**解决方法**：
1. 检查扩展是否已启用（在 `chrome://extensions/` 中）
2. 重启 Chrome 浏览器
3. 点击拼图图标，将扩展固定到工具栏

### Q3: 提示"Manifest 版本不支持"

**原因**：Chrome 版本过低

**解决方法**：
- 更新 Chrome 到 88 或更高版本
- 访问 `chrome://settings/help` 检查更新

### Q4: 扩展无法访问书签

**解决方法**：
1. 检查扩展权限（在 `chrome://extensions/` 中点击「详细信息」）
2. 确保「书签」权限已授予
3. 重新加载扩展

### Q5: 如何更新扩展？

**使用 Git**：
```bash
cd bookmark
git pull
```
然后在 `chrome://extensions/` 中点击扩展的「重新加载」按钮。

**手动更新**：
1. 下载最新版本
2. 解压到原文件夹（覆盖）
3. 在 `chrome://extensions/` 中点击「重新加载」

### Q6: 扩展占用内存过高

**解决方法**：
1. 在设置中关闭动画效果
2. 使用紧凑布局模式
3. 清除访问统计缓存
4. 重新加载扩展

---

## 卸载方法

### 方法 1: 通过 Chrome

1. 打开 `chrome://extensions/`
2. 找到「书签可视化管理器」
3. 点击「移除」按钮
4. 确认删除

### 方法 2: 删除文件

1. 先在 Chrome 中移除扩展
2. 删除项目文件夹

```bash
# 如果使用 Git 克隆
rm -rf bookmark

# 或者直接删除文件夹
```

---

## 系统要求

| 项目 | 最低要求 | 推荐配置 |
|------|----------|----------|
| Chrome 版本 | 88+ | 最新版本 |
| 操作系统 | Windows 7+ / macOS 10.12+ / Linux | 任意现代系统 |
| 内存 | 2GB | 4GB+ |
| 磁盘空间 | 10MB | 20MB |

---

## 支持的浏览器

- ✅ Google Chrome 88+
- ✅ Microsoft Edge 88+
- ✅ Brave Browser
- ✅ Vivaldi
- ✅ 其他 Chromium 内核浏览器

**不支持**：
- ❌ Firefox（使用不同的扩展 API）
- ❌ Safari（使用不同的扩展 API）

---

## 获取帮助

如果遇到问题：

1. 📖 查看 [README](README.md)
2. 🔍 搜索 [Issues](https://github.com/sypumk/bookmark/issues)
3. 💬 提交新的 [Issue](https://github.com/sypumk/bookmark/issues/new)
4. 📧 联系开发者

---

## 下一步

安装完成后，你可以：

1. 📖 阅读 [使用指南](README.md#使用指南)
2. 🎨 自定义主题和布局
3. 📤 尝试分享和导入功能
4. ⭐ 给项目点个 Star

---

**祝你使用愉快！** 🎉
