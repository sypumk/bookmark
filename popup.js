/**
 * 书签管理器主文件
 */

// 全局变量
let appearanceManager = null;
let bookmarkService = null;
let searchController = null;
let bookmarkShareService = null;

// DOM元素
const elements = {
    app: null,
    searchInput: null,
    bookmarkList: null,
    emptyState: null,
    bookmarkCount: null,
    settingsBtn: null,
    clearSearchBtn: null,
    filterChips: null
};

/**
 * 应用初始化
 */
async function initializeApp() {
    try {
        console.log('初始化书签管理器...');

        // 调试：检查窗口尺寸
        console.log('窗口尺寸:', window.innerWidth, 'x', window.innerHeight);
        console.log('文档尺寸:', document.documentElement.clientWidth, 'x', document.documentElement.clientHeight);

        // 调试：检查权限
        console.log('Chrome API可用性:');
        console.log('- bookmarks:', !!chrome.bookmarks);
        console.log('- tabs:', !!chrome.tabs);
        console.log('- storage:', !!chrome.storage);

        // 显示加载状态
        showLoadingState();

        // 获取DOM元素
        initializeElements();

        // 优先绑定事件 - 确保菜单按钮立即可用
        console.log('绑定事件...');
        bindEvents();

        // 初始化外观管理器（异步，不阻塞事件绑定）
        console.log('初始化外观管理器...');
        initializeAppearanceManager().then(manager => {
            appearanceManager = manager;
            console.log('外观管理器初始化完成');
        }).catch(error => {
            console.error('外观管理器初始化失败:', error);
            appearanceManager = createFallbackAppearanceManager();
        });

        // 初始化其他服务（异步）
        console.log('初始化服务...');
        initializeServices().catch(error => {
            console.error('服务初始化失败:', error);
        });

        // 初始化分享服务
        console.log('初始化分享服务...');
        bookmarkShareService = new BookmarkShareService();
        bookmarkShareService.init();

        // 检查分享链接
        bookmarkShareService.checkShareLink();

        // 加载书签数据（异步，不阻塞界面显示）
        console.log('加载书签数据...');
        loadBookmarks().catch(error => {
            console.error('加载书签失败:', error);
            createSampleBookmarks();
        });

        // 隐藏加载状态
        hideLoadingState();

        console.log('书签管理器初始化完成');

    } catch (error) {
        console.error('应用初始化失败:', error);
        // 即使初始化失败，也要确保基本的事件绑定
        try {
            bindEvents();
        } catch (bindError) {
            console.error('事件绑定失败:', bindError);
        }
        showErrorState(error.message);
    }
}

/**
 * 显示加载状态
 */
function showLoadingState() {
    const loadingOverlay = document.createElement('div');
    loadingOverlay.className = 'appearance-loading';
    loadingOverlay.id = 'loading-overlay';
    loadingOverlay.style.pointerEvents = 'none'; // 确保不阻止点击事件
    loadingOverlay.innerHTML = `
        <div class="appearance-loading-content">
            <div class="appearance-loading-spinner"></div>
            <div class="appearance-loading-text">正在加载...</div>
        </div>
    `;
    document.body.appendChild(loadingOverlay);
}

/**
 * 隐藏加载状态
 */
function hideLoadingState() {
    const loadingOverlay = document.getElementById('loading-overlay');
    if (loadingOverlay) {
        loadingOverlay.classList.add('hide');
        setTimeout(() => {
            if (loadingOverlay.parentNode) {
                loadingOverlay.parentNode.removeChild(loadingOverlay);
            }
        }, 350);
    }
}

/**
 * 显示错误状态
 */
function showErrorState(message) {
    hideLoadingState();

    const errorOverlay = document.createElement('div');
    errorOverlay.className = 'error-overlay';
    errorOverlay.innerHTML = `
        <div class="error-content">
            <div class="error-icon">⚠️</div>
            <h3>加载失败</h3>
            <p>${message}</p>
            <button class="btn btn-primary" onclick="location.reload()">重新加载</button>
        </div>
    `;
    document.body.appendChild(errorOverlay);
}

/**
 * 初始化DOM元素
 */
function initializeElements() {
    elements.app = document.getElementById('app');
    elements.searchInput = document.getElementById('search-input');
    elements.bookmarkList = document.getElementById('bookmark-list');
    elements.emptyState = document.getElementById('empty-state');
    elements.bookmarkCount = document.getElementById('bookmark-count');
    elements.settingsBtn = document.getElementById('settings-btn');
    elements.clearSearchBtn = document.getElementById('clear-search');
    elements.filterChips = document.querySelectorAll('.filter-chip');

    // 调试：检查所有元素是否找到
    console.log('DOM元素初始化结果:');
    console.log('- app:', !!elements.app);
    console.log('- searchInput:', !!elements.searchInput);
    console.log('- bookmarkList:', !!elements.bookmarkList);
    console.log('- emptyState:', !!elements.emptyState);
    console.log('- bookmarkCount:', !!elements.bookmarkCount);
    console.log('- settingsBtn:', !!elements.settingsBtn);
    console.log('- clearSearchBtn:', !!elements.clearSearchBtn);
    console.log('- filterChips:', elements.filterChips.length);

    // 特别检查菜单按钮
    const menuBtn = document.getElementById('menu-btn');
    console.log('- menuBtn:', !!menuBtn, menuBtn);
}

/**
 * 初始化外观管理器
 */
async function initializeAppearanceManager() {
    try {
        console.log('初始化外观管理器...');

        // 检查必要的类是否已加载
        if (typeof AppearanceManager === 'undefined') {
            console.warn('AppearanceManager未加载，使用降级管理器');
            return createFallbackAppearanceManager();
        }

        const manager = new AppearanceManager();
        await manager.init();
        console.log('外观管理器初始化完成');
        return manager;
    } catch (error) {
        console.error('外观管理器初始化失败:', error);
        // 返回一个简化的管理器以确保基本功能
        return createFallbackAppearanceManager();
    }
}

/**
 * 初始化服务
 */
async function initializeServices() {
    try {
        // 检查书签权限
        if (!chrome.bookmarks) {
            throw new Error('没有书签访问权限');
        }

        // 初始化访问频率跟踪器
        accessFrequencyTracker = new SimpleAccessTracker();
        await accessFrequencyTracker.init();

        console.log('服务初始化完成');
    } catch (error) {
        console.error('服务初始化失败:', error);
        showMessage('初始化失败：' + error.message, 'error');
    }
}

/**
 * 创建降级的外观管理器
 */
function createFallbackAppearanceManager() {
    return {
        getThemeManager: () => null,
        getLayoutManager: () => null,
        getVisualEffectsManager: () => ({ areAnimationsEnabled: () => false }),
        openSettings: () => console.log('设置功能暂不可用'),
        destroy: () => { }
    };
}

/**
 * 绑定事件
 */
function bindEvents() {
    // 菜单按钮
    const menuBtn = document.getElementById('menu-btn');
    console.log('菜单按钮元素:', menuBtn);
    if (menuBtn) {
        console.log('绑定菜单按钮点击事件');
        menuBtn.addEventListener('click', (e) => {
            console.log('菜单按钮被点击');
            e.preventDefault();
            e.stopPropagation();
            showMainMenu();
        });
    } else {
        console.error('找不到菜单按钮元素 #menu-btn');
    }

    // 设置按钮
    if (elements.settingsBtn) {
        elements.settingsBtn.addEventListener('click', () => {
            appearanceManager.openSettings();
        });
    }

    // 搜索输入
    if (elements.searchInput) {
        elements.searchInput.addEventListener('input', handleSearch);
        elements.searchInput.addEventListener('keydown', handleSearchKeydown);
    }

    // 清除搜索按钮
    if (elements.clearSearchBtn) {
        elements.clearSearchBtn.addEventListener('click', clearSearch);
    }

    // 过滤器芯片
    elements.filterChips.forEach(chip => {
        chip.addEventListener('click', handleFilterClick);
    });



    // 外观变化事件
    document.addEventListener('appearanceChanged', handleAppearanceChange);

    // 键盘快捷键
    document.addEventListener('keydown', handleGlobalKeydown);

    // 监听来自background的书签变化消息
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
        if (message.type === 'bookmarkCreated' || 
            message.type === 'bookmarkRemoved' || 
            message.type === 'bookmarkChanged') {
            console.log('收到书签变化通知:', message.type);
            // 重新加载书签数据
            loadBookmarks().catch(error => {
                console.error('重新加载书签失败:', error);
            });
        }
    });

    console.log('事件绑定完成');
}

// 搜索防抖定时器
let searchDebounceTimer = null;

/**
 * 处理搜索
 */
function handleSearch(e) {
    const query = e.target.value.trim();

    // 显示/隐藏清除按钮
    if (query) {
        elements.clearSearchBtn.style.opacity = '1';
    } else {
        elements.clearSearchBtn.style.opacity = '0';
    }

    // 清除之前的定时器
    if (searchDebounceTimer) {
        clearTimeout(searchDebounceTimer);
    }

    // 防抖延迟执行搜索
    searchDebounceTimer = setTimeout(() => {
        performSearch(query);
        searchDebounceTimer = null;
    }, 300);
}

/**
 * 处理搜索键盘事件
 */
function handleSearchKeydown(e) {
    if (e.key === 'Escape') {
        clearSearch();
    } else if (e.key === 'Enter') {
        // 如果有搜索结果，打开第一个书签
        const firstBookmark = elements.bookmarkList.querySelector('.bookmark-item');
        if (firstBookmark) {
            firstBookmark.click();
        }
    }
}

/**
 * 清除搜索
 */
function clearSearch() {
    elements.searchInput.value = '';
    elements.clearSearchBtn.style.opacity = '0';
    performSearch('');
    elements.searchInput.focus();
}

// 存储当前的书签数据
let currentBookmarksData = [];
let accessFrequencyTracker = null;
let currentFilter = 'all'; // 当前激活的过滤器

/**
 * 执行搜索
 */
function performSearch(query) {
    console.log('搜索:', query);

    if (!query.trim()) {
        // 如果搜索为空，重新应用当前过滤器而不是显示所有书签
        applyFilter(currentFilter);
        return;
    }

    // 先根据当前过滤器获取基础数据
    let baseBookmarks = currentBookmarksData;
    
    if (currentFilter === 'recent') {
        baseBookmarks = currentBookmarksData.filter(bookmark => {
            const isRecentlyAdded = isRecentBookmark(bookmark.dateAdded);
            const isRecentlyAccessed = accessFrequencyTracker ?
                accessFrequencyTracker.isRecentlyAccessed(bookmark.url) : false;
            return isRecentlyAdded || isRecentlyAccessed;
        });
    } else if (currentFilter === 'frequent') {
        baseBookmarks = currentBookmarksData.filter(bookmark => {
            return accessFrequencyTracker ?
                accessFrequencyTracker.isFrequentlyUsed(bookmark.url) : false;
        });
    }

    // 在基础数据中进行搜索
    const filteredBookmarks = baseBookmarks.filter(bookmark => {
        const title = bookmark.title.toLowerCase();
        const url = bookmark.url.toLowerCase();
        const searchTerm = query.toLowerCase();

        return title.includes(searchTerm) || url.includes(searchTerm);
    });

    // 显示过滤后的结果
    if (filteredBookmarks.length === 0) {
        // 显示搜索无结果的特殊空状态
        elements.bookmarkList.innerHTML = '';
        showSearchEmptyState(query);
    } else {
        displayBookmarksData(filteredBookmarks);

        // 高亮搜索结果
        if (appearanceManager && appearanceManager.getVisualEffectsManager().areAnimationsEnabled()) {
            const bookmarkItems = elements.bookmarkList.querySelectorAll('.bookmark-item');
            bookmarkItems.forEach(item => {
                setTimeout(() => {
                    appearanceManager.getVisualEffectsManager().highlight(item);
                }, Math.random() * 200);
            });
        }
    }

    console.log(`搜索"${query}"找到 ${filteredBookmarks.length} 个结果`);
}

/**
 * 显示搜索无结果的空状态
 */
function showSearchEmptyState(query) {
    const emptyState = document.createElement('div');
    emptyState.className = 'filter-empty-state';
    emptyState.innerHTML = `
        <div class="empty-icon">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.35-4.35"></path>
            </svg>
        </div>
        <h3 class="empty-title">未找到匹配的书签</h3>
        <p class="empty-description">没有找到包含"${query}"的书签<br>试试其他关键词吧</p>
    `;
    elements.bookmarkList.appendChild(emptyState);
}

/**
 * 处理过滤器点击
 */
function handleFilterClick(e) {
    const chip = e.target;
    const filter = chip.dataset.filter;

    // 更新激活状态
    elements.filterChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');

    // 应用过滤器
    applyFilter(filter);

    // 动画效果
    if (appearanceManager.getVisualEffectsManager().areAnimationsEnabled()) {
        appearanceManager.getVisualEffectsManager().ripple(chip, e);
    }
}

/**
 * 应用过滤器
 */
function applyFilter(filter) {
    console.log('应用过滤器:', filter);

    // 保存当前过滤器状态
    currentFilter = filter;

    // 显示/隐藏过滤器提示
    updateFilterHint(filter);

    let filteredBookmarks = [];

    switch (filter) {
        case 'recent':
            // 显示最近添加或访问的书签
            filteredBookmarks = currentBookmarksData.filter(bookmark => {
                // 检查是否为最近添加的书签（7天内）
                const isRecentlyAdded = isRecentBookmark(bookmark.dateAdded);
                // 检查是否为最近访问的书签
                const isRecentlyAccessed = accessFrequencyTracker ?
                    accessFrequencyTracker.isRecentlyAccessed(bookmark.url) : false;

                return isRecentlyAdded || isRecentlyAccessed;
            });

            // 按最后访问时间或添加时间排序
            filteredBookmarks.sort((a, b) => {
                const aLastAccess = accessFrequencyTracker ?
                    accessFrequencyTracker.getAccessData(a.url).lastAccess : a.dateAdded;
                const bLastAccess = accessFrequencyTracker ?
                    accessFrequencyTracker.getAccessData(b.url).lastAccess : b.dateAdded;
                return bLastAccess - aLastAccess;
            });
            break;

        case 'frequent':
            // 显示常用书签
            filteredBookmarks = currentBookmarksData.filter(bookmark => {
                return accessFrequencyTracker ?
                    accessFrequencyTracker.isFrequentlyUsed(bookmark.url) : false;
            });

            // 按访问次数排序
            filteredBookmarks.sort((a, b) => {
                const aCount = accessFrequencyTracker ?
                    accessFrequencyTracker.getAccessData(a.url).count : 0;
                const bCount = accessFrequencyTracker ?
                    accessFrequencyTracker.getAccessData(b.url).count : 0;
                return bCount - aCount;
            });
            break;

        case 'all':
        default:
            filteredBookmarks = currentBookmarksData;
            break;
    }

    console.log(`过滤器"${filter}"显示 ${filteredBookmarks.length} 个书签`);

    // 调试信息
    if (filter === 'recent' && accessFrequencyTracker) {
        const recentAccesses = accessFrequencyTracker.getRecentBookmarks();
        console.log('最近访问的书签:', recentAccesses.length, '个');
    }

    if (filter === 'frequent' && accessFrequencyTracker) {
        const frequentAccesses = accessFrequencyTracker.getFrequentBookmarks();
        console.log('常用书签:', frequentAccesses.length, '个');
    }

    // 如果没有结果，显示过滤器特定的空状态
    if (filteredBookmarks.length === 0) {
        let message = '';
        switch (filter) {
            case 'recent':
                message = '暂无最近书签';
                break;
            case 'frequent':
                message = '暂无常用书签';
                break;
        }

        if (message) {
            showFilterEmptyState(message);
        } else {
            // 对于"全部"过滤器，使用通用的显示逻辑
            displayBookmarksData(filteredBookmarks);
        }
    } else {
        // 有结果时正常显示
        displayBookmarksData(filteredBookmarks);
    }
}

/**
 * 更新过滤器提示
 */
function updateFilterHint(filter) {
    // 移除旧的提示
    const oldHint = document.querySelector('.filter-hint');
    if (oldHint) {
        oldHint.remove();
    }

    // 在"最近"和"常用"过滤器下显示提示
    if (filter === 'recent' || filter === 'frequent') {
        const searchSection = document.querySelector('.search-section');
        const hint = document.createElement('div');
        hint.className = 'filter-hint';
        hint.innerHTML = `
            <svg class="icon icon-sm" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/>
                <path d="M12 16v-4M12 8h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <span>在此视图中只能查看，如需编辑或删除请切换到"全部"</span>
        `;
        searchSection.appendChild(hint);
    }
}

/**
 * 显示过滤器空状态
 */
function showFilterEmptyState(message) {
    let description = '';
    let icon = '';

    // 根据消息类型添加描述和图标
    if (message.includes('常用书签')) {
        description = '<p class="empty-description">点击书签2次以上会显示在这里<br>帮助你快速找到常用的网站</p>';
        icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
        </svg>`;
    } else if (message.includes('最近')) {
        description = '<p class="empty-description">最近7天内添加或访问的书签会显示在这里</p>';
        icon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
        </svg>`;
    }

    // 清空书签列表并显示过滤器空状态
    elements.bookmarkList.innerHTML = `
        <div class="filter-empty-state">
            <div class="empty-icon">
                ${icon || `<svg viewBox="0 0 24 24" width="48" height="48">
                    <path d="M19 21l-7-5-7 5V5a2 2 0 012-2h10a2 2 0 012 2z" 
                          stroke="currentColor" stroke-width="2" fill="none"/>
                </svg>`}
            </div>
            <h3 class="empty-title">${message}</h3>
            ${description}
        </div>
    `;

    // 隐藏通用的空状态
    updateEmptyState(false);

    // 更新书签计数
    updateBookmarkCount(0);
}



/**
 * 显示主菜单
 */
function showMainMenu() {
    console.log('显示主菜单');
    // 创建菜单
    const menu = document.createElement('div');
    menu.className = 'main-menu';
    menu.innerHTML = `
        <div class="menu-backdrop"></div>
        <div class="menu-content">
            <div class="menu-header">
                <h3>菜单</h3>
                <button class="btn btn-icon close-menu-btn">
                    <svg class="icon" viewBox="0 0 24 24">
                        <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                        <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
            </div>
            <div class="menu-body">
                <button class="menu-item" data-action="share-bookmarks">
                    <svg class="icon" viewBox="0 0 24 24">
                        <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" stroke="currentColor" stroke-width="2" fill="none"/>
                        <polyline points="16,6 12,2 8,6" stroke="currentColor" stroke-width="2" fill="none"/>
                        <line x1="12" y1="2" x2="12" y2="15" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    分享书签
                </button>
                <button class="menu-item" data-action="import-bookmarks">
                    <svg class="icon" viewBox="0 0 24 24">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="2" fill="none"/>
                        <polyline points="14,2 14,8 20,8" stroke="currentColor" stroke-width="2" fill="none"/>
                        <line x1="16" y1="13" x2="8" y2="13" stroke="currentColor" stroke-width="2"/>
                        <line x1="16" y1="17" x2="8" y2="17" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    导入书签
                </button>
                <button class="menu-item" data-action="export-bookmarks">
                    <svg class="icon" viewBox="0 0 24 24">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="2" fill="none"/>
                        <polyline points="14,2 14,8 20,8" stroke="currentColor" stroke-width="2" fill="none"/>
                        <line x1="12" y1="11" x2="12" y2="21" stroke="currentColor" stroke-width="2"/>
                        <polyline points="7,16 12,21 17,16" stroke="currentColor" stroke-width="2" fill="none"/>
                    </svg>
                    导出书签
                </button>
                <div class="menu-separator"></div>
                <button class="menu-item" data-action="refresh">
                    <svg class="icon" viewBox="0 0 24 24">
                        <polyline points="23,4 23,10 17,10" stroke="currentColor" stroke-width="2" fill="none"/>
                        <polyline points="1,20 1,14 7,14" stroke="currentColor" stroke-width="2" fill="none"/>
                        <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" stroke="currentColor" stroke-width="2" fill="none"/>
                    </svg>
                    刷新书签
                </button>
                <button class="menu-item" data-action="clear-cache">
                    <svg class="icon" viewBox="0 0 24 24">
                        <polyline points="3,6 5,6 21,6" stroke="currentColor" stroke-width="2" fill="none"/>
                        <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="currentColor" stroke-width="2" fill="none"/>
                    </svg>
                    清除缓存
                </button>
                <div class="menu-separator"></div>
                <button class="menu-item" data-action="about">
                    <svg class="icon" viewBox="0 0 24 24">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2" fill="none"/>
                        <path d="M9,9h0a3,3,0,0,1,6,0c0,2-3,3-3,3" stroke="currentColor" stroke-width="2" fill="none"/>
                        <path d="M12,17h0" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    关于
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(menu);

    // 显示菜单
    setTimeout(() => {
        menu.classList.add('show');
    }, 10);

    // 绑定菜单事件
    bindMenuEvents(menu);
}

/**
 * 绑定菜单事件
 */
function bindMenuEvents(menu) {
    // 关闭按钮
    menu.querySelector('.close-menu-btn').addEventListener('click', () => {
        closeMainMenu(menu);
    });

    // 背景点击关闭
    menu.querySelector('.menu-backdrop').addEventListener('click', () => {
        closeMainMenu(menu);
    });

    // 菜单项点击
    menu.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', () => {
            const action = item.dataset.action;
            handleMenuAction(action);
            closeMainMenu(menu);
        });
    });

    // ESC键关闭
    const handleEsc = (e) => {
        if (e.key === 'Escape') {
            closeMainMenu(menu);
            document.removeEventListener('keydown', handleEsc);
        }
    };
    document.addEventListener('keydown', handleEsc);
}

/**
 * 关闭主菜单
 */
function closeMainMenu(menu) {
    menu.classList.remove('show');
    setTimeout(() => {
        if (menu.parentNode) {
            menu.parentNode.removeChild(menu);
        }
    }, 300);
}

/**
 * 处理菜单操作
 */
async function handleMenuAction(action) {
    switch (action) {
        case 'share-bookmarks':
            if (bookmarkShareService) {
                // 如果没有选中书签，提示用户先选择
                if (bookmarkShareService.selectedBookmarks.size === 0) {
                    showMessage('请先按住 Ctrl/Cmd 点击书签来选择要分享的书签', 'info');
                } else {
                    bookmarkShareService.showShareDialog();
                }
            }
            break;
        case 'import-bookmarks':
            if (bookmarkShareService) {
                bookmarkShareService.showImportDialog();
            }
            break;
        case 'export-bookmarks':
            showExportDialog();
            break;
        case 'refresh':
            await loadBookmarks();
            showMessage('书签已刷新', 'success');
            break;
        case 'clear-cache':
            if (accessFrequencyTracker) {
                await accessFrequencyTracker.cleanup(0); // 清除所有缓存
                showMessage('缓存已清除', 'success');
            }
            break;
        case 'about':
            showAboutDialog();
            break;
        default:
            console.log('未知菜单操作:', action);
    }
}

/**
 * 显示导出对话框
 */
function showExportDialog() {
    const dialog = document.createElement('div');
    dialog.className = 'export-dialog';
    dialog.innerHTML = `
        <div class="dialog-backdrop"></div>
        <div class="dialog-content">
            <div class="dialog-header">
                <h3>导出书签</h3>
                <button class="btn btn-icon close-dialog-btn">
                    <svg class="icon" viewBox="0 0 24 24">
                        <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                        <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
            </div>
            <div class="dialog-body">
                <div class="export-info">
                    <p>选择导出格式和范围</p>
                </div>
                
                <div class="export-options">
                    <div class="option-group">
                        <label>导出格式:</label>
                        <div class="radio-group">
                            <label class="radio-option">
                                <input type="radio" name="exportFormat" value="json" checked>
                                <span>JSON 格式 (推荐)</span>
                            </label>
                            <label class="radio-option">
                                <input type="radio" name="exportFormat" value="html">
                                <span>HTML 格式</span>
                            </label>
                            <label class="radio-option">
                                <input type="radio" name="exportFormat" value="csv">
                                <span>CSV 格式</span>
                            </label>
                        </div>
                    </div>
                    
                    <div class="option-group">
                        <label>导出范围:</label>
                        <div class="radio-group">
                            <label class="radio-option">
                                <input type="radio" name="exportScope" value="all" checked>
                                <span>所有书签</span>
                            </label>
                            <label class="radio-option">
                                <input type="radio" name="exportScope" value="recent">
                                <span>最近书签</span>
                            </label>
                            <label class="radio-option">
                                <input type="radio" name="exportScope" value="frequent">
                                <span>常用书签</span>
                            </label>
                        </div>
                    </div>
                    
                    <div class="option-group">
                        <label class="setting-checkbox">
                            <input type="checkbox" id="include-metadata" checked>
                            <span class="checkmark"></span>
                            包含元数据 (添加时间、访问次数等)
                        </label>
                    </div>
                </div>
                
                <div class="export-preview" id="export-preview" style="display: none;">
                    <h4>导出预览</h4>
                    <div class="preview-stats"></div>
                </div>
            </div>
            <div class="dialog-footer">
                <button class="btn btn-secondary cancel-btn">取消</button>
                <button class="btn preview-btn">预览</button>
                <button class="btn btn-primary export-btn">导出</button>
            </div>
        </div>
    `;

    document.body.appendChild(dialog);

    // 显示对话框
    setTimeout(() => {
        dialog.classList.add('show');
    }, 10);

    // 绑定事件
    bindExportDialogEvents(dialog);
}

/**
 * 绑定导出对话框事件
 */
function bindExportDialogEvents(dialog) {
    const closeDialog = () => {
        dialog.classList.remove('show');
        setTimeout(() => {
            if (dialog.parentNode) {
                dialog.parentNode.removeChild(dialog);
            }
        }, 300);
    };

    // 关闭按钮
    dialog.querySelector('.close-dialog-btn').addEventListener('click', closeDialog);
    dialog.querySelector('.cancel-btn').addEventListener('click', closeDialog);

    // 背景点击关闭
    dialog.querySelector('.dialog-backdrop').addEventListener('click', closeDialog);

    // 预览按钮
    dialog.querySelector('.preview-btn').addEventListener('click', () => {
        showExportPreview(dialog);
    });

    // 导出按钮
    dialog.querySelector('.export-btn').addEventListener('click', async () => {
        await performExport(dialog);
        closeDialog();
    });
}

/**
 * 显示导出预览
 */
async function showExportPreview(dialog) {
    try {
        const format = dialog.querySelector('input[name="exportFormat"]:checked').value;
        const scope = dialog.querySelector('input[name="exportScope"]:checked').value;
        const includeMetadata = dialog.querySelector('#include-metadata').checked;

        // 获取要导出的书签
        const bookmarksToExport = await getBookmarksForExport(scope);

        // 显示预览
        const preview = dialog.querySelector('#export-preview');
        const stats = preview.querySelector('.preview-stats');

        stats.innerHTML = `
            <div class="export-stats">
                <div class="stat-item">
                    <strong>书签数量:</strong> ${bookmarksToExport.length}
                </div>
                <div class="stat-item">
                    <strong>导出格式:</strong> ${getFormatDisplayName(format)}
                </div>
                <div class="stat-item">
                    <strong>导出范围:</strong> ${getScopeDisplayName(scope)}
                </div>
                <div class="stat-item">
                    <strong>包含元数据:</strong> ${includeMetadata ? '是' : '否'}
                </div>
            </div>
            
            <div class="bookmark-sample">
                <h5>书签示例 (前5个):</h5>
                <ul class="sample-list">
                    ${bookmarksToExport.slice(0, 5).map(bookmark => `
                        <li>
                            <strong>${bookmark.title}</strong>
                            <span class="bookmark-url">${bookmark.url}</span>
                        </li>
                    `).join('')}
                    ${bookmarksToExport.length > 5 ? `<li class="more-items">还有 ${bookmarksToExport.length - 5} 个书签...</li>` : ''}
                </ul>
            </div>
        `;

        preview.style.display = 'block';

    } catch (error) {
        console.error('生成预览失败:', error);
        showMessage('生成预览失败: ' + error.message, 'error');
    }
}

/**
 * 执行导出
 */
async function performExport(dialog) {
    try {
        const format = dialog.querySelector('input[name="exportFormat"]:checked').value;
        const scope = dialog.querySelector('input[name="exportScope"]:checked').value;
        const includeMetadata = dialog.querySelector('#include-metadata').checked;

        // 获取要导出的书签
        const bookmarksToExport = await getBookmarksForExport(scope);

        if (bookmarksToExport.length === 0) {
            showMessage('没有可导出的书签', 'warning');
            return;
        }

        // 根据格式导出
        let exportData;
        let filename;
        let mimeType;

        switch (format) {
            case 'json':
                exportData = exportToJSON(bookmarksToExport, includeMetadata);
                filename = `bookmarks-export-${Date.now()}.json`;
                mimeType = 'application/json';
                break;
            case 'html':
                exportData = exportToHTML(bookmarksToExport, includeMetadata);
                filename = `bookmarks-export-${Date.now()}.html`;
                mimeType = 'text/html';
                break;
            case 'csv':
                exportData = exportToCSV(bookmarksToExport, includeMetadata);
                filename = `bookmarks-export-${Date.now()}.csv`;
                mimeType = 'text/csv';
                break;
            default:
                throw new Error('不支持的导出格式');
        }

        // 下载文件
        downloadFile(exportData, filename, mimeType);

        showMessage(`成功导出 ${bookmarksToExport.length} 个书签`, 'success');

    } catch (error) {
        console.error('导出失败:', error);
        showMessage('导出失败: ' + error.message, 'error');
    }
}

/**
 * 获取要导出的书签
 */
async function getBookmarksForExport(scope) {
    let bookmarks = [];

    switch (scope) {
        case 'all':
            bookmarks = currentBookmarksData;
            break;
        case 'recent':
            bookmarks = currentBookmarksData.filter(bookmark => {
                const isRecentlyAdded = isRecentBookmark(bookmark.dateAdded);
                const isRecentlyAccessed = accessFrequencyTracker ?
                    accessFrequencyTracker.isRecentlyAccessed(bookmark.url) : false;
                return isRecentlyAdded || isRecentlyAccessed;
            });
            break;
        case 'frequent':
            bookmarks = currentBookmarksData.filter(bookmark => {
                return accessFrequencyTracker ?
                    accessFrequencyTracker.isFrequentlyUsed(bookmark.url) : false;
            });
            break;
        default:
            bookmarks = currentBookmarksData;
    }

    return bookmarks;
}

/**
 * 导出为JSON格式
 */
function exportToJSON(bookmarks, includeMetadata) {
    const exportData = {
        version: '1.0',
        exportDate: new Date().toISOString(),
        totalCount: bookmarks.length,
        bookmarks: bookmarks.map(bookmark => {
            const item = {
                title: bookmark.title,
                url: bookmark.url
            };

            if (includeMetadata) {
                item.id = bookmark.id;
                item.dateAdded = bookmark.dateAdded;
                item.parentId = bookmark.parentId;

                if (accessFrequencyTracker) {
                    const accessData = accessFrequencyTracker.getAccessData(bookmark.url);
                    item.accessCount = accessData.count;
                    item.lastAccess = accessData.lastAccess;
                }
            }

            return item;
        })
    };

    return JSON.stringify(exportData, null, 2);
}

/**
 * 导出为HTML格式
 */
function exportToHTML(bookmarks, includeMetadata) {
    const exportDate = new Date().toLocaleString();

    let html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>书签导出 - ${exportDate}</title>
    <style>
        body { font-family: Arial, sans-serif; margin: 20px; }
        .header { border-bottom: 2px solid #ccc; padding-bottom: 10px; margin-bottom: 20px; }
        .bookmark { margin-bottom: 10px; padding: 10px; border: 1px solid #eee; border-radius: 5px; }
        .bookmark-title { font-weight: bold; color: #0066cc; }
        .bookmark-url { color: #666; font-size: 0.9em; }
        .bookmark-meta { color: #999; font-size: 0.8em; margin-top: 5px; }
    </style>
</head>
<body>
    <div class="header">
        <h1>书签导出</h1>
        <p>导出时间: ${exportDate}</p>
        <p>书签数量: ${bookmarks.length}</p>
    </div>
    
    <div class="bookmarks">`;

    bookmarks.forEach(bookmark => {
        html += `
        <div class="bookmark">
            <div class="bookmark-title">
                <a href="${bookmark.url}" target="_blank">${escapeHtml(bookmark.title)}</a>
            </div>
            <div class="bookmark-url">${escapeHtml(bookmark.url)}</div>`;

        if (includeMetadata) {
            const addedDate = bookmark.dateAdded ? new Date(bookmark.dateAdded).toLocaleString() : '未知';
            html += `<div class="bookmark-meta">添加时间: ${addedDate}`;

            if (accessFrequencyTracker) {
                const accessData = accessFrequencyTracker.getAccessData(bookmark.url);
                html += ` | 访问次数: ${accessData.count}`;
                if (accessData.lastAccess) {
                    html += ` | 最后访问: ${new Date(accessData.lastAccess).toLocaleString()}`;
                }
            }
            html += `</div>`;
        }

        html += `</div>`;
    });

    html += `
    </div>
</body>
</html>`;

    return html;
}

/**
 * 导出为CSV格式
 */
function exportToCSV(bookmarks, includeMetadata) {
    let headers = ['标题', '网址'];

    if (includeMetadata) {
        headers.push('添加时间', '访问次数', '最后访问时间');
    }

    let csv = headers.join(',') + '\n';

    bookmarks.forEach(bookmark => {
        let row = [
            `"${bookmark.title.replace(/"/g, '""')}"`,
            `"${bookmark.url}"`
        ];

        if (includeMetadata) {
            const addedDate = bookmark.dateAdded ? new Date(bookmark.dateAdded).toLocaleString() : '';
            row.push(`"${addedDate}"`);

            if (accessFrequencyTracker) {
                const accessData = accessFrequencyTracker.getAccessData(bookmark.url);
                row.push(accessData.count);
                const lastAccess = accessData.lastAccess ? new Date(accessData.lastAccess).toLocaleString() : '';
                row.push(`"${lastAccess}"`);
            } else {
                row.push('0', '');
            }
        }

        csv += row.join(',') + '\n';
    });

    return csv;
}

/**
 * 下载文件
 */
function downloadFile(content, filename, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);

    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
}

/**
 * 获取格式显示名称
 */
function getFormatDisplayName(format) {
    const names = {
        json: 'JSON 格式',
        html: 'HTML 格式',
        csv: 'CSV 格式'
    };
    return names[format] || format;
}

/**
 * 获取范围显示名称
 */
function getScopeDisplayName(scope) {
    const names = {
        all: '所有书签',
        recent: '最近书签',
        frequent: '常用书签'
    };
    return names[scope] || scope;
}

/**
 * 显示关于对话框
 */
function showAboutDialog() {
    const about = document.createElement('div');
    about.className = 'about-dialog';
    about.innerHTML = `
        <div class="dialog-backdrop"></div>
        <div class="dialog-content">
            <div class="dialog-header">
                <h3>关于书签管理器</h3>
                <button class="btn btn-icon close-about-btn">
                    <svg class="icon" viewBox="0 0 24 24">
                        <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                        <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                    </svg>
                </button>
            </div>
            <div class="dialog-body">
                <div class="about-info">
                    <h4>Bookmark</h4>
                    <p>版本: 1.0.0</p>
                    <p>Chin</p>
                    
                    <h5>快捷指南</h5>
                    <ul>
                        <li>Ctrl/Cmd + , : 打开设置</li>
                        <li>Ctrl/Cmd + Shift + T : 切换主题</li>
                        <li>Ctrl/Cmd + Shift + L : 切换布局</li>
                        <li>/ : 聚焦搜索框</li>
                        <li>Escape : 清除搜索</li>
                    </ul>
                    <h5>Contact me:trendwolftotem@gmail.com</h5>
                </div>
            </div>
            <div class="dialog-footer">
                <button class="btn btn-primary close-about-btn">确定</button>
            </div>
        </div>
    `;

    document.body.appendChild(about);

    // 显示对话框
    setTimeout(() => {
        about.classList.add('show');
    }, 10);

    // 绑定关闭事件
    about.querySelectorAll('.close-about-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            about.classList.remove('show');
            setTimeout(() => {
                if (about.parentNode) {
                    about.parentNode.removeChild(about);
                }
            }, 300);
        });
    });

    // 背景点击关闭
    about.querySelector('.dialog-backdrop').addEventListener('click', () => {
        about.querySelector('.close-about-btn').click();
    });
}



/**
 * 显示消息提示
 */
function showMessage(text, type = 'info') {
    const message = document.createElement('div');
    message.className = `message ${type}`;
    message.textContent = text;
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 16px;
        border-radius: 6px;
        color: white;
        font-size: 14px;
        z-index: 1000;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
    `;

    // 设置背景颜色
    switch (type) {
        case 'success':
            message.style.backgroundColor = '#059669';
            break;
        case 'warning':
            message.style.backgroundColor = '#d97706';
            break;
        case 'error':
            message.style.backgroundColor = '#dc2626';
            break;
        default:
            message.style.backgroundColor = '#2563eb';
    }

    document.body.appendChild(message);

    // 显示动画
    setTimeout(() => {
        message.style.opacity = '1';
        message.style.transform = 'translateX(0)';
    }, 100);

    // 自动隐藏
    setTimeout(() => {
        message.style.opacity = '0';
        message.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 300);
    }, 3000);
}

/**
 * 处理外观变化
 */
function handleAppearanceChange(e) {
    const { type, value, setting } = e.detail;

    console.log('外观变化:', type, value, setting);

    // 显示变化提示
    showAppearanceHint(type, value);

    // 根据变化类型执行相应操作
    switch (type) {
        case 'theme':
            handleThemeChange(value);
            break;
        case 'layout':
            handleLayoutChange(value);
            break;
        case 'setting':
            handleSettingChange(setting, value);
            break;
    }
}

/**
 * 显示外观变化提示
 */
function showAppearanceHint(type, value) {
    const hint = document.createElement('div');
    hint.className = 'keyboard-hint show';

    let message = '';
    switch (type) {
        case 'theme':
            message = `主题已切换到: ${getThemeDisplayName(value)}`;
            break;
        case 'layout':
            message = `布局已切换到: ${getLayoutDisplayName(value)}`;
            break;
        default:
            message = '设置已更新';
    }

    hint.textContent = message;
    document.body.appendChild(hint);

    setTimeout(() => {
        hint.classList.remove('show');
        setTimeout(() => {
            if (hint.parentNode) {
                hint.parentNode.removeChild(hint);
            }
        }, 300);
    }, 2000);
}

/**
 * 获取主题显示名称
 */
function getThemeDisplayName(theme) {
    const names = {
        auto: '跟随系统',
        light: '浅色',
        dark: '深色',
        blue: '蓝色',
        green: '绿色'
    };
    return names[theme] || theme;
}

/**
 * 获取布局显示名称
 */
function getLayoutDisplayName(layout) {
    const names = {
        compact: '紧凑模式',
        grid: '网格模式'
    };
    return names[layout] || layout;
}

/**
 * 处理主题变化
 */
function handleThemeChange(theme) {
    // 更新meta标签等
    updateMetaTags();
}

/**
 * 处理布局变化
 */
function handleLayoutChange(layout) {
    // 重新计算书签列表布局
    if (appearanceManager.getLayoutManager()) {
        appearanceManager.getLayoutManager().recalculateLayout();
    }
}

/**
 * 处理设置变化
 */
function handleSettingChange(setting, value) {
    switch (setting) {
        case 'showFavicons':
        case 'showUrls':
            // 这些设置通过CSS类自动处理
            break;
        case 'itemsPerPage':
            // 分页功能已通过分批渲染实现
            break;
    }
}

/**
 * 处理全局键盘事件
 */
function handleGlobalKeydown(e) {
    // 如果焦点在输入框中，不处理快捷键
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return;
    }

    switch (e.key) {
        case '/':
            e.preventDefault();
            elements.searchInput.focus();
            break;
        case 'Escape':
            clearSearch();
            elements.searchInput.blur();
            break;
    }
}

/**
 * 加载书签数据
 */
async function loadBookmarks() {
    try {
        console.log('加载书签数据...');

        // 先显示加载中状态
        showBookmarkLoadingState();

        // 从Chrome API获取真实书签数据
        const bookmarks = await getRealBookmarks();

        // 更新当前书签数据缓存
        currentBookmarksData = bookmarks;

        if (bookmarks && bookmarks.length > 0) {
            // 重新应用当前的过滤器，而不是直接显示所有书签
            applyFilter(currentFilter);
        } else {
            // 如果没有书签，显示空状态
            updateEmptyState(true);
        }

        console.log('书签数据加载完成，共', bookmarks.length, '个书签');

    } catch (error) {
        console.error('加载书签失败:', error);
        // 降级到示例数据
        createSampleBookmarks();
    }
}

/**
 * 显示书签加载状态
 */
function showBookmarkLoadingState() {
    if (elements.bookmarkList) {
        elements.bookmarkList.innerHTML = `
            <div class="bookmark-loading">
                <div class="loading-spinner"></div>
                <div class="loading-text">正在加载书签...</div>
            </div>
        `;
    }
}



/**
 * 获取真实书签数据
 */
async function getRealBookmarks() {
    return new Promise((resolve, reject) => {
        try {
            chrome.bookmarks.getTree((bookmarkTreeNodes) => {
                if (chrome.runtime.lastError) {
                    reject(new Error(chrome.runtime.lastError.message));
                    return;
                }

                const bookmarks = [];

                // 递归提取所有书签
                function extractBookmarks(nodes) {
                    for (const node of nodes) {
                        if (node.url) {
                            // 这是一个书签
                            const isRecent = isRecentBookmark(node.dateAdded);
                            const isFrequent = accessFrequencyTracker ?
                                accessFrequencyTracker.isFrequentlyUsed(node.url) : false;
                            const isRecentlyAccessed = accessFrequencyTracker ?
                                accessFrequencyTracker.isRecentlyAccessed(node.url) : false;

                            bookmarks.push({
                                id: node.id,
                                title: node.title,
                                url: node.url,
                                dateAdded: node.dateAdded,
                                parentId: node.parentId,
                                favicon: `chrome://favicon/${node.url}`,
                                recent: isRecent || isRecentlyAccessed,
                                frequent: isFrequent
                            });
                        } else if (node.children) {
                            // 这是一个文件夹，递归处理
                            extractBookmarks(node.children);
                        }
                    }
                }

                extractBookmarks(bookmarkTreeNodes);

                // 返回基本书签数据，favicon在创建元素时异步加载
                resolve(bookmarks);
            });
        } catch (error) {
            reject(error);
        }
    });
}

/**
 * 判断是否为最近添加的书签
 */
function isRecentBookmark(dateAdded) {
    if (!dateAdded) return false;
    const now = Date.now();
    const sevenDaysAgo = now - (7 * 24 * 60 * 60 * 1000);
    return dateAdded > sevenDaysAgo;
}

// 移除了复杂的favicon加载逻辑，现在直接使用生成的图标

// 移除了复杂的favicon更新逻辑，现在在创建元素时直接设置

/**
 * 获取网站图标URL - 多重降级策略
 */
function getFaviconUrl(url) {
    try {
        // 优先使用Chrome的favicon API
        return `chrome://favicon/${url}`;
    } catch (error) {
        console.warn('获取favicon失败:', error);
        const domain = new URL(url).hostname;
        return generateFallbackIcon(domain);
    }
}

/**
 * 智能加载favicon - 多重降级
 */
function loadSmartFavicon(imgElement, url) {
    const domain = new URL(url).hostname;

    // 第一步：尝试Chrome favicon
    imgElement.src = `chrome://favicon/${url}`;
    imgElement.style.opacity = '0';

    imgElement.onload = () => {
        imgElement.style.opacity = '1';
    };

    imgElement.onerror = () => {
        // 第二步：尝试Google favicon服务
        const googleFavicon = `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
        imgElement.src = googleFavicon;

        imgElement.onload = () => {
            imgElement.style.opacity = '1';
        };

        imgElement.onerror = () => {
            // 第三步：使用生成的图标
            const fallbackIcon = generateFallbackIcon(domain);
            imgElement.src = fallbackIcon;
            imgElement.style.opacity = '1';
        };
    };
}

/**
 * 生成备用图标
 */
function generateFallbackIcon(domain) {
    const firstChar = domain.charAt(0).toUpperCase();
    const colors = [
        '#4285f4', '#ea4335', '#34a853', '#fbbc05',
        '#ff6d01', '#9c27b0', '#00bcd4', '#795548'
    ];
    const colorIndex = domain.charCodeAt(0) % colors.length;
    const bgColor = colors[colorIndex];

    const svg = `
        <svg width="32" height="32" viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="4" fill="${bgColor}"/>
            <text x="16" y="20" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="14" font-weight="bold">${firstChar}</text>
        </svg>
    `;

    return 'data:image/svg+xml;base64,' + btoa(svg);
}

// 性能优化：分批渲染配置
const BATCH_SIZE = 50; // 每批渲染50个
const BATCH_DELAY = 10; // 每批之间延迟10ms
let renderCancelToken = null;

// Favicon懒加载观察器
let faviconObserver = null;

/**
 * 初始化Favicon懒加载观察器
 */
function initFaviconObserver() {
    if (faviconObserver) {
        return;
    }

    faviconObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const element = entry.target;
                const faviconContainer = element.querySelector('.bookmark-favicon');
                
                if (faviconContainer && element.dataset.faviconLoaded === 'false') {
                    element.dataset.faviconLoaded = 'true';
                    loadFaviconForElement(faviconContainer, element.dataset.faviconUrl);
                    faviconObserver.unobserve(element);
                }
            }
        });
    }, {
        root: document.querySelector('.bookmark-container'),
        rootMargin: '50px', // 提前50px开始加载
        threshold: 0.01
    });
}

/**
 * 为元素加载favicon
 */
function loadFaviconForElement(faviconContainer, url) {
    try {
        // 保存访问次数徽章
        const accessBadge = faviconContainer.querySelector('.access-count');
        const badgeHTML = accessBadge ? accessBadge.outerHTML : '';

        // 设置favicon
        faviconContainer.innerHTML = `<img alt="">${badgeHTML}`;
        const img = faviconContainer.querySelector('img');
        if (img) {
            loadSmartFavicon(img, url);
        }
    } catch (error) {
        console.warn('加载favicon失败:', url, error);
        // 降级到生成图标
        try {
            const domain = new URL(url).hostname;
            const fallbackIcon = generateFallbackIcon(domain);
            const accessBadge = faviconContainer.querySelector('.access-count');
            const badgeHTML = accessBadge ? accessBadge.outerHTML : '';
            faviconContainer.innerHTML = `<img src="${fallbackIcon}" alt="" style="opacity: 1;">${badgeHTML}`;
        } catch (urlError) {
            console.error('URL解析失败:', url, urlError);
        }
    }
}

/**
 * 显示书签数据
 */
function displayBookmarksData(bookmarks) {
    // 取消之前的渲染
    if (renderCancelToken) {
        renderCancelToken.cancelled = true;
    }

    elements.bookmarkList.innerHTML = '';

    if (bookmarks.length === 0) {
        updateEmptyState(true);
        updateBookmarkCount(0);
        return;
    }

    updateBookmarkCount(bookmarks.length);
    updateEmptyState(false);

    // 如果书签数量较少，直接渲染
    if (bookmarks.length <= BATCH_SIZE) {
        renderBookmarksBatch(bookmarks, 0, bookmarks.length);
        return;
    }

    // 大量书签时分批渲染
    console.log(`开始分批渲染 ${bookmarks.length} 个书签`);
    renderBookmarksInBatches(bookmarks);
}

/**
 * 分批渲染书签
 */
async function renderBookmarksInBatches(bookmarks) {
    const token = { cancelled: false };
    renderCancelToken = token;

    const totalBatches = Math.ceil(bookmarks.length / BATCH_SIZE);
    
    for (let i = 0; i < totalBatches; i++) {
        // 检查是否被取消
        if (token.cancelled) {
            console.log('渲染被取消');
            return;
        }

        const start = i * BATCH_SIZE;
        const end = Math.min(start + BATCH_SIZE, bookmarks.length);
        
        // 使用 requestIdleCallback 或 setTimeout 避免阻塞
        await new Promise(resolve => {
            if (window.requestIdleCallback) {
                requestIdleCallback(() => {
                    if (!token.cancelled) {
                        renderBookmarksBatch(bookmarks, start, end);
                    }
                    resolve();
                }, { timeout: 100 });
            } else {
                setTimeout(() => {
                    if (!token.cancelled) {
                        renderBookmarksBatch(bookmarks, start, end);
                    }
                    resolve();
                }, BATCH_DELAY);
            }
        });
    }
    
    console.log(`完成渲染 ${bookmarks.length} 个书签`);
}

/**
 * 渲染一批书签
 */
function renderBookmarksBatch(bookmarks, start, end) {
    const fragment = document.createDocumentFragment();
    
    // 初始化favicon观察器
    if (!faviconObserver) {
        initFaviconObserver();
    }
    
    for (let i = start; i < end; i++) {
        const bookmark = bookmarks[i];
        const bookmarkElement = createBookmarkElement(bookmark, i);
        fragment.appendChild(bookmarkElement);
    }
    
    elements.bookmarkList.appendChild(fragment);
    
    // 为新添加的元素启用favicon懒加载
    for (let i = start; i < end; i++) {
        const bookmarkElement = elements.bookmarkList.children[i];
        if (bookmarkElement && faviconObserver) {
            faviconObserver.observe(bookmarkElement);
        }
    }
    
    // 只对第一批添加动画观察
    if (start === 0 && appearanceManager && appearanceManager.getVisualEffectsManager()) {
        const firstBatchItems = elements.bookmarkList.querySelectorAll('.bookmark-item');
        firstBatchItems.forEach(item => {
            appearanceManager.getVisualEffectsManager().observeForAnimation(item);
        });
    }
}

/**
 * 创建示例书签
 */
function createSampleBookmarks() {
    const sampleBookmarks = [
        {
            title: 'Google',
            url: 'https://www.google.com',
            favicon: 'https://www.google.com/favicon.ico',
            recent: true,
            frequent: true
        },
        {
            title: 'GitHub',
            url: 'https://github.com',
            favicon: 'https://github.com/favicon.ico',
            recent: false,
            frequent: true
        },
        {
            title: 'Stack Overflow',
            url: 'https://stackoverflow.com',
            favicon: 'https://stackoverflow.com/favicon.ico',
            recent: true,
            frequent: false
        }
    ];

    elements.bookmarkList.innerHTML = '';

    sampleBookmarks.forEach((bookmark, index) => {
        const bookmarkElement = createBookmarkElement(bookmark, index);
        elements.bookmarkList.appendChild(bookmarkElement);

        // 添加进入动画观察
        if (appearanceManager.getVisualEffectsManager()) {
            appearanceManager.getVisualEffectsManager().observeForAnimation(bookmarkElement);
        }
    });

    updateBookmarkCount(sampleBookmarks.length);
    updateEmptyState(false);
}

/**
 * 创建书签元素
 */
function createBookmarkElement(bookmark, index) {
    const element = document.createElement('a');
    element.className = 'bookmark-item';
    element.href = bookmark.url;
    element.target = '_blank';
    element.dataset.recent = bookmark.recent;
    element.dataset.frequent = bookmark.frequent;
    element.dataset.bookmarkId = bookmark.id;
    element.dataset.bookmarkUrl = bookmark.url;

    // 获取访问次数
    let accessBadgeOnIcon = '';
    let accessBadgeInline = '';
    if (accessFrequencyTracker) {
        const accessData = accessFrequencyTracker.getAccessData(bookmark.url);
        if (accessData.count > 0) {
            // 图标上的徽章（用于网格模式）
            accessBadgeOnIcon = `<span class="access-count access-count-icon" title="访问${accessData.count}次">×${accessData.count}</span>`;
            // 内联徽章（用于紧凑模式）
            accessBadgeInline = `<span class="access-count access-count-inline" title="访问${accessData.count}次">×${accessData.count}</span>`;
        }
    }

    // 判断是否显示操作按钮（在"最近"和"常用"过滤器下隐藏）
    const showActions = currentFilter === 'all';
    const actionsHTML = showActions ? `
        <div class="bookmark-actions">
            <button class="btn btn-icon btn-sm edit-btn" title="编辑" data-bookmark-id="${bookmark.id}">
                <svg class="icon icon-sm" viewBox="0 0 24 24">
                    <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" stroke-width="2" fill="none"/>
                    <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="2" fill="none"/>
                </svg>
            </button>
            <button class="btn btn-icon btn-sm delete-btn" title="删除" data-bookmark-id="${bookmark.id}">
                <svg class="icon icon-sm" viewBox="0 0 24 24">
                    <polyline points="3,6 5,6 21,6" stroke="currentColor" stroke-width="2" fill="none"/>
                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="currentColor" stroke-width="2" fill="none"/>
                </svg>
            </button>
        </div>
    ` : '';

    // 先创建基本结构，不包含favicon
    element.innerHTML = `
        <div class="bookmark-favicon">
            <div class="favicon-placeholder"></div>
            ${accessBadgeOnIcon}
        </div>
        <div class="bookmark-content">
            <div class="bookmark-title">${escapeHtml(bookmark.title)}${accessBadgeInline}</div>
            <div class="bookmark-url">${escapeHtml(bookmark.url)}</div>
        </div>
        ${actionsHTML}
    `;

    // 使用Intersection Observer实现懒加载
    element.dataset.faviconUrl = bookmark.url;
    element.dataset.faviconLoaded = 'false';
    
    // 立即显示占位符
    const faviconContainer = element.querySelector('.bookmark-favicon');
    if (faviconContainer) {
        // 先显示占位符，等到可见时再加载真实favicon
        faviconContainer.dataset.url = bookmark.url;
    }

    // 绑定点击事件
    element.addEventListener('click', (e) => {
        if (e.target.closest('.bookmark-actions')) {
            e.preventDefault();
            return;
        }

        // 记录访问
        if (accessFrequencyTracker) {
            accessFrequencyTracker.recordAccess(bookmark.url);
        }

        // 添加点击动画
        if (appearanceManager && appearanceManager.getVisualEffectsManager().areAnimationsEnabled()) {
            appearanceManager.getVisualEffectsManager().ripple(element, e);
        }
    });

    // 只在"全部"过滤器下绑定编辑和删除按钮事件
    if (currentFilter === 'all') {
        const editBtn = element.querySelector('.edit-btn');
        if (editBtn) {
            editBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                editBookmark(bookmark);
            });
        }

        const deleteBtn = element.querySelector('.delete-btn');
        if (deleteBtn) {
            deleteBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                deleteBookmark(bookmark);
            });
        }
    }

    return element;
}

/**
 * HTML转义函数
 */
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/**
 * 编辑书签
 */
async function editBookmark(bookmark) {
    const newTitle = prompt('编辑书签标题:', bookmark.title);
    if (newTitle && newTitle !== bookmark.title) {
        try {
            await chrome.bookmarks.update(bookmark.id, { title: newTitle });
            showMessage('书签已更新', 'success');
            await loadBookmarks(); // 重新加载书签列表
        } catch (error) {
            console.error('更新书签失败:', error);
            showMessage('更新书签失败', 'error');
        }
    }
}

// 存储最近删除的书签，用于撤销
let lastDeletedBookmark = null;
let deleteUndoTimer = null;

/**
 * 删除书签
 */
async function deleteBookmark(bookmark) {
    if (confirm(`确定要删除书签"${bookmark.title}"吗？`)) {
        try {
            // 保存书签信息用于撤销
            lastDeletedBookmark = {
                title: bookmark.title,
                url: bookmark.url,
                parentId: bookmark.parentId
            };
            
            await chrome.bookmarks.remove(bookmark.id);
            
            // 显示可撤销的提示
            showUndoableMessage('书签已删除', () => undoDelete());
            
            await loadBookmarks(); // 重新加载书签列表
        } catch (error) {
            console.error('删除书签失败:', error);
            showMessage('删除书签失败', 'error');
        }
    }
}

/**
 * 撤销删除
 */
async function undoDelete() {
    if (lastDeletedBookmark) {
        try {
            await chrome.bookmarks.create({
                title: lastDeletedBookmark.title,
                url: lastDeletedBookmark.url,
                parentId: lastDeletedBookmark.parentId
            });
            
            showMessage('已恢复书签', 'success');
            await loadBookmarks();
            
            lastDeletedBookmark = null;
        } catch (error) {
            console.error('恢复书签失败:', error);
            showMessage('恢复书签失败', 'error');
        }
    }
}

/**
 * 显示可撤销的消息
 */
function showUndoableMessage(text, undoCallback) {
    // 清除之前的定时器
    if (deleteUndoTimer) {
        clearTimeout(deleteUndoTimer);
    }
    
    const message = document.createElement('div');
    message.className = 'message success undoable';
    message.innerHTML = `
        <span>${text}</span>
        <button class="undo-btn">撤销</button>
    `;
    
    message.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 16px;
        border-radius: 6px;
        background-color: #059669;
        color: white;
        font-size: 14px;
        z-index: 1000;
        opacity: 0;
        transform: translateX(100%);
        transition: all 0.3s ease;
        display: flex;
        align-items: center;
        gap: 12px;
    `;
    
    document.body.appendChild(message);
    
    // 绑定撤销按钮
    const undoBtn = message.querySelector('.undo-btn');
    undoBtn.style.cssText = `
        background: rgba(255, 255, 255, 0.2);
        border: 1px solid rgba(255, 255, 255, 0.3);
        color: white;
        padding: 4px 12px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 13px;
        font-weight: 500;
        transition: all 0.2s;
    `;
    
    undoBtn.addEventListener('mouseenter', () => {
        undoBtn.style.background = 'rgba(255, 255, 255, 0.3)';
    });
    
    undoBtn.addEventListener('mouseleave', () => {
        undoBtn.style.background = 'rgba(255, 255, 255, 0.2)';
    });
    
    undoBtn.addEventListener('click', () => {
        undoCallback();
        message.remove();
        if (deleteUndoTimer) {
            clearTimeout(deleteUndoTimer);
        }
    });
    
    // 显示动画
    setTimeout(() => {
        message.style.opacity = '1';
        message.style.transform = 'translateX(0)';
    }, 10);
    
    // 3秒后自动隐藏
    deleteUndoTimer = setTimeout(() => {
        message.style.opacity = '0';
        message.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 300);
        lastDeletedBookmark = null;
    }, 3000);
}

/**
 * 更新空状态显示
 */
function updateEmptyState(show) {
    if (elements.emptyState) {
        elements.emptyState.style.display = show ? 'flex' : 'none';
    }
}

/**
 * 更新书签计数
 */
function updateBookmarkCount(count) {
    if (elements.bookmarkCount) {
        elements.bookmarkCount.textContent = `${count} 个书签`;
    }
}



/**
 * 更新meta标签
 */
function updateMetaTags() {
    // 更新主题色等meta标签
    const themeColor = appearanceManager.getThemeManager().getThemeColor('primary');
    if (themeColor) {
        let metaThemeColor = document.querySelector('meta[name="theme-color"]');
        if (!metaThemeColor) {
            metaThemeColor = document.createElement('meta');
            metaThemeColor.name = 'theme-color';
            document.head.appendChild(metaThemeColor);
        }
        metaThemeColor.content = themeColor;
    }
}

/**
 * 应用销毁
 */
function destroyApp() {
    if (appearanceManager) {
        appearanceManager.destroy();
        appearanceManager = null;
    }

    console.log('应用已销毁');
}

// 页面加载完成后初始化
window.addEventListener('load', () => {
    console.log('页面完全加载完成，开始初始化');
    // 稍微延迟一下确保所有脚本都执行完毕
    setTimeout(initializeApp, 50);
});

// 备用：DOM加载完成后也尝试初始化（如果window.load事件有问题）
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM加载完成');
    // 延迟更长时间作为备用
    setTimeout(() => {
        if (!appearanceManager) {
            console.log('备用初始化启动');
            initializeApp();
        }
    }, 500);
});

// 添加全局错误处理
window.addEventListener('error', (e) => {
    console.error('全局JavaScript错误:', e.error, e.message, e.filename, e.lineno);
});

// 添加未处理的Promise错误处理
window.addEventListener('unhandledrejection', (e) => {
    console.error('未处理的Promise错误:', e.reason);
});

// 页面卸载前清理
window.addEventListener('beforeunload', destroyApp);