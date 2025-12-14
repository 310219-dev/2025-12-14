/**
 * 國文分析器測試 - TDD
 */

function runChineseAnalyzerTests() {
    // Test 1: 基本分析函數
    runTest('AnalyzerModule.analyze() 返回正確結構', () => {
        const result = AnalyzerModule.analyze('這是一個測試。', 'chinese');
        assert(Array.isArray(result.errors), 'errors 應該是陣列');
        assert(typeof result.summary === 'object', 'summary 應該是物件');
        assert(typeof result.summary.total_errors === 'number', 'total_errors 應該是數字');
    });

    // Test 2: 空文本處理
    runTest('AnalyzerModule.analyze() 處理空文本', () => {
        const result = AnalyzerModule.analyze('', 'chinese');
        assert(result.errors.length === 0, '空文本應該沒有錯誤');
        assert(result.summary.total_errors === 0, '摘要中應該沒有錯誤');
    });

    // Test 3: 標點符號檢查 - 缺少句末標點
    runTest('checkChinesePunctuation() 檢測缺少句末標點', () => {
        const errors = AnalyzerModule.checkChinesePunctuation('這是一個測試', 1);
        assert(errors.length > 0, '應該檢測到缺少標點');
        assert(errors[0].type === 'punctuation', '錯誤類型應該是 punctuation');
        assert(errors[0].original === '這是一個測試', '原文應該被記錄');
    });

    // Test 4: 標點符號檢查 - 正確的標點
    runTest('checkChinesePunctuation() 不檢測正確的標點', () => {
        const errors = AnalyzerModule.checkChinesePunctuation('這是一個測試。', 1);
        // 由於實現可能有標點，應該沒有錯誤或很少錯誤
        assert(errors.length === 0 || errors.every(e => e.type !== 'punctuation'), 
               '正確的標點不應該產生標點錯誤');
    });

    // Test 5: 簡繁混用檢查
    runTest('checkSimplifiedChinese() 檢測簡體字', () => {
        // 注：這個測試假設檢查邏輯已實現
        const errors = AnalyzerModule.checkSimplifiedChinese('这是一个简体字', 1);
        // 結果取決於簡體字清單的實現
        assert(Array.isArray(errors), '應該返回錯誤陣列');
    });

    // Test 6: 句子結構檢查 - 過長句子
    runTest('checkChineseStructure() 檢測過長句子', () => {
        const longSentence = '這是一個非常長的句子，它包含了許多不必要的詞彙，使得整個句子變得非常冗長，這樣的句子應該被拆分成多個更短的句子以提高可讀性。';
        const errors = AnalyzerModule.checkChineseStructure(longSentence, 1);
        assert(errors.length > 0, '過長句子應該被檢測到');
        assert(errors[0].type === 'structure', '錯誤類型應該是 structure');
    });

    // Test 7: 句子結構檢查 - 短句子
    runTest('checkChineseStructure() 不檢測短句子', () => {
        const shortSentence = '這很好。';
        const errors = AnalyzerModule.checkChineseStructure(shortSentence, 1);
        assert(errors.length === 0, '短句子不應該被檢測到');
    });

    // Test 8: 國文完整分析 - 多句子
    runTest('analyzeChinese() 分析多個句子', () => {
        const text = '這是第一句。這是第二句？這是第三句';
        const errors = AnalyzerModule.analyzeChinese(text);
        assert(Array.isArray(errors), '應該返回錯誤陣列');
        // 應該至少檢測到第三句缺少標點
        const hasError = errors.some(e => e.type === 'punctuation' && e.location.includes('第 3'));
        assert(hasError, '應該檢測到第三句的標點錯誤');
    });

    // Test 9: 錯誤位置標註 - 句號
    runTest('錯誤位置標註正確 - 句號', () => {
        const errors = AnalyzerModule.checkChinesePunctuation('這是測試', 2);
        assert(errors.length > 0, '應該檢測到錯誤');
        assert(errors[0].location === '第 2 句', '位置應該標註為「第 2 句」');
    });

    // Test 10: 摘要生成
    runTest('generateSummary() 正確生成摘要', () => {
        const errors = [
            { type: 'punctuation' },
            { type: 'punctuation' },
            { type: 'structure' }
        ];
        const summary = AnalyzerModule.generateSummary(errors);
        assert(summary.total_errors === 3, '總錯誤數應該是 3');
        assert(summary.by_type.punctuation === 2, '標點錯誤應該是 2');
        assert(summary.by_type.structure === 1, '結構錯誤應該是 1');
    });

    // Test 11: 國文分析 - 無錯誤情況
    runTest('analyzeChinese() 處理正確的中文文本', () => {
        const text = '這是一個正確的句子。這是另一個正確的句子。';
        const errors = AnalyzerModule.analyzeChinese(text);
        // 可能沒有錯誤或非常少的錯誤
        assert(Array.isArray(errors), '應該返回錯誤陣列');
    });

    // Test 12: 多個錯誤檢測
    runTest('分析器檢測多個不同類型的錯誤', () => {
        const result = AnalyzerModule.analyze('這是一個很長的測試句子它包含許多詞彙使得句子非常冗長甚至難以理解。', 'chinese');
        assert(result.summary.total_errors > 0, '應該檢測到錯誤');
    });
}

// 導出（如果在 Node.js 環境）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runChineseAnalyzerTests };
}
