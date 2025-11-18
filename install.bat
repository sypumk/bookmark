@echo off
chcp 65001 >nul
setlocal enabledelayedexpansion

echo 📚 书签可视化管理器 - 安装向导
echo ================================
echo.

REM 检查是否已经在项目目录中
if exist "manifest.json" (
    echo ✅ 检测到项目文件
    set "PROJECT_DIR=%CD%"
) else (
    echo 📥 正在克隆项目...
    git clone https://github.com/sypumk/bookmark.git
    cd bookmark
    set "PROJECT_DIR=%CD%"
    echo ✅ 项目已下载到: !PROJECT_DIR!
)

echo.
echo 📋 安装步骤：
echo 1. 打开 Chrome 浏览器
echo 2. 在地址栏输入: chrome://extensions/
echo 3. 开启右上角的「开发者模式」
echo 4. 点击「加载已解压的扩展程序」
echo 5. 选择以下路径:
echo.
echo    %PROJECT_DIR%
echo.
echo 6. 完成！扩展图标会出现在工具栏
echo.

REM 询问是否打开 Chrome
set /p OPEN_CHROME="是否自动打开 Chrome 扩展页面? (Y/N): "
if /i "%OPEN_CHROME%"=="Y" (
    start chrome chrome://extensions/
    echo ✅ 已打开 Chrome 扩展页面
)

REM 复制路径到剪贴板
echo %PROJECT_DIR% | clip
echo ✅ 项目路径已复制到剪贴板

echo.
echo 🎉 安装准备完成！
echo 📖 使用文档: https://github.com/sypumk/bookmark#使用指南
echo 🐛 问题反馈: https://github.com/sypumk/bookmark/issues
echo.
pause
