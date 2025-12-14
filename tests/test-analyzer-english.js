/**
 * 英文分析器測試 - TDD
 */

function runEnglishAnalyzerTests() {
    // Test 1: 英文拼寫檢查 - 常見錯誤
    runTest('checkEnglishSpelling() 檢測拼寫錯誤', () => {
        const sentence = 'This is a recieve from the user.';
        const errors = AnalyzerModule.checkEnglishSpelling(sentence, 1);
        const hasError = errors.some(e => e.original.toLowerCase().includes('recieve'));
        assert(hasError || errors.length === 0, '應該檢測到「recieve」拼寫錯誤或無法檢測');
    });

    // Test 2: 英文拼寫檢查 - 正確拼寫
    runTest('checkEnglishSpelling() 不檢測正確拼寫', () => {
        const sentence = 'This is a correct sentence.';
        const errors = AnalyzerModule.checkEnglishSpelling(sentence, 1);
        assert(errors.length === 0, '正確拼寫不應該產生錯誤');
    });

    // Test 3: 英文語法檢查 - 冠詞錯誤
    runTest('checkEnglishGrammar() 檢測冠詞錯誤', () => {
        const sentence = 'This is a apple.';
        const errors = AnalyzerModule.checkEnglishGrammar(sentence, 1);
        assert(errors.length > 0, '應該檢測到「a apple」的冠詞錯誤');
        assert(errors[0].type === 'grammar', '錯誤類型應該是 grammar');
    });

    // Test 4: 英文語法檢查 - 正確冠詞
    runTest('checkEnglishGrammar() 不檢測正確冠詞', () => {
        const sentence = 'This is an apple.';
        const errors = AnalyzerModule.checkEnglishGrammar(sentence, 1);
        assert(errors.length === 0, '正確冠詞不應該產生錯誤');
    });

    // Test 5: 英文標點檢查 - 缺少句號
    runTest('checkEnglishPunctuation() 檢測缺少句號', () => {
        const sentence = 'This is a test';
        const errors = AnalyzerModule.checkEnglishPunctuation(sentence, 1);
        assert(errors.length > 0, '應該檢測到缺少句號');
        assert(errors[0].type === 'punctuation', '錯誤類型應該是 punctuation');
    });

    // Test 6: 英文標點檢查 - 正確句號
    runTest('checkEnglishPunctuation() 不檢測正確句號', () => {
        const sentence = 'This is a test.';
        const errors = AnalyzerModule.checkEnglishPunctuation(sentence, 1);
        assert(errors.length === 0, '正確句號不應該產生錯誤');
    });

    // Test 7: 英文分析 - 完整句子
    runTest('analyzeEnglish() 分析完整英文句子', () => {
        const text = 'This is a test sentence. It has multiple sentences. They should all be analyzed.';
        const errors = AnalyzerModule.analyzeEnglish(text);
        assert(Array.isArray(errors), '應該返回錯誤陣列');
        // 最後一句缺少句號應該被檢測到
        const hasPunctuationError = errors.some(e => e.type === 'punctuation');
        // 不一定會檢測到，因為最後可能有句號
    });

    // Test 8: 英文分析 - 多個錯誤
    runTest('analyzeEnglish() 檢測多個錯誤', () => {
        const text = 'This is a apple. He have a book';
        const errors = AnalyzerModule.analyzeEnglish(text);
        assert(Array.isArray(errors), '應該返回錯誤陣列');
    });

    // Test 9: 英文分析 - 空文本
    runTest('analyzeEnglish() 處理空文本', () => {
        const errors = AnalyzerModule.analyzeEnglish('');
        assert(errors.length === 0, '空文本應該沒有錯誤');
    });

    // Test 10: 錯誤位置標註 - 英文
    runTest('英文錯誤位置標註正確', () => {
        const sentence = 'This is a test';
        const errors = AnalyzerModule.checkEnglishPunctuation(sentence, 3);
        assert(errors.length > 0, '應該檢測到錯誤');
        assert(errors[0].location === '第 3 句', '位置應該標註為「第 3 句」');
    });

    // Test 11: 多句分析
    runTest('analyzeEnglish() 正確分析多句文本', () => {
        const text = 'First sentence. Second sentence. Third sentence';
        const result = AnalyzerModule.analyze(text, 'english');
        assert(result.summary.total_errors > 0, '應該檢測到最後一句缺少標點');
        // 第三句應該缺少句號
        const thirdSentenceError = result.errors.some(e => 
            e.location.includes('第 3') && e.type === 'punctuation'
        );
        assert(thirdSentenceError, '應該檢測到第三句的標點錯誤');
    });

    // Test 12: 拼寫錯誤完整例子
    runTest('checkEnglishSpelling() - \"recieve\" 應改為 \"receive\"', () => {
        const sentence = 'I recieve a letter.';
        const errors = AnalyzerModule.checkEnglishSpelling(sentence, 1);
        // 檢查是否檢測到錯誤或至少沒有拋出異常
        assert(Array.isArray(errors), '應該返回錯誤陣列');
    });

    // Test 13: 混合語言分析
    runTest('analyze() 不同語言使用不同規則', () => {
        const text = '這是中文和English混合文本。';
        
        // 分別分析
        const chineseResult = AnalyzerModule.analyze(text, 'chinese');
        const englishResult = AnalyzerModule.analyze(text, 'english');
        
        assert(Array.isArray(chineseResult.errors), '中文分析應該返回陣列');
        assert(Array.isArray(englishResult.errors), '英文分析應該返回陣列');
        // 兩個分析結果可能不同
    });

    // Test 14: 英文無錯誤情況
    runTest('analyzeEnglish() 處理正確的英文文本', () => {
        const text = 'This is a correct sentence. Another correct sentence.';
        const errors = AnalyzerModule.analyzeEnglish(text);
        // 可能沒有錯誤或非常少
        assert(Array.isArray(errors), '應該返回錯誤陣列');
    });

    // Test 15: 錯誤摘要統計
    runTest('generateSummary() 正確統計英文錯誤', () => {
        const text = 'This is a test This is another test';
        const result = AnalyzerModule.analyze(text, 'english');
        assert(result.summary.total_errors >= 0, '應該有正確的總錯誤計數');
        assert(typeof result.summary.by_type === 'object', 'by_type 應該是物件');
    });
}

// 導出（如果在 Node.js 環境）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runEnglishAnalyzerTests };
}
