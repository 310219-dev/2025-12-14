/**
 * 分析引擎 - 國文和英文分析邏輯
 */

const AnalyzerModule = {
    // 主分析函數
    analyze(text, language = 'chinese') {
        if (!text || text.trim().length === 0) {
            return {
                errors: [],
                summary: {
                    total_errors: 0,
                    by_type: {}
                }
            };
        }

        let errors = [];

        if (language === 'chinese') {
            errors = this.analyzeChinese(text);
        } else if (language === 'english') {
            errors = this.analyzeEnglish(text);
        }

        // 生成摘要
        const summary = this.generateSummary(errors);

        return {
            errors: errors,
            summary: summary
        };
    },

    // 國文分析
    analyzeChinese(text) {
        const errors = [];
        const sentences = StringUtils.splitSentences(text);

        sentences.forEach((sentence, sentenceIndex) => {
            const sentenceNum = sentenceIndex + 1;
            
            // 1. 檢查句末標點
            errors.push(...this.checkChinesePunctuation(sentence, sentenceNum));
            
            // 2. 檢查簡繁混用
            errors.push(...this.checkSimplifiedChinese(sentence, sentenceNum));
            
            // 3. 檢查句式結構
            errors.push(...this.checkChineseStructure(sentence, sentenceNum));
        });

        return errors;
    },

    // 英文分析
    analyzeEnglish(text) {
        const errors = [];
        const sentences = text.match(/[^.!?\n]+[.!?\n]*/g) || [];

        sentences.forEach((sentence, sentenceIndex) => {
            const sentenceNum = sentenceIndex + 1;
            const trimmed = sentence.trim();
            
            if (trimmed.length === 0) return;
            
            // 1. 檢查拼寫
            errors.push(...this.checkEnglishSpelling(trimmed, sentenceNum));
            
            // 2. 檢查語法
            errors.push(...this.checkEnglishGrammar(trimmed, sentenceNum));
            
            // 3. 檢查標點
            errors.push(...this.checkEnglishPunctuation(trimmed, sentenceNum));
        });

        return errors;
    },

    // ===== 國文檢查函數 =====

    checkChinesePunctuation(sentence, sentenceNum) {
        const errors = [];
        const punctuation = ['。', '，', '；', '：', '！', '？'];
        
        // 檢查句末標點
        if (sentence.length > 0) {
            const lastChar = sentence[sentence.length - 1];
            if (!punctuation.includes(lastChar)) {
                errors.push({
                    type: 'punctuation',
                    location: `第 ${sentenceNum} 句`,
                    original: sentence,
                    suggestion: sentence + '。',
                    explanation: '句末應以標點符號結尾'
                });
            }
        }
        
        return errors;
    },

    checkSimplifiedChinese(sentence, sentenceNum) {
        const errors = [];
        // 簡體字檢查清單（常見簡體字）
        const simplifiedMap = {
            '的': true, '了': true, '是': true, '不': true,
            '在': true, '有': true, '和': true, '大': true,
            '为': true, '从': true, '来': true, '去': true
        };
        
        for (let i = 0; i < sentence.length; i++) {
            const char = sentence[i];
            if (simplifiedMap[char]) {
                errors.push({
                    type: 'simplified_chinese',
                    location: `第 ${sentenceNum} 句，第 ${i + 1} 字`,
                    original: char,
                    suggestion: `（請檢查是否為簡體字）`,
                    explanation: '文章應使用繁體中文'
                });
            }
        }
        
        return errors;
    },

    checkChineseStructure(sentence, sentenceNum) {
        const errors = [];
        
        // 檢查句子是否過長（超過 50 個字）
        if (sentence.length > 50) {
            errors.push({
                type: 'structure',
                location: `第 ${sentenceNum} 句`,
                original: sentence.substring(0, 30) + '...',
                suggestion: '考慮將長句拆分為多個短句',
                explanation: '這個句子可能過長，不易閱讀'
            });
        }
        
        return errors;
    },

    // ===== 英文檢查函數 =====

    checkEnglishSpelling(sentence, sentenceNum) {
        const errors = [];
        // 常見拼寫錯誤詞彙
        const misspellingMap = {
            'recieve': 'receive',
            'accomodate': 'accommodate',
            'occured': 'occurred',
            'seperete': 'separate',
            'untill': 'until',
            'thier': 'their',
            'wiht': 'with',
            'becuase': 'because'
        };
        
        const words = sentence.split(/\s+/);
        words.forEach((word, wordIndex) => {
            const cleanWord = word.toLowerCase().replace(/[.,!?;:]/g, '');
            if (misspellingMap[cleanWord]) {
                errors.push({
                    type: 'spelling',
                    location: `第 ${sentenceNum} 句，第 ${wordIndex + 1} 詞`,
                    original: word,
                    suggestion: misspellingMap[cleanWord],
                    explanation: `拼寫錯誤：應為 "${misspellingMap[cleanWord]}"`
                });
            }
        });
        
        return errors;
    },

    checkEnglishGrammar(sentence, sentenceNum) {
        const errors = [];
        
        // 檢查冠詞使用（簡單規則）
        const aPattern = /\ba\s+[aeiou]/gi;
        const matches = sentence.match(aPattern);
        if (matches) {
            matches.forEach((match, idx) => {
                errors.push({
                    type: 'grammar',
                    location: `第 ${sentenceNum} 句`,
                    original: match,
                    suggestion: match.replace(/\ba\s+/, 'an '),
                    explanation: '在元音前應使用 "an" 而不是 "a"'
                });
            });
        }
        
        return errors;
    },

    checkEnglishPunctuation(sentence, sentenceNum) {
        const errors = [];
        
        // 檢查句末標點
        if (!sentence.match(/[.!?]$/)) {
            errors.push({
                type: 'punctuation',
                location: `第 ${sentenceNum} 句`,
                original: sentence,
                suggestion: sentence + '.',
                explanation: '英文句子應以句號結尾'
            });
        }
        
        return errors;
    },

    // 生成錯誤摘要
    generateSummary(errors) {
        const byType = {};
        
        errors.forEach(error => {
            byType[error.type] = (byType[error.type] || 0) + 1;
        });
        
        return {
            total_errors: errors.length,
            by_type: byType
        };
    }
};

// 導出模塊
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnalyzerModule;
}
