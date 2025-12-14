/**
 * 儲存模塊 - 使用本地存儲 (改用 localStorage，GUN.js 有初始化問題)
 */

const StorageModule = {
    storageKey: 'essayFeedback_',

    // 初始化儲存
    initialize() {
        try {
            // 檢查 localStorage 是否可用
            const test = '__test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            console.log('本地儲存初始化成功');
            return true;
        } catch (error) {
            console.error('本地儲存初始化失敗:', error);
            return false;
        }
    },

    // 保存分析結果
    async saveAnalysis(text, language, analysisResult, imageBase64 = null) {
        try {
            const timestamp = new Date().toISOString();
            const id = Date.now().toString();

            const data = {
                id: id,
                timestamp: timestamp,
                language: language,
                original_text: text,
                analysis_result: analysisResult,
                created_at: Date.now()
            };

            if (imageBase64) {
                data.image_base64 = imageBase64;
            }

            // 保存到 localStorage
            const key = this.storageKey + id;
            localStorage.setItem(key, JSON.stringify(data));
            console.log('分析結果已保存:', id);
            return data;
        } catch (error) {
            console.error('保存分析結果失敗:', error);
            throw error;
        }
    },

    // 獲取當日歷史記錄
    async getTodayHistory() {
        try {
            const todayStart = DateUtils.getTodayStartTimestamp();
            const todayEnd = DateUtils.getTodayEndTimestamp();
            const history = [];

            // 遍歷所有 localStorage 項目
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                
                if (key && key.startsWith(this.storageKey)) {
                    try {
                        const data = JSON.parse(localStorage.getItem(key));
                        
                        // 檢查是否在今天
                        if (data.created_at >= todayStart && data.created_at < todayEnd) {
                            history.push(data);
                        }
                    } catch (e) {
                        console.error('解析儲存數據失敗:', e);
                    }
                }
            }

            // 按時間倒序排列
            history.sort((a, b) => b.created_at - a.created_at);
            return history;
        } catch (error) {
            console.error('獲取歷史記錄失敗:', error);
            return [];
        }
    },

    // 刪除舊記錄（午夜時調用）
    async cleanOldRecords() {
        try {
            const todayStart = DateUtils.getTodayStartTimestamp();
            const keysToDelete = [];

            // 找出舊記錄
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                
                if (key && key.startsWith(this.storageKey)) {
                    try {
                        const data = JSON.parse(localStorage.getItem(key));
                        
                        if (data.created_at < todayStart) {
                            keysToDelete.push(key);
                        }
                    } catch (e) {
                        console.error('解析儲存數據失敗:', e);
                    }
                }
            }

            // 刪除舊記錄
            keysToDelete.forEach(key => {
                localStorage.removeItem(key);
            });

            console.log(`已清理 ${keysToDelete.length} 個舊記錄`);
            return keysToDelete.length;
        } catch (error) {
            console.error('清理舊記錄失敗:', error);
        }
    },

    // 獲取單個記錄
    async getRecord(id) {
        try {
            const key = this.storageKey + id;
            const data = localStorage.getItem(key);
            
            if (data) {
                return JSON.parse(data);
            } else {
                throw new Error('記錄不存在');
            }
        } catch (error) {
            console.error('獲取記錄失敗:', error);
            throw error;
        }
    },

    // 刪除單個記錄
    async deleteRecord(id) {
        try {
            const key = this.storageKey + id;
            localStorage.removeItem(key);
            console.log('記錄已刪除:', id);
            return true;
        } catch (error) {
            console.error('刪除記錄失敗:', error);
            throw error;
        }
    },

    // 獲取所有記錄（不限日期）
    async getAllRecords() {
        try {
            const records = [];
            
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                
                if (key && key.startsWith(this.storageKey)) {
                    try {
                        const data = JSON.parse(localStorage.getItem(key));
                        records.push(data);
                    } catch (e) {
                        console.error('解析儲存數據失敗:', e);
                    }
                }
            }

            records.sort((a, b) => b.created_at - a.created_at);
            return records;
        } catch (error) {
            console.error('獲取所有記錄失敗:', error);
            return [];
        }
    },

    // 清空所有記錄（調試用）
    async clearAll() {
        try {
            const keysToDelete = [];
            
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key && key.startsWith(this.storageKey)) {
                    keysToDelete.push(key);
                }
            }

            keysToDelete.forEach(key => {
                localStorage.removeItem(key);
            });

            console.log(`已清空所有 ${keysToDelete.length} 個記錄`);
            return keysToDelete.length;
        } catch (error) {
            console.error('清空記錄失敗:', error);
            throw error;
        }
    }
};

// 導出模塊
if (typeof module !== 'undefined' && module.exports) {
    module.exports = StorageModule;
}
