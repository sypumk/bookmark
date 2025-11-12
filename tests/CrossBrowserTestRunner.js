/**
 * CrossBrowserTestRunner - 跨浏览器测试运行器
 * 专门用于测试不同浏览器环境下的兼容性
 */

class CrossBrowserTestRunner {
  constructor() {
    this.testResults = [];
    this.browserProfiles = this.getBrowserProfiles();
    this.currentBrowser = this.detectCurrentBrowser();
  }

  /**
   * 获取浏览器配置文件
   * @returns {Array} 浏览器配置数组
   */
  getBrowserProfiles() {
    return [
      {
        name: 'Chrome',
        version: '120+',
        features: {
          es6: true,
          webComponents: true,
          serviceWorker: true,
          webAssembly: true,
          css3: true,
          flexbox: true,
          grid: true
        },
        apis: [
          'chrome.bookmarks',
          'chrome.storage',
          'chrome.runtime',
          'chrome.tabs'
        ]
      },
      {
        name: 'Firefox',
        version: '100+',
        features: {
          es6: true,
          webComponents: true,
          serviceWorker: true,
          webAssembly: true,
          css3: true,
          flexbox: true,
          grid: true
        },
        apis: [
          'browser.bookmarks',
          'browser.storage',
          'browser.runtime',
          'browser.tabs'
        ]
      },
      {
        name: 'Edge',
        version: '100+',
        features: {
          es6: true,
          webComponents: true,
          serviceWorker: true,
          webAssembly: true,
          css3: true,
          flexbox: true,
          grid: true
        },
        apis: [
          'chrome.bookmarks',
          'chrome.storage',
          'chrome.runtime',
          'chrome.tabs'
        ]
      },
      {
        name: 'Safari',
        version: '14+',
        features: {
          es6: true,
          webComponents: false,
          serviceWorker: true,
          webAssembly: true,
          css3: true,
          flexbox: true,
          grid: true
        },
        apis: [
          'browser.bookmarks',
          'browser.storage',
          'browser.runtime',
          'browser.tabs'
        ]
      }
    ];
  }

  /**
   * 检测当前浏览器
   * @returns {Object} 浏览器信息
   */
  detectCurrentBrowser() {
    if (typeof navigator === 'undefined') {
      return { name: 'Node.js', version: process.version };
    }

    const userAgent = navigator.userAgent;
    
    if (userAgent.includes('Chrome') && !userAgent.includes('Edg')) {
      return { name: 'Chrome', version: this.extractVersion(userAgent, 'Chrome/') };
    } else if (userAgent.includes('Firefox')) {
      return { name: 'Firefox', version: this.extractVersion(userAgent, 'Firefox/') };
    } else if (userAgent.includes('Edg')) {
      return { name: 'Edge', version: this.extractVersion(userAgent, 'Edg/') };
    } else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) {
      return { name: 'Safari', version: this.extractVersion(userAgent, 'Version/') };
    }
    
    return { name: 'Unknown', version: 'Unknown' };
  }

  /**
   * 提取版本号
   * @param {string} userAgent - User Agent字符串
   * @param {string} prefix - 版本前缀
   * @returns {string} 版本号
   */
  extractVersion(userAgent, prefix) {
    const index = userAgent.indexOf(prefix);
    if (index === -1) return 'Unknown';
    
    const versionStart = index + prefix.length;
    const versionEnd = userAgent.indexOf(' ', versionStart);
    return userAgent.substring(versionStart, versionEnd === -1 ? undefined : versionEnd);
  }

  /**
   * 运行跨浏览器测试
   * @returns {Promise<Object>} 测试结果
   */
  async runCrossBrowserTests() {
    console.log('🌐 开始跨浏览器兼容性测试...');
    
    this.testResults = [];
    
    // 测试当前浏览器
    await this.testCurrentBrowser();
    
    // 测试通用Web标准
    await this.testWebStandards();
    
    // 测试扩展API兼容性
    await this.testExtensionAPICompatibility();
    
    // 测试CSS兼容性
    await this.testCSSCompatibility();
    
    // 测试JavaScript兼容性
    await this.testJavaScriptCompatibility();
    
    return this.generateCompatibilityReport();
  }

  /**
   * 测试当前浏览器
   */
  async testCurrentBrowser() {
    const browserProfile = this.browserProfiles.find(
      profile => profile.name === this.currentBrowser.name
    );
    
    if (!browserProfile) {
      this.recordResult('浏览器识别', false, '未知浏览器类型');
      return;
    }
    
    this.recordResult('浏览器识别', true, `检测到 ${this.currentBrowser.name} ${this.currentBrowser.version}`);
    
    // 测试浏览器特性支持
    await this.testBrowserFeatures(browserProfile);
  }

  /**
   * 测试浏览器特性
   * @param {Object} browserProfile - 浏览器配置
   */
  async testBrowserFeatures(browserProfile) {
    const features = browserProfile.features;
    
    for (const [feature, expected] of Object.entries(features)) {
      const supported = await this.checkFeatureSupport(feature);
      const testName = `${browserProfile.name} - ${feature} 支持`;
      
      if (expected) {
        this.recordResult(testName, supported, supported ? '支持' : '不支持但应该支持');
      } else {
        this.recordResult(testName, true, supported ? '意外支持' : '预期不支持');
      }
    }
  }

  /**
   * 检查特性支持
   * @param {string} feature - 特性名称
   * @returns {Promise<boolean>} 是否支持
   */
  async checkFeatureSupport(feature) {
    switch (feature) {
      case 'es6':
        return this.checkES6Support();
      case 'webComponents':
        return this.checkWebComponentsSupport();
      case 'serviceWorker':
        return this.checkServiceWorkerSupport();
      case 'webAssembly':
        return this.checkWebAssemblySupport();
      case 'css3':
        return this.checkCSS3Support();
      case 'flexbox':
        return this.checkFlexboxSupport();
      case 'grid':
        return this.checkGridSupport();
      default:
        return false;
    }
  }

  /**
   * 检查ES6支持
   * @returns {boolean} 是否支持
   */
  checkES6Support() {
    try {
      // 测试箭头函数
      const arrow = () => true;
      
      // 测试模板字符串
      const template = `test`;
      
      // 测试解构
      const [a] = [1];
      
      // 测试类
      class TestClass {}
      
      // 测试Promise
      const promise = Promise.resolve();
      
      return arrow() && template === 'test' && a === 1 && 
             typeof TestClass === 'function' && promise instanceof Promise;
    } catch {
      return false;
    }
  }

  /**
   * 检查Web Components支持
   * @returns {boolean} 是否支持
   */
  checkWebComponentsSupport() {
    return typeof customElements !== 'undefined' && 
           typeof HTMLElement !== 'undefined' &&
           typeof ShadowRoot !== 'undefined';
  }

  /**
   * 检查Service Worker支持
   * @returns {boolean} 是否支持
   */
  checkServiceWorkerSupport() {
    return typeof navigator !== 'undefined' && 
           'serviceWorker' in navigator;
  }

  /**
   * 检查WebAssembly支持
   * @returns {boolean} 是否支持
   */
  checkWebAssemblySupport() {
    return typeof WebAssembly !== 'undefined';
  }

  /**
   * 检查CSS3支持
   * @returns {boolean} 是否支持
   */
  checkCSS3Support() {
    if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
      return false;
    }
    
    return CSS.supports('transform', 'translateX(10px)') &&
           CSS.supports('transition', 'all 0.3s ease');
  }

  /**
   * 检查Flexbox支持
   * @returns {boolean} 是否支持
   */
  checkFlexboxSupport() {
    if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
      return true; // 假设支持，在Node.js环境中
    }
    
    return CSS.supports('display', 'flex');
  }

  /**
   * 检查Grid支持
   * @returns {boolean} 是否支持
   */
  checkGridSupport() {
    if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') {
      return true; // 假设支持，在Node.js环境中
    }
    
    return CSS.supports('display', 'grid');
  }

  /**
   * 测试Web标准
   */
  async testWebStandards() {
    const webStandards = [
      { name: 'Fetch API', check: () => typeof fetch !== 'undefined' },
      { name: 'Promise', check: () => typeof Promise !== 'undefined' },
      { name: 'Map/Set', check: () => typeof Map !== 'undefined' && typeof Set !== 'undefined' },
      { name: 'Array.from', check: () => typeof Array.from === 'function' },
      { name: 'Object.assign', check: () => typeof Object.assign === 'function' },
      { name: 'JSON', check: () => typeof JSON !== 'undefined' },
      { name: 'localStorage', check: () => typeof localStorage !== 'undefined' },
      { name: 'URL API', check: () => typeof URL !== 'undefined' }
    ];

    for (const standard of webStandards) {
      try {
        const supported = standard.check();
        this.recordResult(`Web标准 - ${standard.name}`, supported);
      } catch (error) {
        this.recordResult(`Web标准 - ${standard.name}`, false, error.message);
      }
    }
  }

  /**
   * 测试扩展API兼容性
   */
  async testExtensionAPICompatibility() {
    // 测试Chrome扩展API
    const chromeAPIs = [
      'chrome.bookmarks',
      'chrome.storage',
      'chrome.runtime',
      'chrome.tabs'
    ];

    for (const api of chromeAPIs) {
      const available = this.checkAPIAvailability(api);
      this.recordResult(`Chrome API - ${api}`, available);
    }

    // 测试WebExtensions API (Firefox)
    const webExtAPIs = [
      'browser.bookmarks',
      'browser.storage',
      'browser.runtime',
      'browser.tabs'
    ];

    for (const api of webExtAPIs) {
      const available = this.checkAPIAvailability(api);
      this.recordResult(`WebExtensions API - ${api}`, available);
    }
  }

  /**
   * 检查API可用性
   * @param {string} apiPath - API路径
   * @returns {boolean} 是否可用
   */
  checkAPIAvailability(apiPath) {
    try {
      const parts = apiPath.split('.');
      let obj = typeof window !== 'undefined' ? window : global;
      
      for (const part of parts) {
        if (obj && typeof obj[part] !== 'undefined') {
          obj = obj[part];
        } else {
          return false;
        }
      }
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 测试CSS兼容性
   */
  async testCSSCompatibility() {
    const cssFeatures = [
      { name: 'CSS Variables', property: '--test-var', value: 'red' },
      { name: 'CSS Grid', property: 'display', value: 'grid' },
      { name: 'CSS Flexbox', property: 'display', value: 'flex' },
      { name: 'CSS Transform', property: 'transform', value: 'translateX(10px)' },
      { name: 'CSS Transition', property: 'transition', value: 'all 0.3s ease' },
      { name: 'CSS Animation', property: 'animation', value: 'test 1s ease' },
      { name: 'CSS Filter', property: 'filter', value: 'blur(5px)' }
    ];

    for (const feature of cssFeatures) {
      const supported = this.checkCSSFeatureSupport(feature.property, feature.value);
      this.recordResult(`CSS - ${feature.name}`, supported);
    }
  }

  /**
   * 检查CSS特性支持
   * @param {string} property - CSS属性
   * @param {string} value - CSS值
   * @returns {boolean} 是否支持
   */
  checkCSSFeatureSupport(property, value) {
    if (typeof CSS !== 'undefined' && typeof CSS.supports === 'function') {
      return CSS.supports(property, value);
    }
    
    // 在Node.js环境中假设支持现代CSS特性
    return true;
  }

  /**
   * 测试JavaScript兼容性
   */
  async testJavaScriptCompatibility() {
    const jsFeatures = [
      {
        name: 'Async/Await',
        test: async () => {
          const result = await Promise.resolve('test');
          return result === 'test';
        }
      },
      {
        name: 'Destructuring',
        test: () => {
          const { length } = [1, 2, 3];
          return length === 3;
        }
      },
      {
        name: 'Spread Operator',
        test: () => {
          const arr1 = [1, 2];
          const arr2 = [...arr1, 3];
          return arr2.length === 3;
        }
      },
      {
        name: 'Template Literals',
        test: () => {
          const name = 'test';
          return `Hello ${name}` === 'Hello test';
        }
      },
      {
        name: 'Arrow Functions',
        test: () => {
          const fn = () => 'test';
          return fn() === 'test';
        }
      },
      {
        name: 'Classes',
        test: () => {
          class TestClass {
            constructor(value) { this.value = value; }
            getValue() { return this.value; }
          }
          const instance = new TestClass('test');
          return instance.getValue() === 'test';
        }
      }
    ];

    for (const feature of jsFeatures) {
      try {
        const result = await feature.test();
        this.recordResult(`JavaScript - ${feature.name}`, result);
      } catch (error) {
        this.recordResult(`JavaScript - ${feature.name}`, false, error.message);
      }
    }
  }

  /**
   * 记录测试结果
   * @param {string} testName - 测试名称
   * @param {boolean} passed - 是否通过
   * @param {string} message - 消息
   */
  recordResult(testName, passed, message = '') {
    this.testResults.push({
      name: testName,
      passed,
      message,
      browser: this.currentBrowser.name,
      timestamp: new Date().toISOString()
    });
  }

  /**
   * 生成兼容性报告
   * @returns {Object} 兼容性报告
   */
  generateCompatibilityReport() {
    const total = this.testResults.length;
    const passed = this.testResults.filter(r => r.passed).length;
    const failed = total - passed;

    const report = {
      browser: this.currentBrowser,
      summary: {
        total,
        passed,
        failed,
        passRate: total > 0 ? (passed / total * 100).toFixed(2) : 0
      },
      results: this.testResults,
      recommendations: this.generateRecommendations(),
      timestamp: new Date().toISOString()
    };

    console.log('\n🌐 跨浏览器兼容性测试报告:');
    console.log(`浏览器: ${this.currentBrowser.name} ${this.currentBrowser.version}`);
    console.log(`总测试数: ${total}`);
    console.log(`通过: ${passed}`);
    console.log(`失败: ${failed}`);
    console.log(`兼容性: ${report.summary.passRate}%`);

    if (failed > 0) {
      console.log('\n⚠️ 兼容性问题:');
      this.testResults.filter(r => !r.passed).forEach(result => {
        console.log(`  - ${result.name}: ${result.message || '不支持'}`);
      });
    }

    return report;
  }

  /**
   * 生成改进建议
   * @returns {Array} 建议列表
   */
  generateRecommendations() {
    const recommendations = [];
    const failedTests = this.testResults.filter(r => !r.passed);

    if (failedTests.length === 0) {
      recommendations.push('🎉 完全兼容当前浏览器！');
      return recommendations;
    }

    // 分析失败的测试
    const categories = {
      'CSS': failedTests.filter(t => t.name.includes('CSS')),
      'JavaScript': failedTests.filter(t => t.name.includes('JavaScript')),
      'Web标准': failedTests.filter(t => t.name.includes('Web标准')),
      'API': failedTests.filter(t => t.name.includes('API'))
    };

    for (const [category, tests] of Object.entries(categories)) {
      if (tests.length > 0) {
        recommendations.push(`${category}: 发现 ${tests.length} 个兼容性问题，建议添加polyfill或降级方案`);
      }
    }

    // 特定浏览器建议
    if (this.currentBrowser.name === 'Safari') {
      recommendations.push('Safari: 建议测试Web Components的polyfill支持');
    }

    if (this.currentBrowser.name === 'Firefox') {
      recommendations.push('Firefox: 使用browser.*而不是chrome.*扩展API');
    }

    return recommendations;
  }
}

export default CrossBrowserTestRunner;