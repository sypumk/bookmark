/**
 * 外观管理器 - 统一协调所有外观相关功能
 */
class AppearanceManager {
    constructor() {
        this.themeManager = null;
        this.layoutManager = null;
        this.visualEffectsManager = null;
        this.settingsPanel = null;
        this.performanceMonitor = null;
        this.initialized = false;
        
        this.settings = {
            theme: 'auto',
            layout: 'compact',
            adaptiveLayout: true,
            animationsEnabled: true,
            showFavicons: true,
            showUrls: true,
            itemsPerPage: 20,
            performanceMonitoring: true
        };
    }

    /**
     * 初始化外观管理器
     */
    async init() {
        try {
            console.log('初始化外观管理器...');
            
            // 加载设置
            await this.loadSettings();
            
            // 初始化各个管理器
            await this.initializeManagers();
            
            // 设置事件监听
            this.setupEventListeners();
            
            // 应用初始设置
            await this.applySettings();
            
            this.initialized = true;
            console.log('外观管理器初始化完成');
            
            // 触发初始化完成事件
            this.dispatchEvent('appearanceInitialized');
            
        } catch (error) {
            console.error('外观管理器初始化失败:', error);
            throw error;
        }
    }

    /**
     * 加载设置
     */
    async loadSettings() {
        try {
            const result = await chrome.storage.sync.get(Object.keys(this.settings));
            this.settings = { ...this.settings, ...result };
            console.log('设置已加载:', this.settings);
        } catch (error) {
            console.error('加载设置失败:', error);
        }
    }

    /**
     * 初始化各个管理器
     */
    async initializeManagers() {
        // 初始化主题管理器
        this.themeManager = new ThemeManager();
        await this.themeManager.init();
        
        // 初始化布局管理器
        this.layoutManager = new LayoutManager();
        await this.layoutManager.init();
        
        // 初始化视觉效果管理器
        this.visualEffectsManager = new VisualEffectsManager();
        await this.visualEffectsManager.init();
        
        // 初始化设置面板
        this.settingsPanel = new SettingsPanel(
            this.themeManager,
            this.layoutManager,
            this.visualEffectsManager
        );
        
        // 初始化性能监控器
        if (this.settings.performanceMonitoring) {
            this.performanceMonitor = new PerformanceMonitor();
            this.performanceMonitor.startMonitoring();
        }
        
        console.log('所有管理器初始化完成');
    }

    /**
     * 设置事件监听
     */
    setupEventListeners() {
        // 监听主题变化
        document.addEventListener('themechange', (e) => {
            this.settings.theme = e.detail.theme;
            this.saveSettings();
            this.dispatchEvent('appearanceChanged', { type: 'theme', value: e.detail.theme });
        });
        
        // 监听布局变化
        document.addEventListener('layoutchange', (e) => {
            this.settings.layout = e.detail.layout;
            this.saveSettings();
            this.dispatchEvent('appearanceChanged', { type: 'layout', value: e.detail.layout });
        });
        
        // 监听设置变化
        document.addEventListener('settingchange', (e) => {
            this.settings[e.detail.setting] = e.detail.value;
            this.saveSettings();
            this.dispatchEvent('appearanceChanged', { 
                type: 'setting', 
                setting: e.detail.setting, 
                value: e.detail.value 
            });
        });
        
        // 监听性能警告
        document.addEventListener('performanceWarning', (e) => {
            console.warn('性能警告:', e.detail);
            this.handlePerformanceWarning(e.detail);
        });
        
        // 监听键盘快捷键
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    /**
     * 处理键盘快捷键
     */
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + , 打开设置
        if ((e.ctrlKey || e.metaKey) && e.key === ',') {
            e.preventDefault();
            this.openSettings();
        }
        
        // Ctrl/Cmd + Shift + T 切换主题
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'T') {
            e.preventDefault();
            this.nextTheme();
        }
        
        // Ctrl/Cmd + Shift + L 切换布局
        if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.key === 'L') {
            e.preventDefault();
            this.nextLayout();
        }
    }

    /**
     * 应用设置
     */
    async applySettings() {
        if (!this.initialized) return;
        
        try {
            // 应用主题
            await this.themeManager.setTheme(this.settings.theme);
            
            // 应用布局
            await this.layoutManager.setLayout(this.settings.layout);
            await this.layoutManager.setAdaptiveLayout(this.settings.adaptiveLayout);
            
            // 应用动画设置
            await this.visualEffectsManager.setAnimationsEnabled(this.settings.animationsEnabled);
            
            // 应用其他设置
            this.applyDisplaySettings();
            
        } catch (error) {
            console.error('应用设置失败:', error);
        }
    }

    /**
     * 应用显示设置
     */
    applyDisplaySettings() {
        const root = document.documentElement;
        
        // 网站图标显示
        if (this.settings.showFavicons) {
            root.classList.remove('hide-favicons');
        } else {
            root.classList.add('hide-favicons');
        }
        
        // URL显示
        if (this.settings.showUrls) {
            root.classList.remove('hide-urls');
        } else {
            root.classList.add('hide-urls');
        }
        
        // 每页显示数量
        root.style.setProperty('--items-per-page', this.settings.itemsPerPage);
    }

    /**
     * 保存设置
     */
    async saveSettings() {
        try {
            await chrome.storage.sync.set(this.settings);
        } catch (error) {
            console.error('保存设置失败:', error);
        }
    }

    /**
     * 获取设置
     */
    getSettings() {
        return { ...this.settings };
    }

    /**
     * 更新设置
     */
    async updateSetting(key, value) {
        if (this.settings.hasOwnProperty(key)) {
            this.settings[key] = value;
            await this.saveSettings();
            await this.applySettings();
            
            this.dispatchEvent('appearanceChanged', { 
                type: 'setting', 
                setting: key, 
                value: value 
            });
        }
    }

    /**
     * 获取主题管理器
     */
    getThemeManager() {
        return this.themeManager;
    }

    /**
     * 获取布局管理器
     */
    getLayoutManager() {
        return this.layoutManager;
    }

    /**
     * 获取视觉效果管理器
     */
    getVisualEffectsManager() {
        return this.visualEffectsManager;
    }

    /**
     * 打开设置面板
     */
    openSettings() {
        if (this.settingsPanel) {
            this.settingsPanel.open();
        }
    }

    /**
     * 关闭设置面板
     */
    closeSettings() {
        if (this.settingsPanel) {
            this.settingsPanel.close();
        }
    }

    /**
     * 切换设置面板
     */
    toggleSettings() {
        if (this.settingsPanel) {
            this.settingsPanel.toggle();
        }
    }

    /**
     * 切换到下一个主题
     */
    async nextTheme() {
        if (this.themeManager) {
            await this.themeManager.nextTheme();
        }
    }

    /**
     * 切换到下一个布局
     */
    async nextLayout() {
        const layouts = ['compact', 'grid'];
        const currentIndex = layouts.indexOf(this.settings.layout);
        const nextIndex = (currentIndex + 1) % layouts.length;
        
        if (this.layoutManager) {
            await this.layoutManager.setLayout(layouts[nextIndex]);
        }
    }

    /**
     * 重置外观设置
     */
    async resetAppearance() {
        const defaultSettings = {
            theme: 'auto',
            layout: 'compact',
            adaptiveLayout: true,
            animationsEnabled: true,
            showFavicons: true,
            showUrls: true,
            itemsPerPage: 20
        };
        
        this.settings = { ...defaultSettings };
        await this.saveSettings();
        await this.applySettings();
        
        this.dispatchEvent('appearanceReset');
    }

    /**
     * 获取外观状态
     */
    getAppearanceState() {
        return {
            theme: this.themeManager?.getCurrentTheme(),
            actualTheme: this.themeManager?.getCurrentActualTheme(),
            layout: this.layoutManager?.getCurrentLayout(),
            viewport: this.layoutManager?.getViewportSize(),
            animationsEnabled: this.visualEffectsManager?.areAnimationsEnabled(),
            settings: this.getSettings()
        };
    }

    /**
     * 导出外观配置
     */
    exportAppearanceConfig() {
        const config = {
            version: '1.0',
            timestamp: new Date().toISOString(),
            settings: this.getSettings(),
            themes: this.themeManager?.themes || {},
            layouts: this.layoutManager?.layouts || {}
        };
        
        return JSON.stringify(config, null, 2);
    }

    /**
     * 导入外观配置
     */
    async importAppearanceConfig(configJson) {
        try {
            const config = JSON.parse(configJson);
            
            if (config.settings) {
                this.settings = { ...this.settings, ...config.settings };
                await this.saveSettings();
                await this.applySettings();
            }
            
            if (config.themes && this.themeManager) {
                Object.entries(config.themes).forEach(([name, theme]) => {
                    if (!['light', 'dark', 'blue', 'green'].includes(name)) {
                        this.themeManager.addCustomTheme(name, theme);
                    }
                });
            }
            
            if (config.layouts && this.layoutManager) {
                Object.entries(config.layouts).forEach(([name, layout]) => {
                    if (!['default', 'compact', 'grid', 'list'].includes(name)) {
                        this.layoutManager.addCustomLayout(name, layout);
                    }
                });
            }
            
            this.dispatchEvent('appearanceImported');
            return true;
            
        } catch (error) {
            console.error('导入外观配置失败:', error);
            return false;
        }
    }

    /**
     * 触发事件
     */
    dispatchEvent(eventName, detail = {}) {
        const event = new CustomEvent(eventName, { detail });
        document.dispatchEvent(event);
    }

    /**
     * 获取性能统计
     */
    getPerformanceStats() {
        return {
            initialized: this.initialized,
            managersCount: [
                this.themeManager,
                this.layoutManager,
                this.visualEffectsManager,
                this.settingsPanel
            ].filter(Boolean).length,
            settingsCount: Object.keys(this.settings).length,
            memoryUsage: this.estimateMemoryUsage()
        };
    }

    /**
     * 估算内存使用
     */
    estimateMemoryUsage() {
        const settingsSize = JSON.stringify(this.settings).length;
        const managersSize = 4 * 1024; // 估算每个管理器约1KB
        return settingsSize + managersSize;
    }

    /**
     * 处理性能警告
     */
    handlePerformanceWarning(report) {
        const issues = report.health.issues;
        
        // 如果帧率过低，建议禁用动画
        if (issues.includes('低帧率 (< 30 FPS)')) {
            if (this.settings.animationsEnabled) {
                console.log('由于性能问题，建议禁用动画');
                // 可以选择自动禁用动画
                // this.updateSetting('animationsEnabled', false);
            }
        }
        
        // 如果内存使用过高，触发清理
        if (issues.includes('内存使用过高 (> 80%)')) {
            this.performMemoryCleanup();
        }
        
        // 记录性能指标
        if (this.performanceMonitor) {
            this.performanceMonitor.recordMetric('performanceWarning', issues.length, 'warnings');
        }
    }

    /**
     * 执行内存清理
     */
    performMemoryCleanup() {
        console.log('执行内存清理...');
        
        // 清理性能监控数据
        if (this.performanceMonitor) {
            this.performanceMonitor.cleanup();
        }
        
        // 清理视觉效果管理器的动画队列
        if (this.visualEffectsManager) {
            this.visualEffectsManager.stopAllAnimations();
        }
        
        // 强制垃圾回收（如果可用）
        if (window.gc) {
            window.gc();
        }
        
        console.log('内存清理完成');
    }

    /**
     * 获取性能监控器
     */
    getPerformanceMonitor() {
        return this.performanceMonitor;
    }

    /**
     * 销毁外观管理器
     */
    destroy() {
        // 销毁各个管理器
        if (this.themeManager) {
            this.themeManager.destroy();
            this.themeManager = null;
        }
        
        if (this.layoutManager) {
            this.layoutManager.destroy();
            this.layoutManager = null;
        }
        
        if (this.visualEffectsManager) {
            this.visualEffectsManager.destroy();
            this.visualEffectsManager = null;
        }
        
        if (this.settingsPanel) {
            this.settingsPanel.destroy();
            this.settingsPanel = null;
        }
        
        if (this.performanceMonitor) {
            this.performanceMonitor.destroy();
            this.performanceMonitor = null;
        }
        
        // 清理设置
        this.settings = {};
        this.initialized = false;
        
        console.log('外观管理器已销毁');
    }
}

// 导出外观管理器
window.AppearanceManager = AppearanceManager;