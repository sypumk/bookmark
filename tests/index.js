/**
 * 测试模块索引文件
 * 统一导出所有测试相关的类和工具
 */

// 主要测试类
export { default as E2ETestRunner } from './E2ETestRunner.js';
export { default as TestReportGenerator } from './TestReportGenerator.js';

// 测试配置和工具
export { TEST_CONFIG, MOCK_DATA, TEST_UTILITIES } from './test-config.js';

// 测试启动器
export { runBrowserTests, runNodeTests } from './test-launcher.js';

/**
 * 快速启动测试的便捷函数
 */
export async function quickTest() {
  const { default: E2ETestRunner } = await import('./E2ETestRunner.js');
  const testRunner = new E2ETestRunner();
  
  try {
    const report = await testRunner.runAllTests();
    return report;
  } finally {
    testRunner.cleanup();
  }
}

/**
 * 生成测试报告的便捷函数
 * @param {Object} testResults - 测试结果
 * @returns {string} HTML报告内容
 */
export async function generateReport(testResults) {
  const { default: TestReportGenerator } = await import('./TestReportGenerator.js');
  const generator = new TestReportGenerator();
  return generator.generateReport(testResults);
}

/**
 * 在浏览器中运行测试并显示结果
 */
export async function runTestsInBrowser() {
  if (typeof window === 'undefined') {
    throw new Error('此函数只能在浏览器环境中运行');
  }
  
  const { runBrowserTests } = await import('./test-launcher.js');
  return await runBrowserTests();
}

/**
 * 验证测试环境
 * @returns {Object} 环境检查结果
 */
export function validateTestEnvironment() {
  const checks = {
    browser: typeof window !== 'undefined',
    node: typeof process !== 'undefined',
    chrome: typeof chrome !== 'undefined',
    localStorage: typeof localStorage !== 'undefined',
    modules: true // ES6模块支持
  };
  
  const issues = [];
  
  if (!checks.browser && !checks.node) {
    issues.push('无法识别运行环境');
  }
  
  if (checks.browser && !checks.chrome) {
    issues.push('Chrome扩展API不可用');
  }
  
  if (checks.browser && !checks.localStorage) {
    issues.push('localStorage不可用');
  }
  
  return {
    checks,
    issues,
    valid: issues.length === 0
  };
}

/**
 * 创建测试套件
 * @param {string} name - 套件名称
 * @param {Array} tests - 测试数组
 * @returns {Object} 测试套件对象
 */
export function createTestSuite(name, tests) {
  return {
    name,
    tests,
    async run() {
      const results = [];
      
      for (const test of tests) {
        const startTime = Date.now();
        
        try {
          await test.fn();
          results.push({
            name: test.name,
            passed: true,
            duration: Date.now() - startTime,
            error: null
          });
        } catch (error) {
          results.push({
            name: test.name,
            passed: false,
            duration: Date.now() - startTime,
            error: error.message
          });
        }
      }
      
      return {
        suiteName: name,
        results,
        summary: {
          total: results.length,
          passed: results.filter(r => r.passed).length,
          failed: results.filter(r => !r.passed).length
        }
      };
    }
  };
}

// 默认导出
export default {
  E2ETestRunner,
  TestReportGenerator,
  TEST_CONFIG,
  MOCK_DATA,
  TEST_UTILITIES,
  quickTest,
  generateReport,
  runTestsInBrowser,
  validateTestEnvironment,
  createTestSuite
};