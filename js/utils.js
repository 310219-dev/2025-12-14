/**
 * 實用工具函數
 */

// 簡單的測試斷言（用於測試）
function assert(condition, message) {
    if (!condition) {
        throw new Error(`Assertion failed: ${message}`);
    }
}

// 日期工具
const DateUtils = {
    // 獲取當天開始時間戳（午夜）
    getTodayStartTimestamp() {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        return today.getTime();
    },

    // 獲取當天結束時間戳（次日午夜）
    getTodayEndTimestamp() {
        return this.getTodayStartTimestamp() + 24 * 60 * 60 * 1000;
    },

    // 判斷時間戳是否在今天
    isToday(timestamp) {
        const start = this.getTodayStartTimestamp();
        const end = this.getTodayEndTimestamp();
        return timestamp >= start && timestamp < end;
    },

    // 格式化時間戳為可讀格式
    formatTimestamp(timestamp) {
        const date = new Date(timestamp);
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        return `${hours}:${minutes}`;
    }
};

// 字符串工具
const StringUtils = {
    // 分割成句子
    splitSentences(text) {
        return text.split(/[。！？\n]+/).filter(s => s.trim().length > 0);
    },

    // 分割成詞（中文按字分割，英文按空格分割）
    splitWords(text, language = 'english') {
        if (language === 'chinese') {
            return text.split('').filter(c => c.trim().length > 0);
        } else {
            return text.split(/\s+/).filter(w => w.length > 0);
        }
    },

    // 查找子字符串位置
    findPosition(text, substring) {
        return text.indexOf(substring);
    },

    // 檢查是否包含簡體字
    hasSimplifiedChinese(text) {
        const simplifiedPattern = /[\u4e00-\u9fff](?:[\u0300-\u036f]|\u20de)/g;
        // 簡體中文和繁體中文的區分（簡化版）
        const simplifiedChars = [
            '的', '一', '是', '不', '了', '有', '大', '在', '人', '我',
            '他', '来', '了', '去', '地', '得', '而', '以', '和', '中'
        ];
        for (let char of text) {
            if (simplifiedChars.includes(char)) {
                return true;
            }
        }
        return false;
    },

    // 移除多餘空格
    normalizeSpaces(text) {
        return text.replace(/\s+/g, ' ').trim();
    }
};

// 驗證工具
const ValidationUtils = {
    // 驗證語言選擇
    isValidLanguage(language) {
        return ['chinese', 'english'].includes(language);
    },

    // 驗證文本不為空
    isValidText(text) {
        return typeof text === 'string' && text.trim().length > 0;
    },

    // 驗證分析結果結構
    isValidAnalysisResult(result) {
        return result && 
               Array.isArray(result.errors) && 
               typeof result.summary === 'object';
    }
};

// 導出工具（用於模塊化）
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        assert,
        DateUtils,
        StringUtils,
        ValidationUtils
    };
}
