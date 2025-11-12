/**
 * 应用程序常量配置
 * 集中管理所有配置项和常量
 */

export const CACHE_CONFIG = {
  // 内存缓存过期时间 (5分钟)
  MEMORY_CACHE_EXPIRY: 5 * 60 * 1000,
  
  // 本地存储缓存过期时间 (24小时)
  LOCAL_STORAGE_EXPIRY: 24 * 60 * 60 * 1000,
  
  // 本地存储键名
  LOCAL_STORAGE_KEY: 'bookmark_manager_cache',
  
  // 最大缓存大小
  MAX_CACHE_SIZE: 1000
};

export const ERROR_CONFIG = {
  // 最大重试次数
  MAX_RETRY_ATTEMPTS: 3,
  
  // 重试延迟 (毫秒)
  RETRY_DELAY: 1000,
  
  // 错误日志最大条数
  MAX_ERROR_LOG_SIZE: 100
};

export const UI_CONFIG = {
  // 搜索防抖延迟 (毫秒)
  SEARCH_DEBOUNCE_DELAY: 300,
  
  // 最小搜索字符数
  MIN_SEARCH_LENGTH: 2,
  
  // 每页显示的书签数量 (虚拟滚动)
  BOOKMARKS_PER_PAGE: 50,
  
  // 动画持续时间
  ANIMATION_DURATION: 200
};

export const BOOKMARK_CONFIG = {
  // 书签标题最大长度
  MAX_TITLE_LENGTH: 200,
  
  // 默认书签标题
  DEFAULT_TITLE: '未命名书签',
  
  // 气泡显示文本最大长度
  MAX_BUBBLE_TEXT_LENGTH: 10
};

export const GRADIENTS = [
  'linear-gradient(to top, #a18cd1 0%, #fbc2eb 100%)',
  'linear-gradient(120deg, #84fab0 0%, #8fd3f4 100%)',
  'linear-gradient(to right, #ff8177 0%, #ff867a 0%, #ff8c7f 21%, #f99185 52%, #cf556c 78%, #b12a5b 100%)',
  'linear-gradient(120deg, #f6d365 0%, #fda085 100%)',
  'linear-gradient(to top, #d299c2 0%, #fef9d7 100%)',
  'linear-gradient(to right, #4facfe 0%, #00f2fe 100%)',
  'linear-gradient(to top, #accbee 0%, #e7f0fd 100%)',
  'linear-gradient(to top, #48c6ef 0%, #6f86d6 100%)'
];

export const FUSE_CONFIG = {
  keys: ['title', 'url'],
  threshold: 0.4,
  includeScore: true,
  shouldSort: true,
  ignoreLocation: true,
  minMatchCharLength: 2
};

export const ERROR_MESSAGES = {
  API_UNAVAILABLE: '书签功能暂时不可用，请检查浏览器权限设置',
  PERMISSION_DENIED: '需要书签访问权限，请在扩展设置中启用',
  DATA_FETCH_ERROR: '无法加载书签数据，请稍后重试',
  SEARCH_ERROR: '搜索功能暂时不可用，请刷新页面重试',
  RENDER_ERROR: '显示书签时出现问题，请刷新页面',
  VALIDATION_ERROR: '书签数据格式异常，请检查书签设置',
  UNKNOWN_ERROR: '发生未知错误，请刷新页面或重启浏览器'
};

export default {
  CACHE_CONFIG,
  ERROR_CONFIG,
  UI_CONFIG,
  BOOKMARK_CONFIG,
  GRADIENTS,
  FUSE_CONFIG,
  ERROR_MESSAGES
};