/**
 * 后台脚本 - 处理扩展的后台任务
 */

// 扩展安装时的初始化
chrome.runtime.onInstalled.addListener((details) => {
  console.log('书签管理器已安装');
  
  if (details.reason === 'install') {
    // 首次安装时设置默认配置
    chrome.storage.sync.set({
      theme: 'auto',
      layout: 'compact',
      adaptiveLayout: true,
      animationsEnabled: true,
      showFavicons: true,
      showUrls: true,
      itemsPerPage: 20
    });
  }
});

// 处理快捷键命令
chrome.commands.onCommand.addListener((command) => {
  switch (command) {
    case 'open-bookmark-manager':
      chrome.action.openPopup();
      break;
    case 'toggle-theme':
      toggleTheme();
      break;
  }
});

/**
 * 切换主题
 */
async function toggleTheme() {
  try {
    const result = await chrome.storage.sync.get(['theme']);
    const currentTheme = result.theme || 'auto';
    
    const themes = ['auto', 'light', 'dark', 'blue', 'green'];
    const currentIndex = themes.indexOf(currentTheme);
    const nextIndex = (currentIndex + 1) % themes.length;
    const nextTheme = themes[nextIndex];
    
    await chrome.storage.sync.set({ theme: nextTheme });
    
    // 通知popup更新主题
    chrome.runtime.sendMessage({
      type: 'themeChanged',
      theme: nextTheme
    });
    
  } catch (error) {
    console.error('切换主题失败:', error);
  }
}

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'getBookmarks':
      handleGetBookmarks(sendResponse);
      return true; // 保持消息通道开放
      
    case 'addBookmark':
      handleAddBookmark(message.data, sendResponse);
      return true;
      
    case 'updateBookmark':
      handleUpdateBookmark(message.data, sendResponse);
      return true;
      
    case 'deleteBookmark':
      handleDeleteBookmark(message.data, sendResponse);
      return true;
  }
});

/**
 * 获取书签
 */
async function handleGetBookmarks(sendResponse) {
  try {
    const bookmarks = await chrome.bookmarks.getTree();
    sendResponse({ success: true, data: bookmarks });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

/**
 * 添加书签
 */
async function handleAddBookmark(bookmarkData, sendResponse) {
  try {
    const bookmark = await chrome.bookmarks.create(bookmarkData);
    sendResponse({ success: true, data: bookmark });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

/**
 * 更新书签
 */
async function handleUpdateBookmark(bookmarkData, sendResponse) {
  try {
    const { id, ...updateData } = bookmarkData;
    const bookmark = await chrome.bookmarks.update(id, updateData);
    sendResponse({ success: true, data: bookmark });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

/**
 * 删除书签
 */
async function handleDeleteBookmark(bookmarkId, sendResponse) {
  try {
    await chrome.bookmarks.remove(bookmarkId);
    sendResponse({ success: true });
  } catch (error) {
    sendResponse({ success: false, error: error.message });
  }
}

// 监听书签变化
chrome.bookmarks.onCreated.addListener((id, bookmark) => {
  // 通知popup书签已创建
  chrome.runtime.sendMessage({
    type: 'bookmarkCreated',
    data: { id, bookmark }
  });
});

chrome.bookmarks.onRemoved.addListener((id, removeInfo) => {
  // 通知popup书签已删除
  chrome.runtime.sendMessage({
    type: 'bookmarkRemoved',
    data: { id, removeInfo }
  });
});

chrome.bookmarks.onChanged.addListener((id, changeInfo) => {
  // 通知popup书签已更改
  chrome.runtime.sendMessage({
    type: 'bookmarkChanged',
    data: { id, changeInfo }
  });
});

console.log('书签管理器后台脚本已加载');