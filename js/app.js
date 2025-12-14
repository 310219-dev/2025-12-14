/**
 * 主應用邏輯
 */

const AppModule = {
    async initialize() {
        try {
            console.log('=== 智能作文評改助手 初始化中 ===');

            // 初始化各個模塊
            const ocrReady = await OCRModule.initialize();
            const storageReady = StorageModule.initialize();

            if (!ocrReady || !storageReady) {
                throw new Error('某些模塊初始化失敗');
            }

            console.log('✓ 所有模塊初始化成功');
            console.log('=== 應用已準備就緒 ===');

            return true;
        } catch (error) {
            console.error('應用初始化失敗:', error);
            alert('應用初始化失敗，請檢查瀏覽器控制臺');
            return false;
        }
    }
};

// 應用啟動
document.addEventListener('DOMContentLoaded', async () => {
    const success = await AppModule.initialize();
    if (success) {
        console.log('應用已啟動，可以開始使用！');
    }
});

// 導出模塊
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AppModule;
}
