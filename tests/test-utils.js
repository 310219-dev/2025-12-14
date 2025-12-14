/**
 * Utils 模塊測試
 */

function runUtilsTests() {
    // Test 1: 日期工具 - getTodayStartTimestamp
    runTest('DateUtils.getTodayStartTimestamp() 返回今天午夜時間戳', () => {
        const timestamp = DateUtils.getTodayStartTimestamp();
        const date = new Date(timestamp);
        assert(date.getHours() === 0, '小時應為 0');
        assert(date.getMinutes() === 0, '分鐘應為 0');
        assert(date.getSeconds() === 0, '秒應為 0');
    });

    // Test 2: 日期工具 - getTodayEndTimestamp
    runTest('DateUtils.getTodayEndTimestamp() 返回次日午夜時間戳', () => {
        const startTime = DateUtils.getTodayStartTimestamp();
        const endTime = DateUtils.getTodayEndTimestamp();
        const diff = endTime - startTime;
        const expectedDiff = 24 * 60 * 60 * 1000; // 24 小時的毫秒數
        assert(diff === expectedDiff, '時間差應為 24 小時');
    });

    // Test 3: 日期工具 - isToday
    runTest('DateUtils.isToday() 正確判斷時間戳是否在今天', () => {
        const now = Date.now();
        assert(DateUtils.isToday(now), '當前時間應該在今天');
        
        const yesterday = Date.now() - 24 * 60 * 60 * 1000;
        assert(!DateUtils.isToday(yesterday), '昨天的時間不應該在今天');
    });

    // Test 4: 字符串工具 - splitSentences
    runTest('StringUtils.splitSentences() 正確分割句子（中文）', () => {
        const text = '這是第一句。這是第二句！這是第三句？';
        const sentences = StringUtils.splitSentences(text);
        assert(sentences.length === 3, '應該分割成 3 個句子');
        assert(sentences[0] === '這是第一句', '第一句應該是「這是第一句」');
    });

    // Test 5: 字符串工具 - splitWords（中文）
    runTest('StringUtils.splitWords() 正確分割文本為詞（中文）', () => {
        const text = '這是一個測試';
        const words = StringUtils.splitWords(text, 'chinese');
        assert(words.length === 5, '應該分割成 5 個字');
        assert(words[0] === '這', '第一個字應該是「這」');
    });

    // Test 6: 字符串工具 - splitWords（英文）
    runTest('StringUtils.splitWords() 正確分割文本為詞（英文）', () => {
        const text = 'This is a test';
        const words = StringUtils.splitWords(text, 'english');
        assert(words.length === 4, '應該分割成 4 個詞');
        assert(words[0] === 'This', '第一個詞應該是「This」');
    });

    // Test 7: 字符串工具 - normalizeSpaces
    runTest('StringUtils.normalizeSpaces() 正確移除多餘空格', () => {
        const text = '  This   is  a   test  ';
        const normalized = StringUtils.normalizeSpaces(text);
        assert(normalized === 'This is a test', '應該移除所有多餘空格');
    });

    // Test 8: 驗證工具 - isValidLanguage
    runTest('ValidationUtils.isValidLanguage() 驗證語言代碼', () => {
        assert(ValidationUtils.isValidLanguage('chinese'), '「chinese」應該有效');
        assert(ValidationUtils.isValidLanguage('english'), '「english」應該有效');
        assert(!ValidationUtils.isValidLanguage('french'), '「french」應該無效');
    });

    // Test 9: 驗證工具 - isValidText
    runTest('ValidationUtils.isValidText() 驗證文本不為空', () => {
        assert(ValidationUtils.isValidText('Hello'), '非空文本應該有效');
        assert(!ValidationUtils.isValidText(''), '空文本應該無效');
        assert(!ValidationUtils.isValidText('   '), '只有空格的文本應該無效');
    });

    // Test 10: 驗證工具 - isValidAnalysisResult
    runTest('ValidationUtils.isValidAnalysisResult() 驗證分析結果結構', () => {
        const validResult = {
            errors: [],
            summary: { total_errors: 0, by_type: {} }
        };
        assert(ValidationUtils.isValidAnalysisResult(validResult), '有效的分析結果應該通過驗證');
        
        const invalidResult = { errors: 'invalid' };
        assert(!ValidationUtils.isValidAnalysisResult(invalidResult), '無效的分析結果應該不通過驗證');
    });
}

// 導出（如果在 Node.js 環境）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runUtilsTests };
}
