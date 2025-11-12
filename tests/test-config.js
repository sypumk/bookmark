/**
 * 测试配置文件
 * 定义测试环境的配置参数和常量
 */

export const TEST_CONFIG = {
  // 测试超时设置
  TIMEOUT: {
    DEFAULT: 5000,        // 默认测试超时 5秒
    PERFORMANCE: 10000,   // 性能测试超时 10秒
    E2E: 30000           // 端到端测试超时 30秒
  },

  // 性能基准
  PERFORMANCE_BENCHMARKS: {
    INIT_TIME_MAX: 2000,      // 初始化最大时间 2秒
    SEARCH_TIME_MAX: 500,     // 搜索最大时间 500ms
    RENDER_TIME_MAX: 1000,    // 渲染最大时间 1秒
    MEMORY_INCREASE_MAX: 50   // 内存增长最大值 50MB
  },

  // 测试数据大小
  TEST_DATA_SIZES: {
    SMALL: 10,      // 小数据集
    MEDIUM: 100,    // 中等数据集
    LARGE: 1000,    // 大数据集
    XLARGE: 5000    // 超大数据集
  },

  // 浏览器兼容性测试
  BROWSER_FEATURES: [
    'localStorage',
    'JSON',
    'Promise',
    'Map',
    'Set',
    'Array.from',
    'Object.assign',
    'fetch',
    'URL',
    'URLSearchParams'
  ],

  // ES6特性测试
  ES6_FEATURES: [
    'arrow_functions',
    'template_literals',
    'destructuring',
    'async_await',
    'classes',
    'modules',
    'const_let',
    'spread_operator'
  ],

  // 错误类型测试
  ERROR_SCENARIOS: [
    'api_unavailable',
    'permission_denied',
    'network_error',
    'invalid_data',
    'timeout',
    'memory_limit',
    'storage_full'
  ],

  // UI测试场景
  UI_SCENARIOS: [
    'empty_bookmarks',
    'large_bookmark_set',
    'long_titles',
    'special_characters',
    'duplicate_urls',
    'invalid_urls'
  ],

  // 搜索测试用例
  SEARCH_TEST_CASES: [
    { query: '', expectedType: 'all_results' },
    { query: 'github', expectedType: 'filtered_results' },
    { query: 'xyz123notfound', expectedType: 'no_results' },
    { query: '测试中文', expectedType: 'unicode_search' },
    { query: 'a'.repeat(100), expectedType: 'long_query' },
    { query: '!@#$%^&*()', expectedType: 'special_chars' }
  ],

  // 键盘导航测试
  KEYBOARD_TESTS: [
    { key: 'Tab', expectedAction: 'navigate_next' },
    { key: 'Shift+Tab', expectedAction: 'navigate_previous' },
    { key: 'Enter', expectedAction: 'activate_bookmark' },
    { key: 'Escape', expectedAction: 'clear_search' },
    { key: 'Ctrl+f', expectedAction: 'focus_search' },
    { key: 'ArrowDown', expectedAction: 'navigate_down' },
    { key: 'ArrowUp', expectedAction: 'navigate_up' }
  ],

  // 用户偏好测试数据
  PREFERENCE_TEST_DATA: [
    {
      name: 'default_preferences',
      data: {
        theme: 'light',
        layout: 'grid',
        iconSize: 'medium',
        animationsEnabled: true
      }
    },
    {
      name: 'custom_preferences',
      data: {
        theme: 'dark',
        layout: 'list',
        iconSize: 'large',
        animationsEnabled: false,
        customColors: ['#ff0000', '#00ff00', '#0000ff']
      }
    },
    {
      name: 'invalid_preferences',
      data: {
        theme: 'invalid_theme',
        layout: null,
        iconSize: -1,
        animationsEnabled: 'not_boolean'
      }
    }
  ]
};

export const MOCK_DATA = {
  // 标准测试书签
  STANDARD_BOOKMARKS: [
    { title: 'GitHub', url: 'https://github.com', id: '1' },
    { title: 'Google', url: 'https://google.com', id: '2' },
    { title: 'Stack Overflow', url: 'https://stackoverflow.com', id: '3' },
    { title: 'MDN Web Docs', url: 'https://developer.mozilla.org', id: '4' },
    { title: 'Vue.js', url: 'https://vuejs.org', id: '5' },
    { title: 'React', url: 'https://reactjs.org', id: '6' },
    { title: 'Node.js', url: 'https://nodejs.org', id: '7' },
    { title: 'NPM', url: 'https://npmjs.com', id: '8' }
  ],

  // 特殊字符书签
  SPECIAL_CHAR_BOOKMARKS: [
    { title: '测试中文书签', url: 'https://example.com/中文', id: '9' },
    { title: 'Émojis 🚀 Test', url: 'https://example.com/emoji', id: '10' },
    { title: 'Special & Chars', url: 'https://example.com/special?a=1&b=2', id: '11' },
    { title: 'Very Long Title '.repeat(10), url: 'https://example.com/long', id: '12' }
  ],

  // 无效书签数据
  INVALID_BOOKMARKS: [
    { title: 'No URL', id: '13' },
    { url: 'https://example.com', id: '14' }, // 无标题
    { title: 'Invalid URL', url: 'not-a-url', id: '15' },
    null,
    undefined,
    { title: '', url: '', id: '16' }
  ],

  // Chrome API响应模拟
  CHROME_API_RESPONSES: {
    SUCCESS: {
      bookmarkTree: [{
        id: '0',
        title: '',
        children: [
          {
            id: '1',
            title: '书签栏',
            children: [
              { id: '2', title: 'GitHub', url: 'https://github.com' },
              { id: '3', title: 'Google', url: 'https://google.com' }
            ]
          }
        ]
      }]
    },
    EMPTY: {
      bookmarkTree: [{
        id: '0',
        title: '',
        children: []
      }]
    },
    ERROR: {
      error: { message: 'Chrome API调用失败' }
    }
  }
};

export const TEST_UTILITIES = {
  /**
   * 生成指定数量的测试书签
   * @param {number} count - 书签数量
   * @returns {Array} 书签数组
   */
  generateBookmarks(count) {
    const bookmarks = [];
    for (let i = 0; i < count; i++) {
      bookmarks.push({
        title: `测试书签 ${i + 1}`,
        url: `https://example${i + 1}.com`,
        id: String(i + 1),
        dateAdded: Date.now() - (i * 1000)
      });
    }
    return bookmarks;
  },

  /**
   * 创建性能测试数据
   * @param {string} size - 数据大小 (small/medium/large/xlarge)
   * @returns {Array} 测试数据
   */
  createPerformanceTestData(size) {
    const count = TEST_CONFIG.TEST_DATA_SIZES[size.toUpperCase()] || 100;
    return this.generateBookmarks(count);
  },

  /**
   * 模拟延迟
   * @param {number} ms - 延迟毫秒数
   * @returns {Promise} Promise对象
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  /**
   * 生成随机字符串
   * @param {number} length - 字符串长度
   * @returns {string} 随机字符串
   */
  randomString(length) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  },

  /**
   * 创建模拟DOM元素
   * @param {string} tag - 标签名
   * @param {Object} attributes - 属性对象
   * @returns {Object} 模拟DOM元素
   */
  createMockElement(tag, attributes = {}) {
    return {
      tagName: tag.toUpperCase(),
      ...attributes,
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
      appendChild: () => {},
      removeChild: () => {},
      querySelector: () => null,
      querySelectorAll: () => [],
      getAttribute: (name) => attributes[name] || null,
      setAttribute: (name, value) => { attributes[name] = value; },
      style: {},
      classList: {
        add: () => {},
        remove: () => {},
        contains: () => false,
        toggle: () => {}
      }
    };
  },

  /**
   * 验证测试结果格式
   * @param {Object} result - 测试结果
   * @returns {boolean} 格式是否正确
   */
  validateTestResult(result) {
    return (
      result &&
      typeof result.name === 'string' &&
      typeof result.passed === 'boolean' &&
      typeof result.duration === 'number' &&
      (!result.error || typeof result.error === 'string')
    );
  },

  /**
   * 计算测试覆盖率
   * @param {Array} results - 测试结果数组
   * @returns {Object} 覆盖率统计
   */
  calculateCoverage(results) {
    const total = results.length;
    const passed = results.filter(r => r.passed).length;
    const failed = total - passed;
    
    return {
      total,
      passed,
      failed,
      passRate: total > 0 ? (passed / total * 100).toFixed(2) : 0,
      coverage: {
        basic: results.some(r => r.name.includes('基础功能')),
        search: results.some(r => r.name.includes('搜索功能')),
        ui: results.some(r => r.name.includes('UI交互')),
        keyboard: results.some(r => r.name.includes('键盘导航')),
        error: results.some(r => r.name.includes('错误处理')),
        performance: results.some(r => r.name.includes('性能')),
        preferences: results.some(r => r.name.includes('用户偏好')),
        edge: results.some(r => r.name.includes('边界情况')),
        compatibility: results.some(r => r.name.includes('浏览器兼容性'))
      }
    };
  }
};

export default {
  TEST_CONFIG,
  MOCK_DATA,
  TEST_UTILITIES
};