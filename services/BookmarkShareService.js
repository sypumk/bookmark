/**
 * 书签分享服务 - 处理书签的分享和导入功能
 */
class BookmarkShareService {
    constructor() {
        this.selectedBookmarks = new Set();
        this.shareFormat = 'json'; // json 或 link
    }

    /**
     * 初始化服务
     */
    init() {
        this.bindSelectionEvents();
        console.log('书签分享服务初始化完成');
    }

    /**
     * 绑定书签选择事件
     */
    bindSelectionEvents() {
        document.addEventListener('click', (e) => {
            // 处理书签项的选择
            if (e.target.closest('.bookmark-item') && (e.ctrlKey || e.metaKey)) {
                e.preventDefault();
                this.toggleBookmarkSelection(e.target.closest('.bookmark-item'));
            }
        });

        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.clearSelection();
            }
        });
    }

    /**
     * 切换书签选择状态
     */
    toggleBookmarkSelection(bookmarkElement) {
        const bookmarkId = bookmarkElement.dataset.bookmarkId;
        const bookmarkUrl = bookmarkElement.dataset.bookmarkUrl;
        const bookmarkTitle = bookmarkElement.querySelector('.bookmark-title').textContent;

        if (this.selectedBookmarks.has(bookmarkId)) {
            this.selectedBookmarks.delete(bookmarkId);
            bookmarkElement.classList.remove('selected');
        } else {
            this.selectedBookmarks.add(bookmarkId);
            bookmarkElement.classList.add('selected');
            // 存储书签信息
            bookmarkElement._bookmarkData = {
                id: bookmarkId,
                title: bookmarkTitle,
                url: bookmarkUrl
            };
        }

        this.updateSelectionUI();
    }

    /**
     * 更新选择界面
     */
    updateSelectionUI() {
        const count = this.selectedBookmarks.size;
        let selectionBar = document.getElementById('selection-bar');

        if (count > 0) {
            if (!selectionBar) {
                selectionBar = this.createSelectionBar();
                document.body.appendChild(selectionBar);
            }
            selectionBar.querySelector('.selection-count').textContent = `已选择 ${count} 个书签`;
            selectionBar.classList.add('show');
        } else {
            if (selectionBar) {
                selectionBar.classList.remove('show');
            }
        }
    }

    /**
     * 创建选择工具栏
     */
    createSelectionBar() {
        const bar = document.createElement('div');
        bar.id = 'selection-bar';
        bar.className = 'selection-bar';
        bar.innerHTML = `
            <div class="selection-info">
                <span class="selection-count">已选择 0 个书签</span>
            </div>
            <div class="selection-actions">
                <button class="btn btn-sm" id="share-selected-btn">
                    <svg class="icon" viewBox="0 0 24 24">
                        <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8" stroke="currentColor" stroke-width="2" fill="none"/>
                        <polyline points="16,6 12,2 8,6" stroke="currentColor" stroke-width="2" fill="none"/>
                        <line x1="12" y1="2" x2="12" y2="15" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    分享
                </button>
                <button class="btn btn-sm btn-secondary" id="clear-selection-btn">
                    <svg class="icon" viewBox="0 0 24 24">
                        <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                        <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                    </svg>
                    取消选择
                </button>
            </div>
        `;

        // 绑定事件
        bar.querySelector('#share-selected-btn').addEventListener('click', () => {
            this.showShareDialog();
        });

        bar.querySelector('#clear-selection-btn').addEventListener('click', () => {
            this.clearSelection();
        });

        return bar;
    }

    /**
     * 清除选择
     */
    clearSelection() {
        document.querySelectorAll('.bookmark-item.selected').forEach(item => {
            item.classList.remove('selected');
        });
        this.selectedBookmarks.clear();
        this.updateSelectionUI();
    }

    /**
     * 显示分享对话框
     */
    showShareDialog() {
        if (this.selectedBookmarks.size === 0) {
            this.showMessage('请先选择要分享的书签', 'warning');
            return;
        }

        const dialog = document.createElement('div');
        dialog.className = 'share-dialog';
        dialog.innerHTML = `
            <div class="dialog-backdrop"></div>
            <div class="dialog-content">
                <div class="dialog-header">
                    <h3>分享书签</h3>
                    <button class="btn btn-icon close-dialog-btn">
                        <svg class="icon" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                            <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </button>
                </div>
                <div class="dialog-body">
                    <div class="share-info">
                        <p>将分享 <strong>${this.selectedBookmarks.size}</strong> 个书签</p>
                    </div>
                    
                    <div class="share-options">
                        <div class="option-group">
                            <label>分享方式:</label>
                            <div class="radio-group">
                                <label class="radio-option">
                                    <input type="radio" name="shareType" value="json" checked>
                                    <span>下载 JSON 文件</span>
                                </label>
                                <label class="radio-option">
                                    <input type="radio" name="shareType" value="link">
                                    <span>生成分享链接</span>
                                </label>
                            </div>
                        </div>
                        
                        <div class="option-group">
                            <label for="share-title">分享标题:</label>
                            <input type="text" id="share-title" class="form-input" 
                                   placeholder="我的书签分享" value="我的书签分享">
                        </div>
                        
                        <div class="option-group">
                            <label for="share-description">描述 (可选):</label>
                            <textarea id="share-description" class="form-textarea" 
                                      placeholder="描述这些书签的用途..."></textarea>
                        </div>
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn btn-secondary cancel-btn">取消</button>
                    <button class="btn generate-share-btn">生成分享</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // 显示对话框
        setTimeout(() => {
            dialog.classList.add('show');
        }, 10);

        // 绑定事件
        this.bindShareDialogEvents(dialog);
    }

    /**
     * 绑定分享对话框事件
     */
    bindShareDialogEvents(dialog) {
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

        // 生成分享
        dialog.querySelector('.generate-share-btn').addEventListener('click', () => {
            const shareType = dialog.querySelector('input[name="shareType"]:checked').value;
            const title = dialog.querySelector('#share-title').value.trim();
            const description = dialog.querySelector('#share-description').value.trim();

            this.generateShare(shareType, title, description);
            closeDialog();
        });
    }

    /**
     * 生成分享
     */
    async generateShare(type, title, description) {
        try {
            // 收集选中的书签数据
            const bookmarksData = [];
            document.querySelectorAll('.bookmark-item.selected').forEach(item => {
                if (item._bookmarkData) {
                    bookmarksData.push(item._bookmarkData);
                }
            });

            const shareData = {
                version: '1.0',
                title: title || '我的书签分享',
                description: description || '',
                createdAt: new Date().toISOString(),
                bookmarks: bookmarksData,
                count: bookmarksData.length
            };

            if (type === 'json') {
                this.downloadAsJSON(shareData);
            } else {
                await this.generateShareLink(shareData);
            }

            this.showMessage(`成功生成分享 (${bookmarksData.length} 个书签)`, 'success');
            this.clearSelection();

        } catch (error) {
            console.error('生成分享失败:', error);
            this.showMessage('生成分享失败: ' + error.message, 'error');
        }
    }

    /**
     * 下载为 JSON 文件
     */
    downloadAsJSON(shareData) {
        const jsonString = JSON.stringify(shareData, null, 2);
        const blob = new Blob([jsonString], { type: 'application/json' });
        const url = URL.createObjectURL(blob);

        const a = document.createElement('a');
        a.href = url;
        a.download = `bookmarks-share-${Date.now()}.json`;
        a.click();

        URL.revokeObjectURL(url);
    }

    /**
     * 生成分享链接
     */
    async generateShareLink(shareData) {
        try {
            // 压缩数据
            const jsonString = JSON.stringify(shareData);
            const compressed = this.compressData(jsonString);
            
            // 生成分享链接 (使用 base64 编码，支持 Unicode)
            const encoded = this.encodeBase64(compressed);
            const shareUrl = `${window.location.origin}${window.location.pathname}#share=${encoded}`;

            // 检查 URL 长度
            const MAX_URL_LENGTH = 32000; // 保守估计 32KB
            if (shareUrl.length > MAX_URL_LENGTH) {
                const suggestedCount = Math.floor(shareData.count * MAX_URL_LENGTH / shareUrl.length);
                throw new Error(
                    `分享链接过长 (${(shareUrl.length / 1024).toFixed(1)} KB)，` +
                    `建议减少到 ${suggestedCount} 个书签以内，或使用 JSON 文件分享`
                );
            }

            // 复制到剪贴板
            try {
                await navigator.clipboard.writeText(shareUrl);
                this.showMessage('分享链接已复制到剪贴板', 'success');
            } catch (clipboardError) {
                console.warn('复制到剪贴板失败:', clipboardError);
                this.showMessage('请手动复制链接', 'warning');
            }

            // 显示链接预览
            this.showShareLinkPreview(shareUrl, shareData);

        } catch (error) {
            console.error('生成分享链接失败:', error);
            this.showMessage(error.message || '生成分享链接失败', 'error');
        }
    }

    /**
     * 显示分享链接预览
     */
    showShareLinkPreview(url, shareData) {
        const dialog = document.createElement('div');
        dialog.className = 'share-link-dialog';
        dialog.innerHTML = `
            <div class="dialog-backdrop"></div>
            <div class="dialog-content">
                <div class="dialog-header">
                    <h3>分享链接已生成</h3>
                    <button class="btn btn-icon close-dialog-btn">
                        <svg class="icon" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                            <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </button>
                </div>
                <div class="dialog-body">
                    <div class="share-preview">
                        <h4>${this.escapeHtml(shareData.title)}</h4>
                        <p class="share-meta">${shareData.count} 个书签 • ${new Date(shareData.createdAt).toLocaleDateString()}</p>
                        ${shareData.description ? `<p class="share-description">${this.escapeHtml(shareData.description)}</p>` : ''}
                    </div>
                    
                    <div class="share-url-container">
                        <label>分享链接:</label>
                        <div class="url-input-group">
                            <input type="text" class="form-input" value="${this.escapeHtml(url)}" readonly>
                            <button class="btn copy-url-btn">复制</button>
                        </div>
                    </div>
                    
                    <div class="share-tips">
                        <p><strong>使用方法:</strong></p>
                        <ol>
                            <li>将链接发送给其他用户</li>
                            <li>对方点击链接或在插件中选择"导入" → "从链接导入"</li>
                            <li>粘贴链接即可导入这些书签</li>
                        </ol>
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn close-btn">关闭</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // 显示对话框
        setTimeout(() => {
            dialog.classList.add('show');
        }, 10);

        // 绑定事件
        const closeDialog = () => {
            dialog.classList.remove('show');
            setTimeout(() => {
                if (dialog.parentNode) {
                    dialog.parentNode.removeChild(dialog);
                }
            }, 300);
        };

        dialog.querySelector('.close-dialog-btn').addEventListener('click', closeDialog);
        dialog.querySelector('.close-btn').addEventListener('click', closeDialog);
        dialog.querySelector('.dialog-backdrop').addEventListener('click', closeDialog);

        // 复制链接
        dialog.querySelector('.copy-url-btn').addEventListener('click', async () => {
            try {
                await navigator.clipboard.writeText(url);
                this.showMessage('链接已复制', 'success');
            } catch (error) {
                console.error('复制失败:', error);
            }
        });
    }

    /**
     * 显示导入对话框
     */
    showImportDialog() {
        const dialog = document.createElement('div');
        dialog.className = 'import-dialog';
        dialog.innerHTML = `
            <div class="dialog-backdrop"></div>
            <div class="dialog-content">
                <div class="dialog-header">
                    <h3>导入书签</h3>
                    <button class="btn btn-icon close-dialog-btn">
                        <svg class="icon" viewBox="0 0 24 24">
                            <line x1="18" y1="6" x2="6" y2="18" stroke="currentColor" stroke-width="2"/>
                            <line x1="6" y1="6" x2="18" y2="18" stroke="currentColor" stroke-width="2"/>
                        </svg>
                    </button>
                </div>
                <div class="dialog-body">
                    <div class="import-tabs">
                        <button class="tab-btn active" data-tab="file">从文件导入</button>
                        <button class="tab-btn" data-tab="link">从链接导入</button>
                    </div>
                    
                    <div class="tab-content active" data-tab="file">
                        <div class="file-upload-area">
                            <input type="file" id="import-file" accept=".json" style="display: none;">
                            <div class="upload-zone" id="upload-zone">
                                <svg class="upload-icon" viewBox="0 0 24 24">
                                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" stroke="currentColor" stroke-width="2" fill="none"/>
                                    <polyline points="14,2 14,8 20,8" stroke="currentColor" stroke-width="2" fill="none"/>
                                    <line x1="12" y1="11" x2="12" y2="21" stroke="currentColor" stroke-width="2"/>
                                    <polyline points="7,16 12,21 17,16" stroke="currentColor" stroke-width="2" fill="none"/>
                                </svg>
                                <p>点击选择文件或拖拽 JSON 文件到此处</p>
                                <p class="upload-hint">支持 .json 格式的书签分享文件</p>
                            </div>
                            <div class="file-upload-tips">
                                <p><strong>支持的文件格式:</strong></p>
                                <ul>
                                    <li>JSON 格式的书签分享文件</li>
                                    <li>从本插件导出的书签文件</li>
                                    <li>其他兼容格式的书签文件</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    <div class="tab-content" data-tab="link">
                        <div class="link-input-area">
                            <label for="import-link">分享链接:</label>
                            <textarea id="import-link" class="form-textarea" 
                                      placeholder="粘贴分享链接...&#10;&#10;示例:&#10;https://example.com#share=eyJ2ZXJzaW9uIjoiMS4wIi..."></textarea>
                            <button class="btn parse-link-btn">解析链接</button>
                            <div class="link-input-tips">
                                <p><strong>使用说明:</strong></p>
                                <ul>
                                    <li>粘贴完整的分享链接到上方文本框</li>
                                    <li>点击"解析链接"按钮进行解析</li>
                                    <li>解析成功后可以预览要导入的书签</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                    
                    <div class="import-preview" id="import-preview" style="display: none;">
                        <h4>导入预览</h4>
                        <div class="preview-content"></div>
                    </div>
                </div>
                <div class="dialog-footer">
                    <button class="btn btn-secondary cancel-btn">取消</button>
                    <button class="btn import-btn" disabled>导入书签</button>
                </div>
            </div>
        `;

        document.body.appendChild(dialog);

        // 显示对话框
        setTimeout(() => {
            dialog.classList.add('show');
        }, 10);

        // 绑定事件
        this.bindImportDialogEvents(dialog);
    }

    /**
     * 绑定导入对话框事件
     */
    bindImportDialogEvents(dialog) {
        let importData = null;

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
        dialog.querySelector('.dialog-backdrop').addEventListener('click', closeDialog);

        // 标签切换
        dialog.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                console.log('切换到标签:', tab);
                
                // 更新标签按钮状态
                dialog.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // 更新内容区域状态
                dialog.querySelectorAll('.tab-content').forEach(content => {
                    content.classList.remove('active');
                });
                
                const targetContent = dialog.querySelector(`.tab-content[data-tab="${tab}"]`);
                if (targetContent) {
                    targetContent.classList.add('active');
                    console.log('激活内容区域:', tab);
                } else {
                    console.error('找不到内容区域:', tab);
                }
                
                // 清除导入预览（切换标签时重置状态）
                const preview = dialog.querySelector('#import-preview');
                if (preview) {
                    preview.style.display = 'none';
                }
                
                // 重置导入按钮状态
                const importBtn = dialog.querySelector('.import-btn');
                if (importBtn) {
                    importBtn.disabled = true;
                }
                
                // 如果有设置导入数据的方法，清除数据
                if (dialog._setImportData) {
                    dialog._setImportData(null);
                }
                
                // 清除表单内容
                if (tab === 'file') {
                    // 重置文件输入
                    const fileInput = dialog.querySelector('#import-file');
                    if (fileInput) {
                        fileInput.value = '';
                    }
                } else if (tab === 'link') {
                    // 清除链接输入
                    const linkInput = dialog.querySelector('#import-link');
                    if (linkInput) {
                        linkInput.value = '';
                    }
                }
            });
        });

        // 文件上传
        const fileInput = dialog.querySelector('#import-file');
        const uploadZone = dialog.querySelector('#upload-zone');

        uploadZone.addEventListener('click', () => fileInput.click());

        // 拖拽上传
        uploadZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadZone.classList.add('dragover');
        });

        uploadZone.addEventListener('dragleave', () => {
            uploadZone.classList.remove('dragover');
        });

        uploadZone.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadZone.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleImportFile(files[0], dialog);
            }
        });

        fileInput.addEventListener('change', (e) => {
            if (e.target.files.length > 0) {
                this.handleImportFile(e.target.files[0], dialog);
            }
        });

        // 链接解析
        dialog.querySelector('.parse-link-btn').addEventListener('click', () => {
            const link = dialog.querySelector('#import-link').value.trim();
            this.handleImportLink(link, dialog);
        });

        // 导入按钮
        dialog.querySelector('.import-btn').addEventListener('click', async () => {
            if (importData) {
                await this.performImport(importData);
                closeDialog();
            }
        });

        // 存储导入数据的引用
        dialog._setImportData = (data) => {
            importData = data;
            dialog.querySelector('.import-btn').disabled = !data;
        };
    }

    /**
     * 处理文件导入
     */
    async handleImportFile(file, dialog) {
        try {
            if (!file.name.endsWith('.json')) {
                throw new Error('请选择 JSON 格式的文件');
            }

            const text = await file.text();
            const data = JSON.parse(text);
            
            this.validateImportData(data);
            this.showImportPreview(data, dialog);
            dialog._setImportData(data);

        } catch (error) {
            console.error('文件导入失败:', error);
            this.showMessage('文件导入失败: ' + error.message, 'error');
        }
    }

    /**
     * 处理链接导入
     */
    handleImportLink(link, dialog) {
        try {
            // 解析分享链接
            const hashMatch = link.match(/#share=(.+)$/);
            if (!hashMatch) {
                throw new Error('无效的分享链接格式');
            }

            const encoded = hashMatch[1];
            const compressed = this.decodeBase64(encoded);
            const decompressed = this.decompressData(compressed);
            const data = JSON.parse(decompressed);

            this.validateImportData(data);
            this.showImportPreview(data, dialog);
            dialog._setImportData(data);

        } catch (error) {
            console.error('链接解析失败:', error);
            this.showMessage('链接解析失败: ' + error.message, 'error');
        }
    }

    /**
     * 验证导入数据
     */
    validateImportData(data) {
        if (!data || typeof data !== 'object') {
            throw new Error('无效的数据格式');
        }

        if (!data.bookmarks || !Array.isArray(data.bookmarks)) {
            throw new Error('缺少书签数据');
        }

        if (data.bookmarks.length === 0) {
            throw new Error('没有可导入的书签');
        }

        // 验证书签格式
        for (const bookmark of data.bookmarks) {
            if (!bookmark.title || !bookmark.url) {
                throw new Error('书签数据格式不完整');
            }
        }
    }

    /**
     * 显示导入预览
     */
    showImportPreview(data, dialog) {
        const preview = dialog.querySelector('#import-preview');
        const content = preview.querySelector('.preview-content');

        content.innerHTML = `
            <div class="import-info">
                <h5>${this.escapeHtml(data.title)}</h5>
                <p class="import-meta">${data.bookmarks.length} 个书签 • ${new Date(data.createdAt).toLocaleDateString()}</p>
                ${data.description ? `<p class="import-description">${this.escapeHtml(data.description)}</p>` : ''}
            </div>
            
            <div class="bookmark-list-preview">
                <h6>书签列表:</h6>
                <ul class="preview-bookmarks">
                    ${data.bookmarks.slice(0, 5).map(bookmark => `
                        <li>
                            <strong>${this.escapeHtml(bookmark.title)}</strong>
                            <span class="bookmark-url">${this.escapeHtml(bookmark.url)}</span>
                        </li>
                    `).join('')}
                    ${data.bookmarks.length > 5 ? `<li class="more-items">还有 ${data.bookmarks.length - 5} 个书签...</li>` : ''}
                </ul>
            </div>
        `;

        preview.style.display = 'block';
    }

    /**
     * 执行导入
     */
    async performImport(data) {
        try {
            let successCount = 0;
            let errorCount = 0;
            let skipCount = 0;

            // 获取所有现有书签
            const existingBookmarks = await this.getAllExistingBookmarks();
            const existingUrls = new Set(existingBookmarks.map(b => b.url));

            for (const bookmarkData of data.bookmarks) {
                try {
                    // 检查是否已存在相同URL的书签
                    if (existingUrls.has(bookmarkData.url)) {
                        console.log('跳过重复书签:', bookmarkData.title, bookmarkData.url);
                        skipCount++;
                        continue;
                    }

                    // 创建书签
                    await chrome.bookmarks.create({
                        title: bookmarkData.title,
                        url: bookmarkData.url
                    });
                    
                    // 添加到已存在集合，避免同一批次中的重复
                    existingUrls.add(bookmarkData.url);
                    successCount++;
                } catch (error) {
                    console.error('创建书签失败:', bookmarkData, error);
                    errorCount++;
                }
            }

            // 刷新书签列表
            if (window.loadBookmarks) {
                await window.loadBookmarks();
            }

            // 显示结果
            let message = '';
            if (successCount > 0) {
                message += `成功导入 ${successCount} 个书签`;
            }
            if (skipCount > 0) {
                message += (message ? '，' : '') + `跳过 ${skipCount} 个重复书签`;
            }
            if (errorCount > 0) {
                message += (message ? '，' : '') + `${errorCount} 个失败`;
            }

            const type = errorCount > 0 ? 'warning' : (skipCount > 0 ? 'info' : 'success');
            this.showMessage(message || '没有导入任何书签', type);

        } catch (error) {
            console.error('导入失败:', error);
            this.showMessage('导入失败: ' + error.message, 'error');
        }
    }

    /**
     * 获取所有现有书签
     */
    async getAllExistingBookmarks() {
        try {
            const bookmarkTree = await chrome.bookmarks.getTree();
            const bookmarks = [];

            const traverse = (nodes) => {
                for (const node of nodes) {
                    if (node.url) {
                        bookmarks.push({
                            id: node.id,
                            title: node.title,
                            url: node.url
                        });
                    }
                    if (node.children) {
                        traverse(node.children);
                    }
                }
            };

            traverse(bookmarkTree);
            return bookmarks;
        } catch (error) {
            console.error('获取现有书签失败:', error);
            return [];
        }
    }

    /**
     * Base64 编码（支持 Unicode）
     */
    encodeBase64(str) {
        try {
            // 使用 TextEncoder 处理 Unicode 字符
            const bytes = new TextEncoder().encode(str);
            const binString = Array.from(bytes, (byte) =>
                String.fromCodePoint(byte)
            ).join("");
            return btoa(binString);
        } catch (error) {
            console.error('Base64 编码失败:', error);
            throw new Error('数据编码失败');
        }
    }

    /**
     * Base64 解码（支持 Unicode）
     */
    decodeBase64(str) {
        try {
            const binString = atob(str);
            const bytes = Uint8Array.from(binString, (m) => m.codePointAt(0));
            return new TextDecoder().decode(bytes);
        } catch (error) {
            console.error('Base64 解码失败:', error);
            throw new Error('数据解码失败');
        }
    }

    /**
     * 压缩数据（保持数据完整性，不做压缩）
     */
    compressData(data) {
        // 不做任何压缩，保持数据完整性
        // 如果需要压缩，可以使用 lz-string 等库
        return data;
    }

    /**
     * 解压数据
     */
    decompressData(data) {
        return data;
    }

    /**
     * HTML 转义（防止 XSS）
     */
    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * 显示消息
     */
    showMessage(text, type = 'info') {
        // 使用全局的 showMessage 函数
        if (window.showMessage) {
            window.showMessage(text, type);
        } else {
            console.log(`[${type}] ${text}`);
        }
    }

    /**
     * 检查分享链接
     */
    checkShareLink() {
        const hash = window.location.hash;
        if (hash.startsWith('#share=')) {
            // 自动显示导入对话框
            setTimeout(() => {
                this.showImportDialog();
                // 自动填充链接
                const link = window.location.href;
                const dialog = document.querySelector('.import-dialog');
                if (dialog) {
                    const linkTab = dialog.querySelector('[data-tab="link"]');
                    const linkBtn = dialog.querySelector('[data-tab="link"]');
                    if (linkBtn) linkBtn.click();
                    
                    setTimeout(() => {
                        const textarea = dialog.querySelector('#import-link');
                        if (textarea) {
                            textarea.value = link;
                            dialog.querySelector('.parse-link-btn').click();
                        }
                    }, 100);
                }
            }, 1000);
        }
    }
}

// 导出服务
window.BookmarkShareService = BookmarkShareService;