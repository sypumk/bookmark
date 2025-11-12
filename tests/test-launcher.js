/**
 * 测试启动器 - 在不同环境中运行端到端测试
 * 支持浏览器环境和Node.js环境
 */

// 检测运行环境
const isNode = typeof window === 'undefined';
const isBrowser = typeof window !== 'undefined';

/**
 * 浏览器环境测试启动器
 */
async function runBrowserTests() {
  console.log('🌐 在浏览器环境中运行测试...');
  
  try {
    // 动态导入E2ETestRunner
    const { default: E2ETestRunner } = await import('./E2ETestRunner.js');
    
    const testRunner = new E2ETestRunner();
    const report = await testRunner.runAllTests();
    
    // 在页面中显示测试结果
    displayTestResults(report);
    
    testRunner.cleanup();
    return report;
  } catch (error) {
    console.error('❌ 浏览器测试运行失败:', error);
    throw error;
  }
}

/**
 * Node.js环境测试启动器
 */
async function runNodeTests() {
  console.log('🖥️  在Node.js环境中运行测试...');
  
  try {
    // 设置Node.js环境的全局对象
    setupNodeEnvironment();
    
    // 动态导入E2ETestRunner
    const E2ETestRunner = (await import('./E2ETestRunner.js')).default;
    
    const testRunner = new E2ETestRunner();
    const report = await testRunner.runAllTests();
    
    // 输出测试结果到控制台
    outputTestResults(report);
    
    testRunner.cleanup();
    return report;
  } catch (error) {
    console.error('❌ Node.js测试运行失败:', error);
    throw error;
  }
}

/**
 * 设置Node.js环境
 */
function setupNodeEnvironment() {
  // 模拟浏览器全局对象
  if (typeof global !== 'undefined') {
    // 模拟localStorage
    global.localStorage = {
      data: {},
      getItem(key) {
        return this.data[key] || null;
      },
      setItem(key, value) {
        this.data[key] = String(value);
      },
      removeItem(key) {
        delete this.data[key];
      },
      clear() {
        this.data = {};
      }
    };

    // 模拟基本的DOM API
    global.Event = class Event {
      constructor(type, options = {}) {
        this.type = type;
        this.bubbles = options.bubbles || false;
        this.cancelable = options.cancelable || false;
      }
    };

    global.KeyboardEvent = class KeyboardEvent extends global.Event {
      constructor(type, options = {}) {
        super(type, options);
        this.key = options.key || '';
        this.ctrlKey = options.ctrlKey || false;
        this.shiftKey = options.shiftKey || false;
        this.altKey = options.altKey || false;
      }
    };

    // 模拟performance API
    global.performance = {
      memory: {
        usedJSHeapSize: Math.random() * 50 * 1024 * 1024,
        totalJSHeapSize: 100 * 1024 * 1024,
        jsHeapSizeLimit: 200 * 1024 * 1024
      },
      now: () => Date.now()
    };

    // 模拟URL构造函数
    if (typeof global.URL === 'undefined') {
      global.URL = class URL {
        constructor(url) {
          if (!url || typeof url !== 'string') {
            throw new Error('Invalid URL');
          }
          
          // 简单的URL验证
          const urlPattern = /^https?:\/\/.+/;
          if (!urlPattern.test(url)) {
            throw new Error('Invalid URL');
          }
          
          this.href = url;
          this.hostname = url.split('/')[2] || '';
        }
      };
    }
  }
}

/**
 * 在页面中显示测试结果
 * @param {Object} report - 测试报告
 */
function displayTestResults(report) {
  // 创建测试结果显示容器
  let resultContainer = document.getElementById('test-results');
  if (!resultContainer) {
    resultContainer = document.createElement('div');
    resultContainer.id = 'test-results';
    resultContainer.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      width: 400px;
      max-height: 80vh;
      overflow-y: auto;
      background: white;
      border: 2px solid #333;
      border-radius: 8px;
      padding: 20px;
      font-family: monospace;
      font-size: 12px;
      z-index: 10000;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
    `;
    document.body.appendChild(resultContainer);
  }

  const { summary, results } = report;
  
  resultContainer.innerHTML = `
    <h3 style="margin: 0 0 15px 0; color: #333;">🧪 端到端测试报告</h3>
    
    <div style="background: #f5f5f5; padding: 10px; border-radius: 4px; margin-bottom: 15px;">
      <div><strong>总测试数:</strong> ${summary.total}</div>
      <div style="color: green;"><strong>通过:</strong> ${summary.passed}</div>
      <div style="color: red;"><strong>失败:</strong> ${summary.failed}</div>
      <div><strong>通过率:</strong> ${summary.passRate}%</div>
      <div><strong>总耗时:</strong> ${summary.totalDuration}ms</div>
    </div>

    <div style="max-height: 300px; overflow-y: auto;">
      ${results.map(result => `
        <div style="
          padding: 8px;
          margin: 5px 0;
          border-radius: 4px;
          background: ${result.passed ? '#e8f5e8' : '#ffe8e8'};
          border-left: 4px solid ${result.passed ? 'green' : 'red'};
        ">
          <div style="font-weight: bold;">
            ${result.passed ? '✅' : '❌'} ${result.name}
          </div>
          <div style="font-size: 11px; color: #666;">
            耗时: ${result.duration}ms
          </div>
          ${result.error ? `
            <div style="color: red; font-size: 11px; margin-top: 5px;">
              ${result.error}
            </div>
          ` : ''}
        </div>
      `).join('')}
    </div>

    <div style="margin-top: 15px; text-align: center;">
      <button onclick="this.parentElement.parentElement.remove()" 
              style="padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer;">
        关闭
      </button>
    </div>
  `;
}

/**
 * 输出测试结果到控制台
 * @param {Object} report - 测试报告
 */
function outputTestResults(report) {
  const { summary, results } = report;
  
  console.log('\n' + '='.repeat(60));
  console.log('🧪 端到端测试报告');
  console.log('='.repeat(60));
  
  console.log(`📊 测试摘要:`);
  console.log(`   总测试数: ${summary.total}`);
  console.log(`   ✅ 通过: ${summary.passed}`);
  console.log(`   ❌ 失败: ${summary.failed}`);
  console.log(`   📈 通过率: ${summary.passRate}%`);
  console.log(`   ⏱️  总耗时: ${summary.totalDuration}ms`);
  
  console.log('\n📋 详细结果:');
  results.forEach(result => {
    const status = result.passed ? '✅' : '❌';
    const duration = `(${result.duration}ms)`;
    console.log(`   ${status} ${result.name} ${duration}`);
    
    if (result.error) {
      console.log(`      💥 错误: ${result.error}`);
    }
  });
  
  if (summary.failed > 0) {
    console.log('\n⚠️  存在失败的测试，请检查上述错误信息');
    process.exit(1);
  } else {
    console.log('\n🎉 所有测试都通过了！');
  }
}

/**
 * 创建测试页面
 */
function createTestPage() {
  if (typeof document === 'undefined') return;
  
  // 创建测试按钮
  const testButton = document.createElement('button');
  testButton.textContent = '🧪 运行端到端测试';
  testButton.style.cssText = `
    position: fixed;
    top: 10px;
    left: 10px;
    padding: 10px 20px;
    background: #007bff;
    color: white;
    border: none;
    border-radius: 4px;
    cursor: pointer;
    font-size: 14px;
    z-index: 10000;
  `;
  
  testButton.addEventListener('click', async () => {
    testButton.disabled = true;
    testButton.textContent = '🔄 测试运行中...';
    
    try {
      await runBrowserTests();
    } catch (error) {
      console.error('测试运行失败:', error);
    } finally {
      testButton.disabled = false;
      testButton.textContent = '🧪 运行端到端测试';
    }
  });
  
  document.body.appendChild(testButton);
}

/**
 * 主启动函数
 */
async function main() {
  if (isNode) {
    // Node.js环境
    await runNodeTests();
  } else if (isBrowser) {
    // 浏览器环境
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', createTestPage);
    } else {
      createTestPage();
    }
  }
}

// 导出函数供外部使用
export {
  runBrowserTests,
  runNodeTests,
  main
};

// 如果直接运行此文件，执行主函数
if (typeof require !== 'undefined' && require.main === module) {
  main().catch(console.error);
}

// 浏览器环境下的全局导出
if (typeof window !== 'undefined') {
  window.TestLauncher = {
    runBrowserTests,
    createTestPage,
    main
  };
}