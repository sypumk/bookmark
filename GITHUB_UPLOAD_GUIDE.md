# GitHub 上传指南

## 当前状态
✅ 代码已提交到本地 Git 仓库
✅ 远程仓库地址已设置为: https://github.com/sypumk/bookmark.git
⏳ 需要配置 GitHub 认证才能推送

---

## 方法 1: 使用 GitHub Personal Access Token (推荐)

### 步骤 1: 创建 Personal Access Token

1. 访问 GitHub: https://github.com/settings/tokens
2. 点击 "Generate new token" → "Generate new token (classic)"
3. 设置 Token 名称: `bookmark-extension`
4. 选择过期时间: 建议选择 90 天或更长
5. 勾选权限:
   - ✅ `repo` (完整的仓库访问权限)
6. 点击 "Generate token"
7. **重要**: 复制生成的 token（只显示一次！）

### 步骤 2: 使用 Token 推送

在终端执行以下命令（将 `YOUR_TOKEN` 替换为你的 token）:

```bash
# 方式 1: 直接在 URL 中使用 token
git remote set-url origin https://YOUR_TOKEN@github.com/sypumk/bookmark.git
git push -u origin main

# 方式 2: 使用 Git 凭据管理器（推荐）
git push -u origin main
# 当提示输入用户名时，输入你的 GitHub 用户名: sypumk
# 当提示输入密码时，粘贴你的 Personal Access Token
```

### 步骤 3: 保存凭据（可选）

```bash
# 让 Git 记住你的凭据
git config --global credential.helper store
git push -u origin main
# 输入一次后，以后就不需要再输入了
```

---

## 方法 2: 使用 SSH Key (更安全)

### 步骤 1: 生成 SSH Key

```bash
# 生成新的 SSH key
ssh-keygen -t ed25519 -C "your_email@example.com"

# 按 Enter 使用默认位置
# 可以设置密码或直接按 Enter 跳过

# 启动 ssh-agent
eval "$(ssh-agent -s)"

# 添加 SSH key
ssh-add ~/.ssh/id_ed25519
```

### 步骤 2: 添加 SSH Key 到 GitHub

```bash
# 复制公钥到剪贴板
cat ~/.ssh/id_ed25519.pub | pbcopy
```

1. 访问 GitHub: https://github.com/settings/keys
2. 点击 "New SSH key"
3. 标题: `MacBook Pro`
4. 粘贴公钥
5. 点击 "Add SSH key"

### 步骤 3: 更改远程仓库地址并推送

```bash
# 更改为 SSH 地址
git remote set-url origin git@github.com:sypumk/bookmark.git

# 推送
git push -u origin main
```

---

## 方法 3: 使用 GitHub Desktop (最简单)

1. 下载并安装 GitHub Desktop: https://desktop.github.com/
2. 登录你的 GitHub 账号
3. 点击 "Add" → "Add Existing Repository"
4. 选择项目文件夹: `/Users/sir/Gextension_1`
5. 点击 "Publish repository"
6. 确认仓库名称为 `bookmark`
7. 点击 "Publish repository"

---

## 验证上传成功

上传成功后，访问: https://github.com/sypumk/bookmark

你应该能看到:
- ✅ 所有项目文件
- ✅ README.md 显示在首页
- ✅ 40 个文件已提交
- ✅ 提交信息: "feat: 初始提交 - 书签可视化管理器 v1.0.0"

---

## 后续更新代码

以后修改代码后，使用以下命令更新:

```bash
# 1. 查看修改的文件
git status

# 2. 添加所有修改
git add .

# 3. 提交修改
git commit -m "fix: 修复某个问题"

# 4. 推送到 GitHub
git push
```

---

## 常见问题

### Q: 推送时提示 "Permission denied"
A: 检查你的 token 或 SSH key 是否正确配置

### Q: 推送时提示 "Repository not found"
A: 确保仓库已在 GitHub 上创建: https://github.com/new

### Q: 如何创建新仓库？
A: 
1. 访问 https://github.com/new
2. 仓库名称: `bookmark`
3. 描述: `现代化的 Chrome 书签管理扩展`
4. 选择 Public（公开）
5. 不要勾选 "Initialize this repository with a README"
6. 点击 "Create repository"

---

## 推荐的下一步

1. ✅ 上传代码到 GitHub
2. 📝 在 GitHub 上编辑 README.md，添加截图
3. 🏷️ 创建第一个 Release (v1.0.0)
4. 📦 准备 Chrome Web Store 提交
5. 🌟 分享你的项目！

---

## 需要帮助？

如果遇到问题，可以:
1. 检查 GitHub 文档: https://docs.github.com/
2. 查看 Git 教程: https://git-scm.com/book/zh/v2
3. 在项目中创建 Issue

---

**当前本地仓库状态**: ✅ 已准备好推送
**远程仓库地址**: https://github.com/sypumk/bookmark.git
**待推送的提交**: 1 个提交，40 个文件
