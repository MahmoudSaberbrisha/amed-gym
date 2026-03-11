const { contextBridge, ipcRenderer } = require('electron');

// تعريض APIs آمنة للـ renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // الحصول على معلومات التطبيق
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  getAppPath: () => ipcRenderer.invoke('get-app-path'),
  
  // يمكنك إضافة المزيد من الـ APIs هنا حسب الحاجة
  platform: process.platform,
  
  // للتحقق من أننا نعمل في Electron
  isElectron: true
});

// إخفاء أي معلومات حساسة من console
window.addEventListener('DOMContentLoaded', () => {
  console.log('Running in Electron environment');
  console.log('Platform:', process.platform);
});

