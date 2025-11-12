#!/usr/bin/env node

/**
 * 命令行测试执行脚本
 * 用于在Node.js环境中运行端到端测试
 */

import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { writeFileSync, mkdirSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

/**
 * 主执行函数
 */
async function main() {
  console.log('🚀 启动书签可视化管理器端到端测试...\n');

  try {
    // 解析命令行参数
    const options = parseArguments();
    
    // 设置测试环境
    setupTestEnvironment();

    let report;

    // 根据参数选择测试类型
    if (options.integration) {
      console.log('🔧 运行系统集成测试...');
      const { default: SystemIntegrationTest } = await import('./SystemIntegrationTest.js');
      const integrationTest = new SystemIntegrationTest();
      report = await integrationTest.runFullSystemTest();
    } else if (options.crossBrowser) {
      console.log('🌐 运行跨浏览器兼容性测试...');
      const { default: CrossBrowserTestRunner } = await import('./CrossBrowserTestRunner.js');
      const crossBrowserTest = new CrossBrowserTestRunner();
      report = await crossBrowserTest.runCrossBrowserTests();
    } else {
      // 默认运行标准E2E测试
      const { runNodeTests } = await import('./test-launcher.js');
      report = await runNodeTests();
    }
    
    // 生成HTML报告
    await generateHTMLReport(report);
    
    // 检查测试结果
    if (report.summary.failed > 0) {
      console.error('\n❌ 测试失败，退出码: 1');
      process.exit(1);
    } else {
      console.log('\n✅ 所有测试通过！');
      process.exit(0);
    }
    
  } catch (error) {
    console.error('❌ 测试执行失败:', error.message);
    console.error(error.stack);
    process.exit(1);
  }
}

/**
 * 设置测试环境
 */
function setupTestEnvironment() {
  // 设置环境变量
  process.env.NODE_ENV = 'test';
  process.env.TEST_MODE = 'e2e';
  
  // 创建测试输出目录
  const outputDir = join(__dirname, 'output');
  try {
    mkdirSync(outputDir, { recursive: true });
  } catch (error) {
    // 目录可能已存在
  }
  
  console.log('✅ 测试环境设置完成');
}

/**
 * 生成HTML测试报告
 * @param {Object} report - 测试报告数据
 */
async function generateHTMLReport(report) {
  try {
    console.log('📊 生成HTML测试报告...');
    
    // 导入报告生成器
    const { default: TestReportGenerator } = await import('./TestReportGenerator.js');
    
    const reportGenerator = new TestReportGenerator();
    const htmlReport = reportGenerator.generateReport(report);
    
    // 保存报告文件
    const outputPath = join(__dirname, 'output', 'test-report.html');
    writeFileSync(outputPath, htmlReport, 'utf8');
    
    console.log(`✅ HTML报告已生成: ${outputPath}`);
    
    // 生成JSON报告
    const jsonPath = join(__dirname, 'output', 'test-report.json');
    writeFileSync(jsonPath, JSON.stringify(report, null, 2), 'utf8');
    
    console.log(`✅ JSON报告已生成: ${jsonPath}`);
    
  } catch (error) {
    console.warn('⚠️  报告生成失败:', error.message);
  }
}

/**
 * 处理命令行参数
 */
function parseArguments() {
  const args = process.argv.slice(2);
  const options = {
    verbose: false,
    filter: null,
    timeout: 30000,
    integration: false,
    crossBrowser: false,
    performance: false
  };
  
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    
    switch (arg) {
      case '--verbose':
      case '-v':
        options.verbose = true;
        break;
        
      case '--filter':
      case '-f':
        options.filter = args[++i];
        break;
        
      case '--timeout':
      case '-t':
        options.timeout = parseInt(args[++i]) || 30000;
        break;

      case '--integration':
      case '-i':
        options.integration = true;
        break;

      case '--cross-browser':
      case '-c':
        options.crossBrowser = true;
        break;

      case '--performance':
      case '-p':
        options.performance = true;
        break;
        
      case '--help':
      case '-h':
        showHelp();
        process.exit(0);
        
      default:
        console.warn(`未知参数: ${arg}`);
    }
  }
  
  return options;
}

/**
 * 显示帮助信息
 */
function showHelp() {
  console.log(`
书签可视化管理器 - 端到端测试工具

用法: node run-tests.js [选项]

选项:
  -v, --verbose       显示详细输出
  -f, --filter        过滤测试用例 (例如: --filter "搜索功能")
  -t, --timeout       设置测试超时时间 (毫秒，默认: 30000)
  -i, --integration   运行系统集成测试
  -c, --cross-browser 运行跨浏览器兼容性测试
  -p, --performance   运行性能测试
  -h, --help          显示此帮助信息

测试类型:
  标准E2E测试        基础的端到端功能测试
  系统集成测试       完整的系统组件集成测试
  跨浏览器测试       浏览器兼容性和特性支持测试
  性能测试          大数据集和并发操作性能测试

示例:
  node run-tests.js                      # 运行标准E2E测试
  node run-tests.js --integration        # 运行系统集成测试
  node run-tests.js --cross-browser      # 运行跨浏览器测试
  node run-tests.js --verbose            # 详细模式运行
  node run-tests.js --filter "搜索"      # 只运行包含"搜索"的测试
  node run-tests.js --timeout 60000      # 设置60秒超时
`);
}

/**
 * 错误处理
 */
process.on('uncaughtException', (error) => {
  console.error('❌ 未捕获的异常:', error.message);
  console.error(error.stack);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ 未处理的Promise拒绝:', reason);
  process.exit(1);
});

// 处理Ctrl+C中断
process.on('SIGINT', () => {
  console.log('\n⚠️  测试被用户中断');
  process.exit(130);
});

// 执行主函数
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}