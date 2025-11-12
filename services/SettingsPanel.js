/**
 * 设置面板 - 提供外观和功能设置界面
 */
class SettingsPanel {
    constructor(themeManager, layoutManager, visualEffectsManager) {
        this.themeManager = themeManager;
        this.layoutManager = layoutManager;
        this.visualEffectsManager = visualEffectsManager;
        this.isOpen = false;
        this.panel = null;
        
        this.init();
    }

    /**
     * 初始化设置面板
     */
    init() {
        this.createPanel();
        this.bindEvents();
        console.log('设置面板初始化完成');
    }

    /**
     * 创建设置面板DOM
     */
    createPanel() {
        this.panel = document.createElement('div');
        this.panel.className = 'settings-panel';
        this.panel.innerHTML = `
            <div class="settings-backdrop"></div>
            <div class="settings-content">
                <header class="settings-header">
                    <h2>设置</h2>
                    <button class="btn btn-icon close-btn" id="close-settings">
                        <svg class="icon" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                            <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </button>
                </header>
                
                <div class="settings-body">
                    <!-- 外观设置 -->
                    <section class="settings-section">
                        <h3>外观</h3>
                        
                        <div class="setting-item">
                            <label for="theme-select">主题</label>
                            <select id="theme-select" class="setting-select">
                                <option value="auto">跟随系统</option>
                                <option value="light">浅色</option>
                                <option value="dark">深色</option>
                                <option value="blue">蓝色</option>
                                <option value="green">绿色</option>
                            </select>
                        </div>
                        
                        <div class="setting-item">
                            <label for="layout-select">布局模式</label>
                            <select id="layout-select" class="setting-select">
                                <option value="compact">紧凑模式</option>
                                <option value="grid">网格模式</option>
                            </select>
                        </div>
                        
                        <div class="setting-item">
                            <label class="setting-checkbox">
                                <input type="checkbox" id="adaptive-layout">
                                <span class="checkmark"></span>
                                自适应布局
                            </label>
                            <p class="setting-description">根据屏幕大小自动调整布局</p>
                        </div>
                    </section>
                    
                    <!-- 动画设置 -->
                    <section class="settings-section">
                        <h3>动画效果</h3>
                        
                        <div class="setting-item">
                            <label class="setting-checkbox">
                                <input type="checkbox" id="animations-enabled">
                                <span class="checkmark"></span>
                                启用动画
                            </label>
                            <p class="setting-description">开启界面动画和过渡效果</p>
                        </div>
                    </section>
                    
                    <!-- 功能设置 -->
                    <section class="settings-section">
                        <h3>功能</h3>
                        
                        <div class="setting-item">
                            <label class="setting-checkbox">
                                <input type="checkbox" id="show-favicons">
                                <span class="checkmark"></span>
                                显示网站图标
                            </label>
                        </div>
                        
                        <div class="setting-item">
                            <label class="setting-checkbox">
                                <input type="checkbox" id="show-urls">
                                <span class="checkmark"></span>
                                显示网址
                            </label>
                        </div>
                        
                        <div class="setting-item">
                            <label for="items-per-page">每页显示数量</label>
                            <select id="items-per-page" class="setting-select">
                                <option value="10">10</option>
                                <option value="20">20</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </select>
                        </div>
                    </section>
                    
                    <!-- 高级设置 -->
                    <section class="settings-section">
                        <h3>高级</h3>
                        
                        <div class="setting-item">
                            <button class="btn btn-secondary" id="reset-settings">
                                重置所有设置
                            </button>
                        </div>
                        
                        <div class="setting-item">
                            <button class="btn btn-secondary" id="export-settings">
                                导出设置
                            </button>
                            <button class="btn btn-secondary" id="import-settings">
                                导入设置
                            </button>
                        </div>
                    </section>
                </div>
            </div>
        `;
        
        document.body.appendChild(this.panel);
    }

    /**
     * 绑定事件
     */
    bindEvents() {
        // 关闭按钮
        this.panel.querySelector('#close-settings').addEventListener('click', () => {
            this.close();
        });
        
        // 背景点击关闭
        this.panel.querySelector('.settings-backdrop').addEventListener('click', () => {
            this.close();
        });
        
        // 主题选择
        this.panel.querySelector('#theme-select').addEventListener('change', (e) => {
            this.themeManager.setTheme(e.target.value);
        });
        
        // 布局选择
        this.panel.querySelector('#layout-select').addEventListener('change', (e) => {
            this.layoutManager.setLayout(e.target.value);
        });
        
        // 自适应布局
        this.panel.querySelector('#adaptive-layout').addEventListener('change', (e) => {
            this.layoutManager.setAdaptiveLayout(e.target.checked);
        });
        
        // 动画开关
        this.panel.querySelector('#animations-enabled').addEventListener('change', (e) => {
            this.visualEffectsManager.setAnimationsEnabled(e.target.checked);
        });
        
        // 其他设置
        this.bindOtherSettings();
        
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.isOpen) {
                this.close();
            }
        });
    }

    /**
     * 绑定其他设置事件
     */
    bindOtherSettings() {
        // 显示网站图标
        this.panel.querySelector('#show-favicons').addEventListener('change', async (e) => {
            await chrome.storage.sync.set({ showFavicons: e.target.checked });
            this.dispatchSettingChange('showFavicons', e.target.checked);
        });
        
        // 显示网址
        this.panel.querySelector('#show-urls').addEventListener('change', async (e) => {
            await chrome.storage.sync.set({ showUrls: e.target.checked });
            this.dispatchSettingChange('showUrls', e.target.checked);
        });
        
        // 每页显示数量
        this.panel.querySelector('#items-per-page').addEventListener('change', async (e) => {
            await chrome.storage.sync.set({ itemsPerPage: parseInt(e.target.value) });
            this.dispatchSettingChange('itemsPerPage', parseInt(e.target.value));
        });
        
        // 重置设置
        this.panel.querySelector('#reset-settings').addEventListener('click', () => {
            this.resetSettings();
        });
        
        // 导出设置
        this.panel.querySelector('#export-settings').addEventListener('click', () => {
            this.exportSettings();
        });
        
        // 导入设置
        this.panel.querySelector('#import-settings').addEventListener('click', () => {
            this.importSettings();
        });
    }

    /**
     * 打开设置面板
     */
    async open() {
        if (this.isOpen) return;
        
        this.isOpen = true;
        
        // 加载当前设置
        await this.loadCurrentSettings();
        
        // 显示面板
        this.panel.classList.add('show');
        document.body.classList.add('settings-open');
        
        // 动画效果
        if (this.visualEffectsManager.areAnimationsEnabled()) {
            this.visualEffectsManager.fadeIn(this.panel.querySelector('.settings-backdrop'));
            this.visualEffectsManager.scale(this.panel.querySelector('.settings-content'), 0.9, 1);
        }
        
        // 焦点管理
        this.panel.querySelector('#theme-select').focus();
    }

    /**
     * 关闭设置面板
     */
    async close() {
        if (!this.isOpen) return;
        
        this.isOpen = false;
        
        // 动画效果
        if (this.visualEffectsManager.areAnimationsEnabled()) {
            await Promise.all([
                this.visualEffectsManager.fadeOut(this.panel.querySelector('.settings-backdrop')),
                this.visualEffectsManager.scale(this.panel.querySelector('.settings-content'), 1, 0.9)
            ]);
        }
        
        // 隐藏面板
        this.panel.classList.remove('show');
        document.body.classList.remove('settings-open');
    }

    /**
     * 加载当前设置
     */
    async loadCurrentSettings() {
        try {
            const result = await chrome.storage.sync.get([
                'theme', 'layout', 'adaptiveLayout', 'animationsEnabled',
                'showFavicons', 'showUrls', 'itemsPerPage'
            ]);
            
            // 设置表单值
            this.panel.querySelector('#theme-select').value = result.theme || 'auto';
            this.panel.querySelector('#layout-select').value = result.layout || 'compact';
            this.panel.querySelector('#adaptive-layout').checked = result.adaptiveLayout !== false;
            this.panel.querySelector('#animations-enabled').checked = result.animationsEnabled !== false;
            this.panel.querySelector('#show-favicons').checked = result.showFavicons !== false;
            this.panel.querySelector('#show-urls').checked = result.showUrls !== false;
            this.panel.querySelector('#items-per-page').value = result.itemsPerPage || 20;
            
        } catch (error) {
            console.error('加载设置失败:', error);
        }
    }

    /**
     * 重置所有设置
     */
    async resetSettings() {
        if (!confirm('确定要重置所有设置吗？此操作不可撤销。')) {
            return;
        }
        
        try {
            // 清除存储的设置
            await chrome.storage.sync.clear();
            
            // 重置管理器
            await this.themeManager.setTheme('auto');
            await this.layoutManager.setLayout('compact');
            await this.visualEffectsManager.setAnimationsEnabled(true);
            
            // 重新加载设置
            await this.loadCurrentSettings();
            
            // 显示成功消息
            this.showMessage('设置已重置', 'success');
            
        } catch (error) {
            console.error('重置设置失败:', error);
            this.showMessage('重置失败', 'error');
        }
    }

    /**
     * 导出设置
     */
    async exportSettings() {
        try {
            const settings = await chrome.storage.sync.get();
            const blob = new Blob([JSON.stringify(settings, null, 2)], {
                type: 'application/json'
            });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'bookmark-manager-settings.json';
            a.click();
            
            URL.revokeObjectURL(url);
            this.showMessage('设置已导出', 'success');
            
        } catch (error) {
            console.error('导出设置失败:', error);
            this.showMessage('导出失败', 'error');
        }
    }

    /**
     * 导入设置
     */
    importSettings() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        
        input.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            
            try {
                const text = await file.text();
                const settings = JSON.parse(text);
                
                // 验证设置格式
                if (typeof settings !== 'object') {
                    throw new Error('无效的设置文件格式');
                }
                
                // 导入设置
                await chrome.storage.sync.set(settings);
                
                // 应用设置
                if (settings.theme) await this.themeManager.setTheme(settings.theme);
                if (settings.layout) await this.layoutManager.setLayout(settings.layout);
                if (settings.animationsEnabled !== undefined) {
                    await this.visualEffectsManager.setAnimationsEnabled(settings.animationsEnabled);
                }
                
                // 重新加载设置
                await this.loadCurrentSettings();
                
                this.showMessage('设置已导入', 'success');
                
            } catch (error) {
                console.error('导入设置失败:', error);
                this.showMessage('导入失败：' + error.message, 'error');
            }
        });
        
        input.click();
    }

    /**
     * 显示消息
     */
    showMessage(text, type = 'info') {
        const message = document.createElement('div');
        message.className = `settings-message ${type}`;
        message.textContent = text;
        
        this.panel.querySelector('.settings-header').appendChild(message);
        
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 3000);
    }

    /**
     * 触发设置变化事件
     */
    dispatchSettingChange(setting, value) {
        const event = new CustomEvent('settingchange', {
            detail: { setting, value }
        });
        document.dispatchEvent(event);
    }

    /**
     * 切换面板显示状态
     */
    toggle() {
        if (this.isOpen) {
            this.close();
        } else {
            this.open();
        }
    }

    /**
     * 销毁设置面板
     */
    destroy() {
        if (this.panel && this.panel.parentNode) {
            this.panel.parentNode.removeChild(this.panel);
        }
        console.log('设置面板已销毁');
    }
}

// 导出设置面板
window.SettingsPanel = SettingsPanel;