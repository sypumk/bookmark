/**
 * 主题管理器 - 统一管理应用外观主题
 */
class ThemeManager {
    constructor() {
        this.currentTheme = 'auto';
        this.themes = {
            light: {
                name: '浅色主题',
                colors: {
                    primary: '#2563eb',
                    primaryHover: '#1d4ed8',
                    primaryLight: '#dbeafe',
                    background: '#ffffff',
                    backgroundSecondary: '#f8fafc',
                    backgroundTertiary: '#f1f5f9',
                    textPrimary: '#0f172a',
                    textSecondary: '#475569',
                    textMuted: '#64748b',
                    border: '#e2e8f0',
                    borderHover: '#cbd5e1'
                }
            },
            dark: {
                name: '深色主题',
                colors: {
                    primary: '#3b82f6',
                    primaryHover: '#2563eb',
                    primaryLight: '#1e3a8a',
                    background: '#0f172a',
                    backgroundSecondary: '#1e293b',
                    backgroundTertiary: '#334155',
                    textPrimary: '#f1f5f9',
                    textSecondary: '#cbd5e1',
                    textMuted: '#94a3b8',
                    border: '#334155',
                    borderHover: '#475569'
                }
            },
            blue: {
                name: '蓝色主题',
                colors: {
                    primary: '#0ea5e9',
                    primaryHover: '#0284c7',
                    primaryLight: '#e0f2fe',
                    background: '#ffffff',
                    backgroundSecondary: '#f0f9ff',
                    backgroundTertiary: '#e0f2fe',
                    textPrimary: '#0f172a',
                    textSecondary: '#475569',
                    textMuted: '#64748b',
                    border: '#bae6fd',
                    borderHover: '#7dd3fc'
                }
            },
            green: {
                name: '绿色主题',
                colors: {
                    primary: '#059669',
                    primaryHover: '#047857',
                    primaryLight: '#d1fae5',
                    background: '#ffffff',
                    backgroundSecondary: '#f0fdf4',
                    backgroundTertiary: '#dcfce7',
                    textPrimary: '#0f172a',
                    textSecondary: '#475569',
                    textMuted: '#64748b',
                    border: '#bbf7d0',
                    borderHover: '#86efac'
                }
            }
        };
        
        this.init();
    }

    /**
     * 初始化主题管理器
     */
    async init() {
        try {
            // 从存储中加载主题设置
            const result = await chrome.storage.sync.get(['theme']);
            this.currentTheme = result.theme || 'auto';
            
            // 应用主题
            this.applyTheme(this.currentTheme);
            
            // 监听系统主题变化
            this.watchSystemTheme();
            
            console.log('主题管理器初始化完成');
        } catch (error) {
            console.error('主题管理器初始化失败:', error);
        }
    }

    /**
     * 获取当前主题
     */
    getCurrentTheme() {
        return this.currentTheme;
    }

    /**
     * 获取所有可用主题
     */
    getAvailableThemes() {
        return Object.keys(this.themes).map(key => ({
            key,
            name: this.themes[key].name
        }));
    }

    /**
     * 设置主题
     */
    async setTheme(themeName) {
        try {
            this.currentTheme = themeName;
            
            // 保存到存储
            await chrome.storage.sync.set({ theme: themeName });
            
            // 应用主题
            this.applyTheme(themeName);
            
            // 触发主题变化事件
            this.dispatchThemeChange(themeName);
            
            console.log('主题已切换到:', themeName);
        } catch (error) {
            console.error('设置主题失败:', error);
        }
    }

    /**
     * 应用主题
     */
    applyTheme(themeName) {
        const root = document.documentElement;
        
        // 移除所有主题类
        root.classList.remove('theme-light', 'theme-dark', 'theme-blue', 'theme-green');
        
        let actualTheme = themeName;
        
        // 处理自动主题
        if (themeName === 'auto') {
            actualTheme = this.getSystemTheme();
        }
        
        // 应用主题类
        root.classList.add(`theme-${actualTheme}`);
        
        // 应用主题颜色变量
        if (this.themes[actualTheme]) {
            const colors = this.themes[actualTheme].colors;
            Object.entries(colors).forEach(([key, value]) => {
                const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
                root.style.setProperty(`--color-${cssVar}`, value);
            });
        }
        
        // 更新meta主题色
        this.updateMetaThemeColor(actualTheme);
    }

    /**
     * 获取系统主题
     */
    getSystemTheme() {
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    /**
     * 监听系统主题变化
     */
    watchSystemTheme() {
        const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
        
        mediaQuery.addEventListener('change', () => {
            if (this.currentTheme === 'auto') {
                this.applyTheme('auto');
            }
        });
    }

    /**
     * 更新meta主题色
     */
    updateMetaThemeColor(themeName) {
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        
        const theme = this.themes[themeName] || this.themes.light;
        metaThemeColor.content = theme.colors.primary;
    }

    /**
     * 触发主题变化事件
     */
    dispatchThemeChange(themeName) {
        const event = new CustomEvent('themechange', {
            detail: { theme: themeName }
        });
        document.dispatchEvent(event);
    }

    /**
     * 获取主题颜色
     */
    getThemeColor(colorName, themeName = null) {
        const theme = themeName || this.getCurrentActualTheme();
        return this.themes[theme]?.colors[colorName] || null;
    }

    /**
     * 获取当前实际主题（处理auto）
     */
    getCurrentActualTheme() {
        if (this.currentTheme === 'auto') {
            return this.getSystemTheme();
        }
        return this.currentTheme;
    }

    /**
     * 切换到下一个主题
     */
    async nextTheme() {
        const themes = ['auto', 'light', 'dark', 'blue', 'green'];
        const currentIndex = themes.indexOf(this.currentTheme);
        const nextIndex = (currentIndex + 1) % themes.length;
        await this.setTheme(themes[nextIndex]);
    }

    /**
     * 检查是否为深色主题
     */
    isDarkTheme() {
        const actualTheme = this.getCurrentActualTheme();
        return actualTheme === 'dark';
    }

    /**
     * 获取主题配置
     */
    getThemeConfig(themeName = null) {
        const theme = themeName || this.getCurrentActualTheme();
        return this.themes[theme] || this.themes.light;
    }

    /**
     * 添加自定义主题
     */
    addCustomTheme(name, config) {
        this.themes[name] = {
            name: config.displayName || name,
            colors: config.colors
        };
    }

    /**
     * 移除自定义主题
     */
    removeCustomTheme(name) {
        if (this.themes[name] && !['light', 'dark', 'blue', 'green'].includes(name)) {
            delete this.themes[name];
            
            // 如果当前使用的是被删除的主题，切换到默认主题
            if (this.currentTheme === name) {
                this.setTheme('auto');
            }
        }
    }

    /**
     * 导出主题配置
     */
    exportTheme(themeName = null) {
        const theme = themeName || this.getCurrentActualTheme();
        return JSON.stringify(this.themes[theme], null, 2);
    }

    /**
     * 导入主题配置
     */
    importTheme(name, configJson) {
        try {
            const config = JSON.parse(configJson);
            this.addCustomTheme(name, config);
            return true;
        } catch (error) {
            console.error('导入主题失败:', error);
            return false;
        }
    }

    /**
     * 销毁主题管理器
     */
    destroy() {
        // 清理事件监听器等
        console.log('主题管理器已销毁');
    }
}

// 导出主题管理器
window.ThemeManager = ThemeManager;