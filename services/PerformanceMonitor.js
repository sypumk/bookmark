/**
 * 性能监控器 - 监控外观系统的性能表现
 */
class PerformanceMonitor {
    constructor() {
        this.metrics = {
            renderTime: [],
            animationFrames: 0,
            memoryUsage: [],
            themeChanges: 0,
            layoutChanges: 0,
            lastUpdate: Date.now()
        };
        
        this.observers = [];
        this.isMonitoring = false;
        this.reportInterval = null;
    }

    /**
     * 开始监控
     */
    startMonitoring() {
        if (this.isMonitoring) return;
        
        this.isMonitoring = true;
        console.log('性能监控已启动');
        
        // 监控渲染性能
        this.monitorRenderPerformance();
        
        // 监控内存使用
        this.monitorMemoryUsage();
        
        // 监控DOM变化
        this.monitorDOMChanges();
        
        // 监控动画性能
        this.monitorAnimationPerformance();
        
        // 定期生成报告
        this.reportInterval = setInterval(() => {
            this.generateReport();
        }, 30000); // 每30秒生成一次报告
    }

    /**
     * 停止监控
     */
    stopMonitoring() {
        if (!this.isMonitoring) return;
        
        this.isMonitoring = false;
        
        // 清理观察器
        this.observers.forEach(observer => {
            if (observer.disconnect) {
                observer.disconnect();
            }
        });
        this.observers = [];
        
        // 清理定时器
        if (this.reportInterval) {
            clearInterval(this.reportInterval);
            this.reportInterval = null;
        }
        
        console.log('性能监控已停止');
    }

    /**
     * 监控渲染性能
     */
    monitorRenderPerformance() {
        const observer = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            entries.forEach(entry => {
                if (entry.entryType === 'paint') {
                    this.metrics.renderTime.push({
                        type: entry.name,
                        time: entry.startTime,
                        timestamp: Date.now()
                    });
                }
            });
        });
        
        try {
            observer.observe({ entryTypes: ['paint', 'measure'] });
            this.observers.push(observer);
        } catch (error) {
            console.warn('无法监控渲染性能:', error);
        }
    }

    /**
     * 监控内存使用
     */
    monitorMemoryUsage() {
        const checkMemory = () => {
            if (performance.memory) {
                this.metrics.memoryUsage.push({
                    used: performance.memory.usedJSHeapSize,
                    total: performance.memory.totalJSHeapSize,
                    limit: performance.memory.jsHeapSizeLimit,
                    timestamp: Date.now()
                });
                
                // 只保留最近100个记录
                if (this.metrics.memoryUsage.length > 100) {
                    this.metrics.memoryUsage.shift();
                }
            }
        };
        
        // 立即检查一次
        checkMemory();
        
        // 每5秒检查一次
        const memoryInterval = setInterval(checkMemory, 5000);
        this.observers.push({ disconnect: () => clearInterval(memoryInterval) });
    }

    /**
     * 监控DOM变化
     */
    monitorDOMChanges() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach(mutation => {
                if (mutation.type === 'attributes') {
                    const target = mutation.target;
                    const attributeName = mutation.attributeName;
                    
                    // 监控主题变化
                    if (attributeName === 'class' && target === document.documentElement) {
                        const classList = target.classList;
                        if (Array.from(classList).some(cls => cls.startsWith('theme-'))) {
                            this.metrics.themeChanges++;
                        }
                        if (Array.from(classList).some(cls => cls.startsWith('layout-'))) {
                            this.metrics.layoutChanges++;
                        }
                    }
                }
            });
        });
        
        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class', 'style']
        });
        
        this.observers.push(observer);
    }

    /**
     * 监控动画性能
     */
    monitorAnimationPerformance() {
        let lastTime = performance.now();
        let frameCount = 0;
        
        const countFrames = (currentTime) => {
            frameCount++;
            
            // 每秒统计一次帧率
            if (currentTime - lastTime >= 1000) {
                this.metrics.animationFrames = frameCount;
                frameCount = 0;
                lastTime = currentTime;
            }
            
            if (this.isMonitoring) {
                requestAnimationFrame(countFrames);
            }
        };
        
        requestAnimationFrame(countFrames);
    }

    /**
     * 记录自定义指标
     */
    recordMetric(name, value, category = 'custom') {
        if (!this.metrics[category]) {
            this.metrics[category] = [];
        }
        
        this.metrics[category].push({
            name,
            value,
            timestamp: Date.now()
        });
    }

    /**
     * 记录时间指标
     */
    recordTiming(name, startTime, endTime = performance.now()) {
        const duration = endTime - startTime;
        this.recordMetric(name, duration, 'timing');
    }

    /**
     * 开始计时
     */
    startTiming(name) {
        const startTime = performance.now();
        return {
            end: () => this.recordTiming(name, startTime)
        };
    }

    /**
     * 获取当前性能指标
     */
    getCurrentMetrics() {
        const now = Date.now();
        const timeSinceLastUpdate = now - this.metrics.lastUpdate;
        
        return {
            ...this.metrics,
            timeSinceLastUpdate,
            fps: this.metrics.animationFrames,
            averageRenderTime: this.calculateAverageRenderTime(),
            memoryTrend: this.calculateMemoryTrend(),
            isHealthy: this.assessHealth()
        };
    }

    /**
     * 计算平均渲染时间
     */
    calculateAverageRenderTime() {
        const recentRenders = this.metrics.renderTime.slice(-10);
        if (recentRenders.length === 0) return 0;
        
        const total = recentRenders.reduce((sum, render) => sum + render.time, 0);
        return total / recentRenders.length;
    }

    /**
     * 计算内存趋势
     */
    calculateMemoryTrend() {
        const recentMemory = this.metrics.memoryUsage.slice(-10);
        if (recentMemory.length < 2) return 'stable';
        
        const first = recentMemory[0].used;
        const last = recentMemory[recentMemory.length - 1].used;
        const change = (last - first) / first;
        
        if (change > 0.1) return 'increasing';
        if (change < -0.1) return 'decreasing';
        return 'stable';
    }

    /**
     * 评估系统健康状况
     */
    assessHealth() {
        const metrics = this.getCurrentMetrics();
        
        // 检查帧率
        if (metrics.fps < 30) return false;
        
        // 检查内存使用
        const latestMemory = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1];
        if (latestMemory && latestMemory.used > latestMemory.limit * 0.8) return false;
        
        // 检查渲染时间
        if (metrics.averageRenderTime > 16) return false; // 超过16ms可能影响60fps
        
        return true;
    }

    /**
     * 生成性能报告
     */
    generateReport() {
        const metrics = this.getCurrentMetrics();
        
        const report = {
            timestamp: new Date().toISOString(),
            performance: {
                fps: metrics.fps,
                averageRenderTime: Math.round(metrics.averageRenderTime * 100) / 100,
                memoryUsage: this.getLatestMemoryUsage(),
                memoryTrend: metrics.memoryTrend
            },
            activity: {
                themeChanges: metrics.themeChanges,
                layoutChanges: metrics.layoutChanges
            },
            health: {
                status: metrics.isHealthy ? 'healthy' : 'warning',
                issues: this.identifyIssues(metrics)
            }
        };
        
        console.log('性能报告:', report);
        
        // 如果有性能问题，发出警告
        if (!metrics.isHealthy) {
            console.warn('检测到性能问题:', report.health.issues);
            this.dispatchPerformanceWarning(report);
        }
        
        return report;
    }

    /**
     * 获取最新内存使用情况
     */
    getLatestMemoryUsage() {
        const latest = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1];
        if (!latest) return null;
        
        return {
            used: Math.round(latest.used / 1024 / 1024 * 100) / 100, // MB
            total: Math.round(latest.total / 1024 / 1024 * 100) / 100, // MB
            percentage: Math.round(latest.used / latest.total * 100)
        };
    }

    /**
     * 识别性能问题
     */
    identifyIssues(metrics) {
        const issues = [];
        
        if (metrics.fps < 30) {
            issues.push('低帧率 (< 30 FPS)');
        }
        
        if (metrics.averageRenderTime > 16) {
            issues.push('渲染时间过长 (> 16ms)');
        }
        
        if (metrics.memoryTrend === 'increasing') {
            issues.push('内存使用持续增长');
        }
        
        const latestMemory = this.metrics.memoryUsage[this.metrics.memoryUsage.length - 1];
        if (latestMemory && latestMemory.used > latestMemory.limit * 0.8) {
            issues.push('内存使用过高 (> 80%)');
        }
        
        return issues;
    }

    /**
     * 发出性能警告事件
     */
    dispatchPerformanceWarning(report) {
        const event = new CustomEvent('performanceWarning', {
            detail: report
        });
        document.dispatchEvent(event);
    }

    /**
     * 优化建议
     */
    getOptimizationSuggestions() {
        const metrics = this.getCurrentMetrics();
        const suggestions = [];
        
        if (metrics.fps < 45) {
            suggestions.push('考虑禁用动画以提高性能');
        }
        
        if (metrics.memoryTrend === 'increasing') {
            suggestions.push('检查是否有内存泄漏');
        }
        
        if (metrics.themeChanges > 10) {
            suggestions.push('频繁的主题切换可能影响性能');
        }
        
        if (metrics.layoutChanges > 5) {
            suggestions.push('频繁的布局变化可能影响性能');
        }
        
        return suggestions;
    }

    /**
     * 清理旧数据
     */
    cleanup() {
        const now = Date.now();
        const maxAge = 5 * 60 * 1000; // 5分钟
        
        // 清理渲染时间数据
        this.metrics.renderTime = this.metrics.renderTime.filter(
            item => now - item.timestamp < maxAge
        );
        
        // 清理内存使用数据
        this.metrics.memoryUsage = this.metrics.memoryUsage.filter(
            item => now - item.timestamp < maxAge
        );
        
        // 清理自定义指标
        Object.keys(this.metrics).forEach(key => {
            if (Array.isArray(this.metrics[key])) {
                this.metrics[key] = this.metrics[key].filter(
                    item => !item.timestamp || now - item.timestamp < maxAge
                );
            }
        });
    }

    /**
     * 导出性能数据
     */
    exportData() {
        return {
            metrics: this.metrics,
            report: this.generateReport(),
            suggestions: this.getOptimizationSuggestions(),
            exportTime: new Date().toISOString()
        };
    }

    /**
     * 销毁监控器
     */
    destroy() {
        this.stopMonitoring();
        this.metrics = {};
        console.log('性能监控器已销毁');
    }
}

// 导出性能监控器
window.PerformanceMonitor = PerformanceMonitor;