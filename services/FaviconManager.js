/**
 * FaviconManager - Favicon管理系统
 * 实现多源Favicon获取策略、图标缓存和备选图标生成
 */

/**
 * 备选图标生成器
 */
class FallbackIconGenerator {
  constructor() {
    // 预定义的颜色方案
    this.colorSchemes = [
      { bg: '#4285f4', text: '#ffffff' }, // Google Blue
      { bg: '#ea4335', text: '#ffffff' }, // Google Red
      { bg: '#34a853', text: '#ffffff' }, // Google Green
      { bg: '#fbbc05', text: '#000000' }, // Google Yellow
      { bg: '#ff6d01', text: '#ffffff' }, // Orange
      { bg: '#9c27b0', text: '#ffffff' }, // Purple
      { bg: '#00bcd4', text: '#ffffff' }, // Cyan
      { bg: '#795548', text: '#ffffff' }, // Brown
      { bg: '#607d8b', text: '#ffffff' }, // Blue Grey
      { bg: '#e91e63', text: '#ffffff' }, // Pink
    ];

    // 中文常用字符的简化映射
    this.chineseCharMap = new Map([
      ['百', 'B'], ['度', 'D'], ['腾', 'T'], ['讯', 'X'], ['阿', 'A'], ['里', 'L'],
      ['京', 'J'], ['东', 'D'], ['淘', 'T'], ['宝', 'B'], ['微', 'W'], ['博', 'B'],
      ['知', 'Z'], ['乎', 'H'], ['哔', 'B'], ['哩', 'L'], ['网', 'W'], ['易', 'Y'],
      ['搜', 'S'], ['狐', 'H'], ['新', 'X'], ['浪', 'L'], ['优', 'Y'], ['酷', 'K'],
      ['爱', 'A'], ['奇', 'Q'], ['艺', 'Y'], ['豆', 'D'], ['瓣', 'B'], ['简', 'J'],
      ['书', 'S'], ['掘', 'J'], ['金', 'J'], ['码', 'M'], ['云', 'Y'], ['开', 'K'],
      ['源', 'Y'], ['中', 'Z'], ['国', 'G'], ['移', 'Y'], ['动', 'D'], ['联', 'L'],
      ['通', 'T'], ['电', 'D'], ['信', 'X'], ['华', 'H'], ['为', 'W'], ['小', 'X'],
      ['米', 'M'], ['魅', 'M'], ['族', 'Z'], ['一', 'Y'], ['加', 'J'], ['锤', 'C'],
      ['子', 'Z'], ['科', 'K'], ['技', 'J'], ['有', 'Y'], ['限', 'X'], ['公', 'G'],
      ['司', 'S'], ['集', 'J'], ['团', 'T'], ['股', 'G'], ['份', 'F']
    ]);
  }

  /**
   * 生成域名首字母图标
   * @param {string} domain - 域名
   * @param {number} size - 图标大小
   * @returns {string} Base64编码的SVG图标
   */
  generateDomainIcon(domain, size = 32) {
    if (!domain) {
      return this.generateDefaultIcon(size);
    }

    const letter = this.extractFirstLetter(domain);
    const colorScheme = this.getColorScheme(domain);
    
    return this.createSVGIcon(letter, colorScheme, size);
  }

  /**
   * 提取域名首字母
   * @param {string} domain - 域名
   * @returns {string} 首字母
   */
  extractFirstLetter(domain) {
    // 移除www前缀
    let cleanDomain = domain.replace(/^www\./, '');
    
    // 获取主域名部分
    const parts = cleanDomain.split('.');
    const mainDomain = parts[0] || cleanDomain;
    
    if (mainDomain.length === 0) {
      return '?';
    }

    const firstChar = mainDomain.charAt(0).toUpperCase();
    
    // 如果是中文字符，尝试映射到英文
    if (this.chineseCharMap.has(firstChar)) {
      return this.chineseCharMap.get(firstChar);
    }
    
    // 如果是其他非英文字符，使用默认
    if (!firstChar.match(/[A-Z0-9]/)) {
      return '#';
    }
    
    return firstChar;
  }

  /**
   * 根据域名获取颜色方案
   * @param {string} domain - 域名
   * @returns {Object} 颜色方案
   */
  getColorScheme(domain) {
    // 使用域名的哈希值来确定颜色
    let hash = 0;
    for (let i = 0; i < domain.length; i++) {
      const char = domain.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // 转换为32位整数
    }
    
    const index = Math.abs(hash) % this.colorSchemes.length;
    return this.colorSchemes[index];
  }

  /**
   * 创建SVG图标
   * @param {string} letter - 字母
   * @param {Object} colorScheme - 颜色方案
   * @param {number} size - 大小
   * @returns {string} Base64编码的SVG
   */
  createSVGIcon(letter, colorScheme, size) {
    const fontSize = Math.floor(size * 0.6);
    const svg = `
      <svg width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">
        <rect width="${size}" height="${size}" fill="${colorScheme.bg}" rx="${size * 0.15}"/>
        <text x="50%" y="50%" font-family="Arial, sans-serif" font-size="${fontSize}" 
              font-weight="bold" fill="${colorScheme.text}" text-anchor="middle" 
              dominant-baseline="central">${letter}</text>
      </svg>
    `;
    
    return 'data:image/svg+xml;base64,' + btoa(svg);
  }

  /**
   * 生成默认图标
   * @param {number} size - 大小
   * @returns {string} Base64编码的SVG
   */
  generateDefaultIcon(size = 32) {
    return this.createSVGIcon('?', { bg: '#9e9e9e', text: '#ffffff' }, size);
  }

  /**
   * 生成品牌特定图标
   * @param {string} domain - 域名
   * @param {number} size - 大小
   * @returns {string|null} 特定品牌图标或null
   */
  generateBrandIcon(domain, size = 32) {
    const brandIcons = {
      'github.com': () => this.createSVGIcon('G', { bg: '#24292e', text: '#ffffff' }, size),
      'google.com': () => this.createSVGIcon('G', { bg: '#4285f4', text: '#ffffff' }, size),
      'baidu.com': () => this.createSVGIcon('百', { bg: '#2932e1', text: '#ffffff' }, size),
      'zhihu.com': () => this.createSVGIcon('知', { bg: '#0084ff', text: '#ffffff' }, size),
      'weibo.com': () => this.createSVGIcon('微', { bg: '#e6162d', text: '#ffffff' }, size),
      'bilibili.com': () => this.createSVGIcon('B', { bg: '#fb7299', text: '#ffffff' }, size),
      'taobao.com': () => this.createSVGIcon('淘', { bg: '#ff4400', text: '#ffffff' }, size),
      'jd.com': () => this.createSVGIcon('京', { bg: '#e1251b', text: '#ffffff' }, size),
    };

    const generator = brandIcons[domain];
    return generator ? generator() : null;
  }
}

/**
 * Favicon缓存管理器
 */
class FaviconCache {
  constructor() {
    this.cache = new Map();
    this.cacheExpiry = 7 * 24 * 60 * 60 * 1000; // 7天过期
    this.maxCacheSize = 1000; // 最大缓存数量
    this.storageKey = 'favicon_cache';
    
    this.loadFromStorage();
  }

  /**
   * 获取缓存的Favicon
   * @param {string} url - URL
   * @returns {string|null} 缓存的Favicon或null
   */
  get(url) {
    const cached = this.cache.get(url);
    
    if (!cached) {
      return null;
    }

    // 检查是否过期
    if (Date.now() - cached.timestamp > this.cacheExpiry) {
      this.cache.delete(url);
      return null;
    }

    return cached.favicon;
  }

  /**
   * 设置Favicon缓存
   * @param {string} url - URL
   * @param {string} favicon - Favicon数据
   */
  set(url, favicon) {
    // 如果缓存已满，删除最旧的条目
    if (this.cache.size >= this.maxCacheSize) {
      this.evictOldest();
    }

    this.cache.set(url, {
      favicon,
      timestamp: Date.now()
    });

    // 异步保存到存储
    this.debouncedSave();
  }

  /**
   * 删除最旧的缓存条目
   */
  evictOldest() {
    let oldestKey = null;
    let oldestTime = Date.now();

    for (const [key, value] of this.cache) {
      if (value.timestamp < oldestTime) {
        oldestTime = value.timestamp;
        oldestKey = key;
      }
    }

    if (oldestKey) {
      this.cache.delete(oldestKey);
    }
  }

  /**
   * 清理过期缓存
   */
  cleanup() {
    const now = Date.now();
    const toDelete = [];

    for (const [key, value] of this.cache) {
      if (now - value.timestamp > this.cacheExpiry) {
        toDelete.push(key);
      }
    }

    toDelete.forEach(key => this.cache.delete(key));
    
    if (toDelete.length > 0) {
      console.log(`清理了 ${toDelete.length} 个过期的Favicon缓存`);
      this.saveToStorage();
    }
  }

  /**
   * 从本地存储加载缓存
   */
  loadFromStorage() {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (!stored) return;

      const data = JSON.parse(stored);
      this.cache.clear();

      for (const [url, cacheData] of Object.entries(data)) {
        this.cache.set(url, cacheData);
      }

      console.log(`加载了 ${this.cache.size} 个Favicon缓存`);
      
      // 启动时清理一次过期缓存
      this.cleanup();
    } catch (error) {
      console.error('加载Favicon缓存失败:', error);
      this.cache.clear();
    }
  }

  /**
   * 保存缓存到本地存储
   */
  saveToStorage() {
    try {
      const data = Object.fromEntries(this.cache);
      localStorage.setItem(this.storageKey, JSON.stringify(data));
    } catch (error) {
      console.error('保存Favicon缓存失败:', error);
    }
  }

  /**
   * 防抖保存
   */
  debouncedSave() {
    clearTimeout(this.saveTimeout);
    this.saveTimeout = setTimeout(() => {
      this.saveToStorage();
    }, 2000);
  }

  /**
   * 清除所有缓存
   */
  clear() {
    this.cache.clear();
    try {
      localStorage.removeItem(this.storageKey);
    } catch (error) {
      console.error('清除Favicon缓存失败:', error);
    }
  }

  /**
   * 获取缓存统计
   * @returns {Object} 缓存统计信息
   */
  getStats() {
    const now = Date.now();
    let validCount = 0;
    let expiredCount = 0;

    for (const value of this.cache.values()) {
      if (now - value.timestamp > this.cacheExpiry) {
        expiredCount++;
      } else {
        validCount++;
      }
    }

    return {
      total: this.cache.size,
      valid: validCount,
      expired: expiredCount,
      maxSize: this.maxCacheSize
    };
  }
}

/**
 * Favicon管理器主类
 */
class FaviconManager {
  constructor() {
    this.cache = new FaviconCache();
    this.fallbackGenerator = new FallbackIconGenerator();
    this.requestQueue = new Map(); // 防止重复请求
    this.defaultSize = 32;
    
    // Favicon获取策略（按优先级排序）
    this.faviconSources = [
      'chrome://favicon/',
      '/favicon.ico',
      '/favicon.png',
      '/apple-touch-icon.png',
      '/apple-touch-icon-precomposed.png'
    ];
  }

  /**
   * 获取Favicon
   * @param {string} url - 网站URL
   * @param {number} size - 图标大小
   * @returns {Promise<string>} Favicon的Base64数据URL
   */
  async getFavicon(url, size = this.defaultSize) {
    if (!url) {
      return this.fallbackGenerator.generateDefaultIcon(size);
    }

    // 检查缓存
    const cached = this.cache.get(url);
    if (cached) {
      return cached;
    }

    // 检查是否已在请求队列中
    if (this.requestQueue.has(url)) {
      return this.requestQueue.get(url);
    }

    // 创建请求Promise
    const requestPromise = this.fetchFavicon(url, size);
    this.requestQueue.set(url, requestPromise);

    try {
      const favicon = await requestPromise;
      this.cache.set(url, favicon);
      return favicon;
    } catch (error) {
      console.warn('获取Favicon失败:', url, error);
      const fallback = this.generateFallbackIcon(url, size);
      this.cache.set(url, fallback);
      return fallback;
    } finally {
      this.requestQueue.delete(url);
    }
  }

  /**
   * 获取Favicon（同步版本，返回缓存或备选图标）
   * @param {string} url - 网站URL
   * @param {number} size - 图标大小
   * @returns {string} Favicon的Base64数据URL
   */
  getFaviconSync(url, size = this.defaultSize) {
    if (!url) {
      return this.fallbackGenerator.generateDefaultIcon(size);
    }

    // 检查缓存
    const cached = this.cache.get(url);
    if (cached) {
      return cached;
    }

    // 返回备选图标，同时异步获取真实图标
    const fallback = this.generateFallbackIcon(url, size);
    
    // 异步获取真实图标（不等待结果）
    this.getFavicon(url, size).catch(() => {
      // 忽略错误，已经有备选图标了
    });

    return fallback;
  }

  /**
   * 获取Favicon（实际网络请求）
   * @param {string} url - 网站URL
   * @param {number} size - 图标大小
   * @returns {Promise<string>} Favicon数据
   */
  async fetchFavicon(url, size) {
    const domain = this.extractDomain(url);
    
    // 尝试Chrome内置的favicon服务
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      try {
        const chromeIconUrl = `chrome://favicon/size/32@1x/${url}`;
        const faviconData = await this.loadImageAsDataURL(chromeIconUrl);
        if (faviconData) {
          return faviconData;
        }
      } catch (error) {
        console.warn('Chrome favicon服务失败:', error);
      }
    }

    // 尝试各种Favicon源
    for (const source of this.faviconSources) {
      try {
        let faviconUrl;
        
        if (source.startsWith('chrome://')) {
          continue; // 已经在上面尝试过了
        } else {
          faviconUrl = `https://${domain}${source}`;
        }

        const faviconData = await this.loadImageAsDataURL(faviconUrl);
        if (faviconData) {
          return faviconData;
        }
      } catch (error) {
        // 继续尝试下一个源
        continue;
      }
    }

    // 所有源都失败，抛出错误
    throw new Error('无法获取Favicon');
  }

  /**
   * 将图片URL加载为Data URL
   * @param {string} imageUrl - 图片URL
   * @returns {Promise<string>} Data URL
   */
  loadImageAsDataURL(imageUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          
          canvas.width = this.defaultSize;
          canvas.height = this.defaultSize;
          
          ctx.drawImage(img, 0, 0, this.defaultSize, this.defaultSize);
          const dataURL = canvas.toDataURL('image/png');
          
          resolve(dataURL);
        } catch (error) {
          reject(error);
        }
      };

      img.onerror = () => {
        reject(new Error('图片加载失败'));
      };

      // 设置超时
      setTimeout(() => {
        reject(new Error('图片加载超时'));
      }, 5000);

      img.src = imageUrl;
    });
  }

  /**
   * 生成备选图标
   * @param {string} url - URL
   * @param {number} size - 大小
   * @returns {string} 备选图标
   */
  generateFallbackIcon(url, size) {
    const domain = this.extractDomain(url);
    
    // 尝试生成品牌特定图标
    const brandIcon = this.fallbackGenerator.generateBrandIcon(domain, size);
    if (brandIcon) {
      return brandIcon;
    }

    // 生成域名首字母图标
    return this.fallbackGenerator.generateDomainIcon(domain, size);
  }

  /**
   * 提取域名
   * @param {string} url - URL
   * @returns {string} 域名
   */
  extractDomain(url) {
    try {
      let processedUrl = url.trim();
      
      if (!processedUrl.match(/^https?:\/\//i)) {
        processedUrl = 'http://' + processedUrl;
      }

      const urlObj = new URL(processedUrl);
      let hostname = urlObj.hostname.toLowerCase();

      if (hostname.startsWith('www.')) {
        hostname = hostname.substring(4);
      }

      return hostname;
    } catch (error) {
      return 'unknown';
    }
  }

  /**
   * 批量获取Favicon
   * @param {Array} urls - URL数组
   * @param {number} size - 图标大小
   * @returns {Promise<Map>} URL到Favicon的映射
   */
  async batchGetFavicons(urls, size = this.defaultSize) {
    const results = new Map();
    const promises = urls.map(async (url) => {
      try {
        const favicon = await this.getFavicon(url, size);
        results.set(url, favicon);
      } catch (error) {
        const fallback = this.generateFallbackIcon(url, size);
        results.set(url, fallback);
      }
    });

    await Promise.allSettled(promises);
    return results;
  }

  /**
   * 预加载Favicon
   * @param {Array} urls - URL数组
   */
  preloadFavicons(urls) {
    urls.forEach(url => {
      // 异步预加载，不等待结果
      this.getFavicon(url).catch(() => {
        // 忽略错误
      });
    });
  }

  /**
   * 刷新Favicon缓存
   * @param {string} url - URL
   * @param {number} size - 图标大小
   * @returns {Promise<string>} 新的Favicon
   */
  async refreshFavicon(url, size = this.defaultSize) {
    // 从缓存中删除
    this.cache.cache.delete(url);
    
    // 重新获取
    return this.getFavicon(url, size);
  }

  /**
   * 获取缓存统计
   * @returns {Object} 统计信息
   */
  getCacheStats() {
    return this.cache.getStats();
  }

  /**
   * 清理缓存
   */
  cleanupCache() {
    this.cache.cleanup();
  }

  /**
   * 清除所有缓存
   */
  clearCache() {
    this.cache.clear();
  }
}

// 导出类
export { FallbackIconGenerator, FaviconCache, FaviconManager };
export default FaviconManager;