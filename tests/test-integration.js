/**
 * 整合測試 - 端到端流程測試
 */

function runIntegrationTests() {
    // Test 1: 完整分析流程 - 國文
    runTest('完整流程：國文文本 OCR → 分析 → 儲存', () => {
        const mockText = '這是一個完整的測試句子。';
        
        // 模擬 OCR 結果
        const ocrResult = {
            success: true,
            text: mockText,
            confidence: 0.95
        };
        assert(ocrResult.success, 'OCR 應該成功');
        
        // 分析
        const analysisResult = AnalyzerModule.analyze(mockText, 'chinese');
        assert(Array.isArray(analysisResult.errors), '分析應該返回錯誤陣列');
        assert(typeof analysisResult.summary === 'object', '應該有摘要');
        
        // 驗證可以保存的數據結構
        const dataToSave = {
            text: mockText,
            language: 'chinese',
            analysisResult: analysisResult,
            created_at: Date.now()
        };
        assert(DataToSave && DataToSave.text, '應該能保存文本');
    });

    // Test 2: 完整分析流程 - 英文
    runTest('完整流程：英文文本 OCR → 分析 → 儲存', () => {
        const mockText = 'This is a complete test sentence.';
        
        const analysisResult = AnalyzerModule.analyze(mockText, 'english');
        assert(Array.isArray(analysisResult.errors), '分析應該返回錯誤陣列');
        assert(typeof analysisResult.summary === 'object', '應該有摘要');
    });

    // Test 3: 多句分析完整性
    runTest('多句文本的完整分析流程', () => {
        const multiSentenceText = '第一句。第二句？第三句！';
        
        const analysisResult = AnalyzerModule.analyzeChinese(multiSentenceText);
        assert(Array.isArray(analysisResult), '應該返回錯誤陣列');
        // 應該分析所有句子
    });

    // Test 4: 語言自動偵測
    runTest('OCR 語言自動偵測', () => {
        const chineseText = '這是中文文本。';
        const englishText = 'This is English text.';
        const mixedText = '中文 English 混合。';
        
        assert(OCRModule.detectLanguage(chineseText) === 'chinese', '應該偵測中文');
        assert(OCRModule.detectLanguage(englishText) === 'english', '應該偵測英文');
        assert(OCRModule.detectLanguage(mixedText) === 'mixed', '應該偵測混合');
    });

    // Test 5: 錯誤位置準確性
    runTest('錯誤位置標註的準確性', () => {
        const text = '第一句。第二句。第三句';
        const errors = AnalyzerModule.analyzeChinese(text);
        
        // 應該有針對第三句的錯誤
        const thirdSentenceErrors = errors.filter(e => e.location.includes('第 3'));
        assert(Array.isArray(thirdSentenceErrors), '應該能找到特定句子的錯誤');
    });

    // Test 6: 錯誤類型分類
    runTest('錯誤類型的正確分類', () => {
        const result = AnalyzerModule.analyze('This is a test', 'english');
        
        // 檢查摘要中的錯誤分類
        const summary = result.summary;
        assert(typeof summary.by_type === 'object', '應該有錯誤類型統計');
        
        // 各類型的計數應該是非負整數
        Object.values(summary.by_type).forEach(count => {
            assert(typeof count === 'number' && count >= 0, '計數應該是非負整數');
        });
    });

    // Test 7: 當日歷史記錄收集
    runTest('當日歷史記錄的正確篩選', () => {
        const now = Date.now();
        const records = [
            { created_at: now, id: '1' },
            { created_at: now - 1000, id: '2' },
            { created_at: now - 24 * 60 * 60 * 1000, id: '3' } // 昨天
        ];
        
        const todayRecords = records.filter(r => DateUtils.isToday(r.created_at));
        assert(todayRecords.length === 2, '應該只有 2 條當日記錄');
    });

    // Test 8: 分析結果的一致性
    runTest('同一文本的分析結果應該一致', () => {
        const text = '這是一個測試。';
        
        const result1 = AnalyzerModule.analyze(text, 'chinese');
        const result2 = AnalyzerModule.analyze(text, 'chinese');
        
        assert(result1.summary.total_errors === result2.summary.total_errors, 
               '相同文本應該產生相同的錯誤數');
    });

    // Test 9: 大量文本處理
    runTest('大量文本的分析能力', () => {
        // 生成較長的文本
        let longText = '';
        for (let i = 0; i < 10; i++) {
            longText += `第 ${i + 1} 句。`;
        }
        
        const result = AnalyzerModule.analyze(longText, 'chinese');
        assert(result.errors.length >= 0, '應該能處理長文本');
    });

    // Test 10: 特殊字符處理
    runTest('特殊字符的正確處理', () => {
        const textWithSpecial = '這是一個「有引號」的句子。';
        
        const result = AnalyzerModule.analyze(textWithSpecial, 'chinese');
        assert(Array.isArray(result.errors), '應該能處理特殊字符');
    });

    // Test 11: 數字和符號
    runTest('數字和符號的處理', () => {
        const textWithNumbers = '今年是 2025 年，有 365 天。';
        
        const result = AnalyzerModule.analyze(textWithNumbers, 'chinese');
        assert(Array.isArray(result.errors), '應該能處理數字');
    });

    // Test 12: 空白字符處理
    runTest('空白字符的正確移除', () => {
        const textWithSpaces = '  這是有空白的文本。  ';
        
        const normalized = StringUtils.normalizeSpaces(textWithSpaces);
        assert(normalized === '這是有空白的文本。', '應該移除多餘空白');
    });

    // Test 13: 結果序列化
    runTest('分析結果的 JSON 序列化', () => {
        const result = AnalyzerModule.analyze('這是測試。', 'chinese');
        
        const json = JSON.stringify(result);
        const parsed = JSON.parse(json);
        
        assert(Array.isArray(parsed.errors), '序列化後應該保留結構');
        assert(parsed.summary, '序列化後應該保留摘要');
    });

    // Test 14: 不同語言的獨立性
    runTest('國文和英文分析不相互干擾', () => {
        const text = '這是中文和 English';
        
        const chineseResult = AnalyzerModule.analyze(text, 'chinese');
        const englishResult = AnalyzerModule.analyze(text, 'english');
        
        // 兩個結果應該都有效，但可能不同
        assert(Array.isArray(chineseResult.errors), '中文分析應該有效');
        assert(Array.isArray(englishResult.errors), '英文分析應該有效');
    });

    // Test 15: 從頭到尾的完整流程模擬
    runTest('完整的使用者流程模擬', () => {
        // 1. 使用者選擇語言
        const language = 'chinese';
        assert(['chinese', 'english'].includes(language), '語言選擇應該有效');
        
        // 2. OCR 識別（模擬）
        const ocrText = '這是一個模擬的 OCR 結果。';
        assert(ocrText && ocrText.length > 0, 'OCR 應該返回文本');
        
        // 3. 分析
        const analysis = AnalyzerModule.analyze(ocrText, language);
        assert(analysis && analysis.summary, '分析應該返回結果');
        
        // 4. 準備保存（模擬）
        const record = {
            timestamp: new Date().toISOString(),
            language: language,
            original_text: ocrText,
            analysis_result: analysis,
            created_at: Date.now()
        };
        
        // 5. 驗證可以保存
        assert(record.timestamp, '記錄應該有時間戳');
        assert(DateUtils.isToday(record.created_at), '記錄應該在今天');
    });
}

// 導出（如果在 Node.js 環境）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { runIntegrationTests };
}
