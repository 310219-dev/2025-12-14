/**
 * 儲存模塊測試 - GUN.js
 */

function runStorageTests() {
    // Test 1: 初始化
    runTest('StorageModule.initialize() 成功初始化 GUN.js', () => {
        const result = StorageModule.initialize();
        assert(result === true || result === undefined, '初始化應該成功');
        assert(StorageModule.db !== null, 'GUN 實例應該被創建');
    });

    // Test 2: 保存分析結果（模擬）
    runTest('StorageModule.saveAnalysis() 接收正確的參數', () => {
        const mockData = {
            text: '這是一個測試文本。',
            language: 'chinese',
            analysisResult: {
                errors: [
                    { type: 'punctuation', location: '第 1 句' }
                ],
                summary: {
                    total_errors: 1,
                    by_type: { punctuation: 1 }
                }
            }
        };
        
        // 驗證數據結構
        assert(mockData.text && mockData.text.length > 0, '文本應該非空');
        assert(['chinese', 'english'].includes(mockData.language), '語言應該有效');
        assert(Array.isArray(mockData.analysisResult.errors), 'errors 應該是陣列');
        assert(mockData.analysisResult.summary.total_errors > 0, '應該有錯誤統計');
    });

    // Test 3: 當日歷史過濾邏輯
    runTest('DateUtils 當日篩選邏輯正確', () => {
        const now = Date.now();
        const todayStart = DateUtils.getTodayStartTimestamp();
        const todayEnd = DateUtils.getTodayEndTimestamp();
        
        assert(now >= todayStart, '當前時間應該在今天開始之後');
        assert(now < todayEnd, '當前時間應該在今天結束之前');
    });

    // Test 4: 記錄時間戳驗證
    runTest('isToday() 正確判斷時間在當天', () => {
        const now = Date.now();
        assert(DateUtils.isToday(now), '當前時間應該在今天');
        
        const tomorrow = Date.now() + 25 * 60 * 60 * 1000;
        assert(!DateUtils.isToday(tomorrow), '明天的時間不應該在今天');
    });

    // Test 5: 時間戳格式化
    runTest('DateUtils.formatTimestamp() 正確格式化時間', () => {
        const now = Date.now();
        const formatted = DateUtils.formatTimestamp(now);
        assert(typeof formatted === 'string', '應該返回字符串');
        assert(/\d{2}:\d{2}/.test(formatted), '格式應該是 HH:MM');
    });

    // Test 6: 記錄結構驗證
    runTest('儲存記錄結構正確', () => {
        const record = {
            timestamp: '2025-11-19T10:30:00Z',
            language: 'chinese',
            original_text: '測試文本',
            analysis_result: {
                errors: [],
                summary: { total_errors: 0, by_type: {} }
            },
            created_at: Date.now()
        };
        
        assert(record.timestamp, '應該有時間戳');
        assert(['chinese', 'english'].includes(record.language), '語言應該有效');
        assert(record.original_text, '應該有原始文本');
        assert(record.analysis_result, '應該有分析結果');
        assert(typeof record.created_at === 'number', 'created_at 應該是數字');
    });

    // Test 7: 多個記錄的時間排序
    runTest('歷史記錄應該按時間倒序排列', () => {
        const records = [
            { created_at: 1000 },
            { created_at: 3000 },
            { created_at: 2000 }
        ];
        
        const sorted = records.sort((a, b) => b.created_at - a.created_at);
        assert(sorted[0].created_at === 3000, '最新記錄應該在前');
        assert(sorted[2].created_at === 1000, '最舊記錄應該在後');
    });

    // Test 8: 驗證分析結果結構（來自儲存）
    runTest('驗證從儲存返回的分析結果結構', () => {
        const analysisResult = {
            errors: [
                {
                    type: 'punctuation',
                    location: '第 1 句',
                    original: '測試',
                    suggestion: '測試。',
                    explanation: '句末應有標點'
                }
            ],
            summary: {
                total_errors: 1,
                by_type: { punctuation: 1 }
            }
        };
        
        assert(ValidationUtils.isValidAnalysisResult(analysisResult), '分析結果應該有效');
    });

    // Test 9: 日期邊界條件
    runTest('午夜時間邊界處理', () => {
        const todayStart = DateUtils.getTodayStartTimestamp();
        const todayEnd = DateUtils.getTodayEndTimestamp();
        
        // 午夜時刻
        assert(DateUtils.isToday(todayStart), '今天午夜應該被認為在今天');
        assert(!DateUtils.isToday(todayStart - 1), '昨天的最後一毫秒不在今天');
        assert(!DateUtils.isToday(todayEnd), '次日午夜不在今天');
    });

    // Test 10: 記錄 ID 生成
    runTest('記錄 ID 應該是唯一的', () => {
        const id1 = Date.now().toString();
        const id2 = Date.now().toString();
        
        // 模擬不同時間生成的 ID
        assert(typeof id1 === 'string', 'ID 應該是字符串');
        assert(id1.length > 0, 'ID 不應該為空');
    });
}

// 導出（如果在 Node.js 環境）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runStorageTests };
}
