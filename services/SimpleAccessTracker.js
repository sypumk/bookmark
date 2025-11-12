/**
 * 简化的访问频率跟踪器
 */
class SimpleAccessTracker {
    constructor() {
        this.accessData = new Map();
        this.storageKey = 'bookmarkAccessData';
    }

    /**
     * 初始化跟踪器
     */
    async init() {
        try {
            const result = await chrome.storage.local.get([this.storageKey]);
            if (result[this.storageKey]) {
                const data = JSON.parse(result[this.storageKey]);
                this.accessData = new Map(Object.entries(data));
            }
            console.log('访问频率跟踪器初始化完成');
        } catch (error) {
            console.error('访问频率跟踪器初始化失败:', error);
        }
    }

    /**
     * 记录书签访问
     */
    async recordAccess(url) {
        try {
            const now = Date.now();
            const existing = this.accessData.get(url) || {
                count: 0,
                firstAccess: now,
                lastAccess: now,
                recentAccesses: []
            };

            existing.count++;
            existing.lastAccess = now;
            existing.recentAccesses.push(now);

            // 只保留最近50次访问记录
            if (existing.recentAccesses.length > 50) {
                existing.recentAccesses = existing.recentAccesses.slice(-50);
            }

            this.accessData.set(url, existing);
            await this.saveData();
        } catch (error) {
            console.error('记录访问失败:', error);
        }
    }

    /**
     * 获取书签访问数据
     */
    getAccessData(url) {
        return this.accessData.get(url) || {
            count: 0,
            firstAccess: Date.now(),
            lastAccess: Date.now(),
            recentAccesses: []
        };
    }

    /**
     * 判断是否为最近访问的书签
     */
    isRecentlyAccessed(url, days = 7) {
        const data = this.getAccessData(url);
        const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
        return data.lastAccess > cutoff;
    }

    /**
     * 判断是否为常用书签
     */
    isFrequentlyUsed(url, minCount = 2) {
        const data = this.getAccessData(url);
        return data.count >= minCount;
    }

    /**
     * 获取最近访问的书签URLs
     */
    getRecentBookmarks(days = 7) {
        const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
        const recent = [];
        
        for (const [url, data] of this.accessData.entries()) {
            if (data.lastAccess > cutoff) {
                recent.push({
                    url,
                    lastAccess: data.lastAccess,
                    count: data.count
                });
            }
        }
        
        // 按最后访问时间排序
        return recent.sort((a, b) => b.lastAccess - a.lastAccess);
    }

    /**
     * 获取常用书签URLs
     */
    getFrequentBookmarks(minCount = 2) {
        const frequent = [];
        
        for (const [url, data] of this.accessData.entries()) {
            if (data.count >= minCount) {
                frequent.push({
                    url,
                    count: data.count,
                    lastAccess: data.lastAccess
                });
            }
        }
        
        // 按访问次数排序
        return frequent.sort((a, b) => b.count - a.count);
    }

    /**
     * 保存数据到存储
     */
    async saveData() {
        try {
            const dataObj = Object.fromEntries(this.accessData);
            await chrome.storage.local.set({
                [this.storageKey]: JSON.stringify(dataObj)
            });
        } catch (error) {
            console.error('保存访问数据失败:', error);
        }
    }

    /**
     * 清理过期数据
     */
    async cleanup(days = 30) {
        const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
        let cleaned = false;

        for (const [url, data] of this.accessData.entries()) {
            if (data.lastAccess < cutoff && data.count < 2) {
                this.accessData.delete(url);
                cleaned = true;
            }
        }

        if (cleaned) {
            await this.saveData();
        }
    }
}

// 导出类
window.SimpleAccessTracker = SimpleAccessTracker;