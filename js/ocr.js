/**
 * OCR 模塊 - 使用 Tesseract.js
 */

const OCRModule = {
    // 初始化 OCR
    async initialize() {
        try {
            // Tesseract.js 已通過 CDN 加載
            console.log('OCR 初始化成功');
            return true;
        } catch (error) {
            console.error('OCR 初始化失敗:', error);
            return false;
        }
    },

    // 從圖片進行 OCR 識別
    async recognizeFromImage(imagePath, language = 'chi_tra') {
        try {
            if (!imagePath) {
                throw new Error('圖片路徑不能為空');
            }

            console.log(`開始 OCR 識別: ${imagePath}, 語言: ${language}`);
            
            // 使用 Tesseract.js 進行識別
            const result = await Tesseract.recognize(imagePath, language, {
                logger: m => {
                    console.log('OCR 進度:', m.progress);
                }
            });

            const text = result.data.text;
            
            if (!text || text.trim().length === 0) {
                throw new Error('OCR 識別結果為空');
            }

            console.log('OCR 識別完成');
            return {
                success: true,
                text: text.trim(),
                confidence: result.data.confidence || 0
            };
        } catch (error) {
            console.error('OCR 識別失敗:', error);
            return {
                success: false,
                error: error.message,
                text: ''
            };
        }
    },

    // 從 File 對象進行 OCR
    async recognizeFromFile(file, language = 'chi_tra') {
        try {
            if (!(file instanceof File) && !(file instanceof Blob)) {
                throw new Error('輸入必須是 File 或 Blob 對象');
            }

            console.log(`開始處理文件: ${file.name}, 語言: ${language}`);

            // 讀取文件為 DataURL
            return new Promise((resolve, reject) => {
                const reader = new FileReader();
                
                reader.onload = async (event) => {
                    try {
                        const imageData = event.target.result;
                        console.log('文件已讀取，開始 OCR 識別...');
                        
                        // 調用 Tesseract.js
                        try {
                            const result = await Tesseract.recognize(
                                imageData, 
                                language,
                                {
                                    logger: m => {
                                        const progress = Math.round(m.progress * 100);
                                        console.log(`OCR 進度: ${progress}%`);
                                    }
                                }
                            );

                            const text = (result.data.text || '').trim();
                            
                            if (!text || text.length === 0) {
                                throw new Error('OCR 識別結果為空，請檢查圖片品質');
                            }

                            console.log('OCR 識別完成，文本長度:', text.length);
                            resolve({
                                success: true,
                                text: text,
                                confidence: result.data.confidence || 0
                            });
                        } catch (tesseractError) {
                            console.error('Tesseract.js 識別失敗:', tesseractError);
                            throw new Error('OCR 識別失敗: ' + tesseractError.message);
                        }
                    } catch (error) {
                        reject(error);
                    }
                };
                
                reader.onerror = () => {
                    reject(new Error('文件讀取失敗'));
                };

                reader.onabort = () => {
                    reject(new Error('文件讀取被中止'));
                };
                
                reader.readAsDataURL(file);
            });
        } catch (error) {
            console.error('文件 OCR 失敗:', error);
            return {
                success: false,
                error: error.message,
                text: ''
            };
        }
    },

    // 判斷文本語言（簡單檢查）
    detectLanguage(text) {
        if (!text) return 'unknown';
        
        // 檢查是否包含中文字符
        const chinesePattern = /[\u4e00-\u9fff]/g;
        const chineseMatches = text.match(chinesePattern) || [];
        
        // 檢查是否包含英文字符
        const englishPattern = /[a-zA-Z]/g;
        const englishMatches = text.match(englishPattern) || [];
        
        if (chineseMatches.length > englishMatches.length) {
            return 'chinese';
        } else if (englishMatches.length > chineseMatches.length) {
            return 'english';
        } else if (chineseMatches.length > 0) {
            return 'mixed';
        } else {
            return 'english';
        }
    }
};

// 導出模塊
if (typeof module !== 'undefined' && module.exports) {
    module.exports = OCRModule;
}
