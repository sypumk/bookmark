/**
 * TestReportGenerator - 测试报告生成器
 * 生成详细的HTML测试报告，包含图表和统计信息
 */
import { TEST_UTILITIES } from './test-config.js';

class TestReportGenerator {
  constructor() {
    this.reportData = null;
    this.timestamp = new Date().toISOString();
  }

  /**
   * 生成完整的测试报告
   * @param {Object} testResults - 测试结果数据
   * @returns {string} HTML报告内容
   */
  generateReport(testResults) {
    this.reportData = testResults;
    const coverage = TEST_UTILITIES.calculateCoverage(testResults.results);
    
    return `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>书签可视化管理器 - 端到端测试报告</title>
    <style>
        ${this.getReportStyles()}
    </style>
</head>
<body>
    <div class="report-container">
        ${this.generateHeader()}
        ${this.generateSummary(coverage)}
        ${this.generateCoverageChart(coverage)}
        ${this.generatePerformanceMetrics()}
        ${this.generateDetailedResults()}
        ${this.generateRecommendations()}
        ${this.generateFooter()}
    </div>
    
    <script>
        ${this.getReportScripts()}
    </script>
</body>
</html>`;
  }

  /**
   * 生成报告样式
   * @returns {string} CSS样式
   */
  getReportStyles() {
    return `
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            background: #f5f7fa;
        }

        .report-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            margin-bottom: 30px;
            text-align: center;
        }

        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }

        .header .subtitle {
            font-size: 1.2em;
            opacity: 0.9;
        }

        .summary-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }

        .summary-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
        }

        .summary-card .number {
            font-size: 3em;
            font-weight: bold;
            margin-bottom: 10px;
        }

        .summary-card .label {
            font-size: 1.1em;
            color: #666;
        }

        .passed .number { color: #28a745; }
        .failed .number { color: #dc3545; }
        .total .number { color: #007bff; }
        .rate .number { color: #17a2b8; }

        .section {
            background: white;
            margin-bottom: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            overflow: hidden;
        }

        .section-header {
            background: #f8f9fa;
            padding: 20px;
            border-bottom: 1px solid #dee2e6;
        }

        .section-header h2 {
            color: #495057;
            font-size: 1.5em;
        }

        .section-content {
            padding: 20px;
        }

        .coverage-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
        }

        .coverage-item {
            display: flex;
            align-items: center;
            padding: 15px;
            background: #f8f9fa;
            border-radius: 8px;
        }

        .coverage-item .icon {
            font-size: 1.5em;
            margin-right: 10px;
        }

        .coverage-item.covered {
            background: #d4edda;
            color: #155724;
        }

        .coverage-item.not-covered {
            background: #f8d7da;
            color: #721c24;
        }

        .test-result {
            display: flex;
            align-items: center;
            padding: 15px;
            margin-bottom: 10px;
            border-radius: 8px;
            border-left: 4px solid;
        }

        .test-result.passed {
            background: #d4edda;
            border-color: #28a745;
        }

        .test-result.failed {
            background: #f8d7da;
            border-color: #dc3545;
        }

        .test-result .status {
            font-size: 1.2em;
            margin-right: 15px;
        }

        .test-result .name {
            flex: 1;
            font-weight: bold;
        }

        .test-result .duration {
            color: #666;
            font-size: 0.9em;
        }

        .test-result .error {
            margin-top: 10px;
            padding: 10px;
            background: rgba(220, 53, 69, 0.1);
            border-radius: 4px;
            font-family: monospace;
            font-size: 0.9em;
            color: #721c24;
        }

        .performance-metrics {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 15px;
        }

        .metric-card {
            text-align: center;
            padding: 20px;
            background: #f8f9fa;
            border-radius: 8px;
        }

        .metric-card .value {
            font-size: 2em;
            font-weight: bold;
            margin-bottom: 5px;
        }

        .metric-card .unit {
            color: #666;
            font-size: 0.9em;
        }

        .recommendations {
            background: #fff3cd;
            border: 1px solid #ffeaa7;
            border-radius: 8px;
            padding: 20px;
        }

        .recommendations h3 {
            color: #856404;
            margin-bottom: 15px;
        }

        .recommendations ul {
            list-style-type: none;
        }

        .recommendations li {
            padding: 8px 0;
            border-bottom: 1px solid #ffeaa7;
        }

        .recommendations li:last-child {
            border-bottom: none;
        }

        .footer {
            text-align: center;
            padding: 20px;
            color: #666;
            font-size: 0.9em;
        }

        .chart-container {
            height: 300px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .progress-bar {
            width: 100%;
            height: 20px;
            background: #e9ecef;
            border-radius: 10px;
            overflow: hidden;
            margin: 10px 0;
        }

        .progress-fill {
            height: 100%;
            background: linear-gradient(90deg, #28a745, #20c997);
            transition: width 0.3s ease;
        }

        @media (max-width: 768px) {
            .summary-grid {
                grid-template-columns: 1fr;
            }
            
            .coverage-grid {
                grid-template-columns: 1fr;
            }
            
            .performance-metrics {
                grid-template-columns: 1fr;
            }
        }
    `;
  }

  /**
   * 生成报告头部
   * @returns {string} HTML内容
   */
  generateHeader() {
    return `
        <div class="header">
            <h1>🧪 端到端测试报告</h1>
            <div class="subtitle">书签可视化管理器 - 测试执行时间: ${new Date(this.timestamp).toLocaleString('zh-CN')}</div>
        </div>
    `;
  }

  /**
   * 生成测试摘要
   * @param {Object} coverage - 覆盖率数据
   * @returns {string} HTML内容
   */
  generateSummary(coverage) {
    const { summary } = this.reportData;
    
    return `
        <div class="summary-grid">
            <div class="summary-card total">
                <div class="number">${summary.total}</div>
                <div class="label">总测试数</div>
            </div>
            <div class="summary-card passed">
                <div class="number">${summary.passed}</div>
                <div class="label">通过测试</div>
            </div>
            <div class="summary-card failed">
                <div class="number">${summary.failed}</div>
                <div class="label">失败测试</div>
            </div>
            <div class="summary-card rate">
                <div class="number">${summary.passRate}%</div>
                <div class="label">通过率</div>
            </div>
        </div>
        
        <div class="section">
            <div class="section-header">
                <h2>📊 测试进度</h2>
            </div>
            <div class="section-content">
                <div class="progress-bar">
                    <div class="progress-fill" style="width: ${summary.passRate}%"></div>
                </div>
                <p>总耗时: ${summary.totalDuration}ms | 平均每测试: ${Math.round(summary.totalDuration / summary.total)}ms</p>
            </div>
        </div>
    `;
  }

  /**
   * 生成覆盖率图表
   * @param {Object} coverage - 覆盖率数据
   * @returns {string} HTML内容
   */
  generateCoverageChart(coverage) {
    const coverageItems = [
      { name: '基础功能', key: 'basic', icon: '🔧' },
      { name: '搜索功能', key: 'search', icon: '🔍' },
      { name: 'UI交互', key: 'ui', icon: '🎨' },
      { name: '键盘导航', key: 'keyboard', icon: '⌨️' },
      { name: '错误处理', key: 'error', icon: '🚨' },
      { name: '性能测试', key: 'performance', icon: '⚡' },
      { name: '用户偏好', key: 'preferences', icon: '⚙️' },
      { name: '边界情况', key: 'edge', icon: '🎯' },
      { name: '浏览器兼容性', key: 'compatibility', icon: '🌐' }
    ];

    const coverageHTML = coverageItems.map(item => {
      const covered = coverage.coverage[item.key];
      return `
        <div class="coverage-item ${covered ? 'covered' : 'not-covered'}">
            <span class="icon">${covered ? '✅' : '❌'}</span>
            <span>${item.icon} ${item.name}</span>
        </div>
      `;
    }).join('');

    return `
        <div class="section">
            <div class="section-header">
                <h2>📋 测试覆盖率</h2>
            </div>
            <div class="section-content">
                <div class="coverage-grid">
                    ${coverageHTML}
                </div>
            </div>
        </div>
    `;
  }

  /**
   * 生成性能指标
   * @returns {string} HTML内容
   */
  generatePerformanceMetrics() {
    const results = this.reportData.results;
    const performanceTests = results.filter(r => r.name.includes('性能'));
    
    if (performanceTests.length === 0) {
      return '';
    }

    const avgDuration = Math.round(
      results.reduce((sum, r) => sum + r.duration, 0) / results.length
    );
    
    const maxDuration = Math.max(...results.map(r => r.duration));
    const minDuration = Math.min(...results.map(r => r.duration));

    return `
        <div class="section">
            <div class="section-header">
                <h2>⚡ 性能指标</h2>
            </div>
            <div class="section-content">
                <div class="performance-metrics">
                    <div class="metric-card">
                        <div class="value">${avgDuration}</div>
                        <div class="unit">平均耗时 (ms)</div>
                    </div>
                    <div class="metric-card">
                        <div class="value">${maxDuration}</div>
                        <div class="unit">最长耗时 (ms)</div>
                    </div>
                    <div class="metric-card">
                        <div class="value">${minDuration}</div>
                        <div class="unit">最短耗时 (ms)</div>
                    </div>
                    <div class="metric-card">
                        <div class="value">${this.reportData.summary.totalDuration}</div>
                        <div class="unit">总耗时 (ms)</div>
                    </div>
                </div>
            </div>
        </div>
    `;
  }

  /**
   * 生成详细测试结果
   * @returns {string} HTML内容
   */
  generateDetailedResults() {
    const resultsHTML = this.reportData.results.map(result => {
      const statusIcon = result.passed ? '✅' : '❌';
      const statusClass = result.passed ? 'passed' : 'failed';
      const errorHTML = result.error ? `<div class="error">错误: ${result.error}</div>` : '';
      
      return `
        <div class="test-result ${statusClass}">
            <div class="status">${statusIcon}</div>
            <div class="name">${result.name}</div>
            <div class="duration">${result.duration}ms</div>
            ${errorHTML}
        </div>
      `;
    }).join('');

    return `
        <div class="section">
            <div class="section-header">
                <h2>📝 详细测试结果</h2>
            </div>
            <div class="section-content">
                ${resultsHTML}
            </div>
        </div>
    `;
  }

  /**
   * 生成改进建议
   * @returns {string} HTML内容
   */
  generateRecommendations() {
    const { summary, results } = this.reportData;
    const recommendations = [];

    // 基于测试结果生成建议
    if (summary.passRate < 100) {
      recommendations.push('存在失败的测试用例，建议优先修复这些问题');
    }

    if (summary.totalDuration > 10000) {
      recommendations.push('测试执行时间较长，考虑优化测试性能或并行执行');
    }

    const slowTests = results.filter(r => r.duration > 2000);
    if (slowTests.length > 0) {
      recommendations.push(`发现 ${slowTests.length} 个耗时较长的测试，建议优化性能`);
    }

    const errorTests = results.filter(r => !r.passed);
    if (errorTests.length > 0) {
      recommendations.push('建议重点关注错误处理和边界情况的测试覆盖');
    }

    if (recommendations.length === 0) {
      recommendations.push('🎉 所有测试都通过了！代码质量良好，继续保持！');
    }

    const recommendationsHTML = recommendations.map(rec => `<li>💡 ${rec}</li>`).join('');

    return `
        <div class="section">
            <div class="section-header">
                <h2>💡 改进建议</h2>
            </div>
            <div class="section-content">
                <div class="recommendations">
                    <h3>基于测试结果的建议:</h3>
                    <ul>
                        ${recommendationsHTML}
                    </ul>
                </div>
            </div>
        </div>
    `;
  }

  /**
   * 生成报告脚本
   * @returns {string} JavaScript代码
   */
  getReportScripts() {
    return `
        // 报告交互功能
        document.addEventListener('DOMContentLoaded', function() {
            // 添加动画效果
            const progressFill = document.querySelector('.progress-fill');
            if (progressFill) {
                setTimeout(() => {
                    progressFill.style.width = progressFill.style.width;
                }, 500);
            }

            // 添加测试结果点击展开功能
            const testResults = document.querySelectorAll('.test-result');
            testResults.forEach(result => {
                result.addEventListener('click', function() {
                    const error = this.querySelector('.error');
                    if (error) {
                        error.style.display = error.style.display === 'none' ? 'block' : 'none';
                    }
                });
            });

            // 添加打印功能
            const printButton = document.createElement('button');
            printButton.textContent = '🖨️ 打印报告';
            printButton.style.cssText = \`
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 10px 20px;
                background: #007bff;
                color: white;
                border: none;
                border-radius: 5px;
                cursor: pointer;
                z-index: 1000;
            \`;
            printButton.addEventListener('click', () => window.print());
            document.body.appendChild(printButton);
        });

        // 报告数据
        window.testReportData = ${JSON.stringify(this.reportData, null, 2)};
    `;
  }

  /**
   * 生成报告页脚
   * @returns {string} HTML内容
   */
  generateFooter() {
    return `
        <div class="footer">
            <p>📅 报告生成时间: ${new Date(this.timestamp).toLocaleString('zh-CN')}</p>
            <p>🔧 书签可视化管理器 - 端到端测试系统</p>
        </div>
    `;
  }

  /**
   * 保存报告到文件
   * @param {Object} testResults - 测试结果
   * @param {string} filename - 文件名
   * @returns {string} 报告内容
   */
  saveReport(testResults, filename = 'test-report.html') {
    const reportHTML = this.generateReport(testResults);
    
    // 在浏览器环境中下载文件
    if (typeof window !== 'undefined' && window.document) {
      const blob = new Blob([reportHTML], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
    
    return reportHTML;
  }
}

export default TestReportGenerator;