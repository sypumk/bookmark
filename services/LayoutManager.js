/**
 * 布局管理器 - 统一管理界面布局和响应式设计
 */
class LayoutManager {
    constructor() {
        this.currentLayout = 'compact';
        this.viewportSize = 'desktop';
        this.layouts = {
            compact: {
                name: '紧凑模式',
                columns: 1,
                itemsPerRow: 1,
                spacing: 'tight'
            },
            grid: {
                name: '网格模式',
                columns: 3,
                itemsPerRow: 3,
                spacing: 'normal'
            }
        };
        
        this.breakpoints = {
            mobile: 480,
            tablet: 768,
            desktop: 1024
        };
        
        this.init();
    }

    /**
     * 初始化布局管理器
     */
    async init() {
        try {
            // 从存储中加载布局设置
            const result = await chrome.storage.sync.get(['layout', 'adaptiveLayout']);
            this.currentLayout = result.layout || 'compact';
            this.adaptiveLayout = result.adaptiveLayout !== false;
            
            // 检测当前视口大小
            this.detectViewportSize();
            
            // 应用布局
            this.applyLayout(this.currentLayout);
            
            // 监听窗口大小变化
            this.watchViewportChanges();
            
            console.log('布局管理器初始化完成');
        } catch (error) {
            console.error('布局管理器初始化失败:', error);
        }
    }

    /**
     * 检测视口大小
     */
    detectViewportSize() {
        const width = window.innerWidth;
        
        if (width <= this.breakpoints.mobile) {
            this.viewportSize = 'mobile';
        } else if (width <= this.breakpoints.tablet) {
            this.viewportSize = 'tablet';
        } else {
            this.viewportSize = 'desktop';
        }
    }

    /**
     * 监听视口变化
     */
    watchViewportChanges() {
        let resizeTimer;
        
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => {
                const oldSize = this.viewportSize;
                this.detectViewportSize();
                
                if (oldSize !== this.viewportSize && this.adaptiveLayout) {
                    this.applyResponsiveLayout();
                }
            }, 150);
        });
    }

    /**
     * 设置布局
     */
    async setLayout(layoutName) {
        try {
            this.currentLayout = layoutName;
            
            // 保存到存储
            await chrome.storage.sync.set({ layout: layoutName });
            
            // 应用布局
            this.applyLayout(layoutName);
            
            // 触发布局变化事件
            this.dispatchLayoutChange(layoutName);
            
            console.log('布局已切换到:', layoutName);
        } catch (error) {
            console.error('设置布局失败:', error);
        }
    }

    /**
     * 应用布局
     */
    applyLayout(layoutName) {
        const layout = this.layouts[layoutName] || this.layouts.compact;
        const root = document.documentElement;
        const bookmarkList = document.getElementById('bookmark-list');
        
        // 移除所有布局类
        root.classList.remove('layout-compact', 'layout-grid');
        
        // 应用新布局类
        root.classList.add(`layout-${layoutName}`);
        
        // 设置CSS变量
        root.style.setProperty('--layout-columns', layout.columns);
        root.style.setProperty('--layout-items-per-row', layout.itemsPerRow);
        
        // 设置间距
        const spacingMap = {
            tight: '4px',
            normal: '8px',
            relaxed: '16px'
        };
        root.style.setProperty('--layout-spacing', spacingMap[layout.spacing] || spacingMap.normal);
        
        // 更新书签列表样式
        if (bookmarkList) {
            this.updateBookmarkListLayout(bookmarkList, layout);
        }
    }

    /**
     * 更新书签列表布局
     */
    updateBookmarkListLayout(bookmarkList, layout) {
        // 清除现有样式，让CSS类来控制布局
        bookmarkList.style.display = '';
        bookmarkList.style.gridTemplateColumns = '';
        bookmarkList.style.gap = '';
        bookmarkList.style.flexDirection = '';
        
        // 不再通过JS设置样式，完全依赖CSS类
        // CSS中已经定义了 .layout-grid .bookmark-list 的样式
    }

    /**
     * 应用响应式布局
     */
    applyResponsiveLayout() {
        const root = document.documentElement;
        
        // 移除所有视口类
        root.classList.remove('viewport-mobile', 'viewport-tablet', 'viewport-desktop');
        
        // 添加当前视口类
        root.classList.add(`viewport-${this.viewportSize}`);
        
        // 根据视口大小调整布局
        if (this.viewportSize === 'mobile') {
            // 移动端强制使用列表布局
            this.applyMobileLayout();
        } else if (this.viewportSize === 'tablet') {
            // 平板端适中布局
            this.applyTabletLayout();
        } else {
            // 桌面端使用用户选择的布局
            this.applyLayout(this.currentLayout);
        }
    }

    /**
     * 应用移动端布局
     */
    applyMobileLayout() {
        // 不再直接设置样式，让CSS的viewport类和响应式规则处理
        // CSS中已经定义了 .viewport-mobile 的样式
    }

    /**
     * 应用平板端布局
     */
    applyTabletLayout() {
        // 不再直接设置样式，让CSS的viewport类和响应式规则处理
        // CSS中已经定义了 .viewport-tablet 的样式
    }

    /**
     * 获取当前布局
     */
    getCurrentLayout() {
        return this.currentLayout;
    }

    /**
     * 获取可用布局
     */
    getAvailableLayouts() {
        return Object.keys(this.layouts).map(key => ({
            key,
            name: this.layouts[key].name
        }));
    }

    /**
     * 获取视口大小
     */
    getViewportSize() {
        return this.viewportSize;
    }

    /**
     * 设置自适应布局
     */
    async setAdaptiveLayout(enabled) {
        this.adaptiveLayout = enabled;
        await chrome.storage.sync.set({ adaptiveLayout: enabled });
        
        if (enabled) {
            this.applyResponsiveLayout();
        } else {
            this.applyLayout(this.currentLayout);
        }
    }

    /**
     * 计算最佳列数
     */
    calculateOptimalColumns(containerWidth, itemMinWidth = 200) {
        const availableWidth = containerWidth - 32; // 减去padding
        const columns = Math.floor(availableWidth / itemMinWidth);
        return Math.max(1, Math.min(columns, 4)); // 限制在1-4列之间
    }

    /**
     * 动态调整网格布局
     */
    adjustGridLayout() {
        // 不再动态调整，让CSS响应式规则处理
        // CSS中已经定义了不同视口大小的网格列数
    }

    /**
     * 获取布局配置
     */
    getLayoutConfig(layoutName = null) {
        const layout = layoutName || this.currentLayout;
        return this.layouts[layout] || this.layouts.compact;
    }

    /**
     * 添加自定义布局
     */
    addCustomLayout(name, config) {
        this.layouts[name] = {
            name: config.displayName || name,
            columns: config.columns || 1,
            itemsPerRow: config.itemsPerRow || 1,
            spacing: config.spacing || 'normal'
        };
    }

    /**
     * 移除自定义布局
     */
    removeCustomLayout(name) {
        if (this.layouts[name] && !['compact', 'grid'].includes(name)) {
            delete this.layouts[name];
            
            // 如果当前使用的是被删除的布局，切换到紧凑模式
            if (this.currentLayout === name) {
                this.setLayout('compact');
            }
        }
    }

    /**
     * 触发布局变化事件
     */
    dispatchLayoutChange(layoutName) {
        const event = new CustomEvent('layoutchange', {
            detail: { layout: layoutName, viewport: this.viewportSize }
        });
        document.dispatchEvent(event);
    }

    /**
     * 获取元素的最佳尺寸
     */
    getOptimalSize(element, containerWidth) {
        const layout = this.getLayoutConfig();
        const columns = layout.columns;
        const spacing = parseInt(getComputedStyle(document.documentElement)
            .getPropertyValue('--layout-spacing')) || 8;
        
        const availableWidth = containerWidth - (spacing * (columns - 1));
        const itemWidth = availableWidth / columns;
        
        return {
            width: Math.floor(itemWidth),
            height: 'auto'
        };
    }

    /**
     * 重新计算布局
     */
    recalculateLayout() {
        if (this.currentLayout === 'grid') {
            this.adjustGridLayout();
        }
        
        // 触发重新布局事件
        this.dispatchLayoutChange(this.currentLayout);
    }

    /**
     * 销毁布局管理器
     */
    destroy() {
        // 清理事件监听器
        window.removeEventListener('resize', this.watchViewportChanges);
        
        console.log('布局管理器已销毁');
    }
}

// 导出布局管理器
window.LayoutManager = LayoutManager;