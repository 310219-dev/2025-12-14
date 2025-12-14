/**
 * UI 模塊 - 用戶界面互動邏輯
 */

const UIModule = {
    // 初始化事件監聽器
    initialize() {
        const imageInput = document.getElementById('imageInput');
        const submitBtn = document.getElementById('submitBtn');
        
        if (imageInput) {
            imageInput.addEventListener('change', (e) => {
                this.handleImageSelected(e);
            });
        }
        
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                this.handleSubmit();
            });
        }

        console.log('UI 模塊初始化完成');
    },

    // 處理圖片選擇
    handleImageSelected(event) {
        const file = event.target.files[0];
        if (file) {
            console.log('圖片已選擇:', file.name);
        }
    },

    // 提交分析
    async handleSubmit() {
        const imageInput = document.getElementById('imageInput');
        const languageRadios = document.querySelectorAll('input[name="language"]');
        
        const file = imageInput.files[0];
        const language = Array.from(languageRadios).find(r => r.checked)?.value || 'chinese';

        if (!file) {
            alert('請先選擇圖片');
            return;
        }

        try {
            this.showLoading(true);

            // 1. OCR 識別
            console.log('開始 OCR...');
            const ocrLanguage = language === 'chinese' ? 'chi_tra' : 'eng';
            const ocrResult = await OCRModule.recognizeFromFile(file, ocrLanguage);

            if (!ocrResult.success) {
                throw new Error('OCR 失敗: ' + ocrResult.error);
            }

            const recognizedText = ocrResult.text;
            console.log('OCR 完成，識別文本:', recognizedText);

            // 2. 分析文本
            console.log('開始分析...');
            const analysisResult = AnalyzerModule.analyze(recognizedText, language);
            console.log('分析完成:', analysisResult);

            // 3. 讀取圖片為 Base64（可選，用於保存）
            let imageBase64 = null;
            try {
                const reader = new FileReader();
                imageBase64 = await new Promise((resolve) => {
                    reader.onload = () => {
                        resolve(reader.result);
                    };
                    reader.readAsDataURL(file);
                });
            } catch (e) {
                console.warn('圖片轉換失敗，不保存圖片:', e);
            }

            // 4. 保存到存儲
            console.log('保存結果...');
            try {
                await StorageModule.saveAnalysis(recognizedText, language, analysisResult, imageBase64);
                console.log('✓ 已保存到本地存儲');
            } catch (error) {
                console.error('保存失敗，但繼續顯示結果:', error);
                alert('警告: 保存失敗，但結果已顯示。請檢查瀏覽器存儲是否已滿。');
            }

            // 5. 顯示結果
            this.displayResults(recognizedText, analysisResult, language);

            // 6. 刷新歷史記錄
            await this.refreshHistory();

            this.showLoading(false);
        } catch (error) {
            console.error('分析失敗:', error);
            alert('分析失敗: ' + error.message);
            this.showLoading(false);
        }
    },

    // 顯示結果
    displayResults(text, analysisResult, language) {
        const resultContainer = document.getElementById('resultContainer');
        const ocrText = document.getElementById('ocrText');
        const errorList = document.getElementById('errorList');

        // 顯示 OCR 文本
        ocrText.textContent = text;

        // 顯示錯誤列表
        if (analysisResult.errors.length === 0) {
            errorList.innerHTML = '<p class="text-success">✓ 沒有發現錯誤！</p>';
        } else {
            errorList.innerHTML = analysisResult.errors.map(error => `
                <div class="error-item">
                    <div>
                        <span class="error-type">${this.getErrorTypeLabel(error.type)}</span>
                        <span class="error-location">${error.location}</span>
                    </div>
                    <div class="error-original">
                        <strong>原文：</strong> ${this.escapeHtml(error.original)}
                    </div>
                    <div class="error-suggestion">
                        <strong>建議：</strong> ${this.escapeHtml(error.suggestion)}
                    </div>
                    <div class="error-explanation">
                        📝 ${error.explanation}
                    </div>
                </div>
            `).join('');
        }

        // 顯示摘要
        const summary = analysisResult.summary;
        const summaryHtml = `
            <hr>
            <h6>錯誤摘要</h6>
            <p>
                <strong>總錯誤數：</strong> ${summary.total_errors}
                ${Object.entries(summary.by_type).map(([type, count]) => 
                    `<br><span class="badge bg-warning">${this.getErrorTypeLabel(type)}: ${count}</span>`
                ).join('')}
            </p>
        `;
        errorList.innerHTML += summaryHtml;

        resultContainer.style.display = 'block';
    },

    // 刷新歷史記錄
    async refreshHistory() {
        try {
            const history = await StorageModule.getTodayHistory();
            const historyList = document.getElementById('historyList');

            if (history.length === 0) {
                historyList.innerHTML = '<p class="text-muted">暫無記錄</p>';
            } else {
                historyList.innerHTML = history.map(item => `
                    <div class="history-item" data-id="${item.id}">
                        <div>
                            <strong>${item.original_text.substring(0, 50)}${item.original_text.length > 50 ? '...' : ''}</strong>
                            <span class="history-language">${item.language === 'chinese' ? '國文' : '英文'}</span>
                        </div>
                        <div class="history-timestamp">
                            ${DateUtils.formatTimestamp(item.created_at)}
                            | 錯誤: ${item.analysis_result.summary.total_errors}
                        </div>
                    </div>
                `).join('');

                // 添加歷史項目點擊事件
                document.querySelectorAll('.history-item').forEach(item => {
                    item.addEventListener('click', () => {
                        this.loadHistoryItem(item.dataset.id, history);
                    });
                });
            }
        } catch (error) {
            console.error('刷新歷史記錄失敗:', error);
        }
    },

    // 加載歷史項目
    loadHistoryItem(id, history) {
        const item = history.find(h => h.id === id);
        if (item) {
            this.displayResults(item.original_text, item.analysis_result, item.language);
        }
    },

    // 顯示/隱藏加載動畫
    showLoading(show) {
        const submitBtn = document.getElementById('submitBtn');
        if (show) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>處理中...';
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = '分析';
        }
    },

    // 錯誤類型標籤
    getErrorTypeLabel(type) {
        const labels = {
            'punctuation': '標點',
            'spelling': '拼寫',
            'grammar': '語法',
            'structure': '結構',
            'simplified_chinese': '簡繁混用',
            'tense': '時態',
            'article': '冠詞'
        };
        return labels[type] || type;
    },

    // HTML 轉義
    escapeHtml(text) {
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.replace(/[&<>"']/g, m => map[m]);
    }
};

// 初始化 UI
document.addEventListener('DOMContentLoaded', () => {
    UIModule.initialize();
});

// 導出模塊
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIModule;
}
