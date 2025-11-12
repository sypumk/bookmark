#!/bin/bash

echo "📦 书签管理器 - GitHub 推送脚本"
echo "================================"
echo ""

# 检查是否有待推送的提交
if git status | grep -q "Your branch is ahead"; then
    echo "✅ 有待推送的提交"
elif git status | grep -q "nothing to commit"; then
    echo "✅ 本地仓库已准备好"
else
    echo "⚠️  请先提交你的更改"
    exit 1
fi

echo ""
echo "请选择推送方式:"
echo "1) 使用 Personal Access Token (推荐)"
echo "2) 使用 SSH Key"
echo "3) 查看详细说明"
echo ""
read -p "请输入选项 (1-3): " choice

case $choice in
    1)
        echo ""
        echo "📝 使用 Personal Access Token"
        echo "----------------------------"
        echo ""
        echo "步骤 1: 创建 Token"
        echo "访问: https://github.com/settings/tokens"
        echo "点击 'Generate new token (classic)'"
        echo "勾选 'repo' 权限"
        echo ""
        read -p "已创建 Token? (y/n): " created
        
        if [ "$created" = "y" ]; then
            echo ""
            read -p "请输入你的 GitHub 用户名: " username
            read -sp "请粘贴你的 Personal Access Token: " token
            echo ""
            echo ""
            
            # 设置远程仓库 URL
            git remote set-url origin "https://${token}@github.com/sypumk/bookmark.git"
            
            echo "🚀 开始推送..."
            if git push -u origin main; then
                echo ""
                echo "✅ 推送成功！"
                echo "🌐 访问: https://github.com/sypumk/bookmark"
            else
                echo ""
                echo "❌ 推送失败，请检查 Token 是否正确"
            fi
        fi
        ;;
        
    2)
        echo ""
        echo "🔑 使用 SSH Key"
        echo "----------------------------"
        echo ""
        
        # 检查是否有 SSH key
        if [ -f ~/.ssh/id_ed25519.pub ] || [ -f ~/.ssh/id_rsa.pub ]; then
            echo "✅ 检测到 SSH Key"
            
            # 更改为 SSH URL
            git remote set-url origin git@github.com:sypumk/bookmark.git
            
            echo "🚀 开始推送..."
            if git push -u origin main; then
                echo ""
                echo "✅ 推送成功！"
                echo "🌐 访问: https://github.com/sypumk/bookmark"
            else
                echo ""
                echo "❌ 推送失败"
                echo "请确保 SSH Key 已添加到 GitHub"
                echo "访问: https://github.com/settings/keys"
            fi
        else
            echo "❌ 未检测到 SSH Key"
            echo ""
            echo "生成 SSH Key:"
            echo "ssh-keygen -t ed25519 -C 'your_email@example.com'"
            echo ""
            echo "添加到 GitHub:"
            echo "cat ~/.ssh/id_ed25519.pub | pbcopy"
            echo "然后访问: https://github.com/settings/keys"
        fi
        ;;
        
    3)
        echo ""
        echo "📖 查看详细说明"
        echo "----------------------------"
        echo ""
        echo "请查看 GITHUB_UPLOAD_GUIDE.md 文件"
        echo "或访问: https://docs.github.com/zh/authentication"
        ;;
        
    *)
        echo "❌ 无效的选项"
        exit 1
        ;;
esac
