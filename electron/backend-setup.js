/**
 * ملف لإعداد وبدء Backend Server داخل Electron
 * يتم استدعاء هذا الملف من main.js
 */

const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

class BackendManager {
  constructor() {
    this.backendProcess = null;
    this.isRunning = false;
    this.port = 5000;
  }

  /**
   * التحقق من توفر Backend
   */
  isBackendAvailable() {
    const isDev = process.env.NODE_ENV === 'development';
    
    if (isDev) {
      // في وضع التطوير، نفترض أن Backend يعمل بالفعل
      return true;
    }

    // في الإنتاج، نتحقق من وجود مجلد Backend
    const backendPath = path.join(process.resourcesPath, 'backend');
    return fs.existsSync(backendPath);
  }

  /**
   * بدء Backend Server
   */
  start() {
    return new Promise((resolve, reject) => {
      const isDev = process.env.NODE_ENV === 'development';

      if (isDev) {
        console.log('🔧 Development mode: Backend should be running separately on port', this.port);
        this.isRunning = true;
        resolve(true);
        return;
      }

      // في الإنتاج، نبدأ Backend تلقائياً
      console.log('📦 Production mode: Starting embedded backend...');
      const backendPath = path.join(process.resourcesPath, 'backend', 'app.js');
      
      if (!fs.existsSync(backendPath)) {
        console.error('❌ Backend files not found at:', backendPath);
        reject(new Error('Backend files not found'));
        return;
      }

      console.log('🚀 Starting backend server from:', backendPath);

      // إعداد متغيرات البيئة
      const env = {
        ...process.env,
        NODE_ENV: 'production',
        PORT: this.port,
        // إضافة متغيرات البيئة الأخرى حسب الحاجة
        DB_PATH: path.join(process.resourcesPath, 'backend', 'database.sqlite'),
      };

      // بدء العملية
      console.log(`✨ Launching backend: node ${backendPath}`);
      this.backendProcess = spawn('node', [backendPath], {
        env,
        stdio: ['ignore', 'pipe', 'pipe']
      });

      // معالجة المخرجات
      this.backendProcess.stdout.on('data', (data) => {
        console.log('Backend:', data.toString().trim());
      });

      this.backendProcess.stderr.on('data', (data) => {
        console.error('Backend Error:', data.toString().trim());
      });

      this.backendProcess.on('error', (err) => {
        console.error('❌ Failed to start backend:', err);
        this.isRunning = false;
        reject(err);
      });

      this.backendProcess.on('exit', (code) => {
        console.log(`Backend process exited with code ${code}`);
        this.isRunning = false;
      });

      // انتظار قليلاً للتأكد من بدء Backend
      setTimeout(() => {
        this.isRunning = true;
        console.log('✅ Backend server started successfully on port', this.port);
        console.log('🌐 Backend API available at: http://localhost:' + this.port);
        resolve(true);
      }, 2000);
    });
  }

  /**
   * إيقاف Backend Server
   */
  stop() {
    return new Promise((resolve) => {
      if (this.backendProcess && this.isRunning) {
        console.log('🛑 Stopping backend server...');
        
        this.backendProcess.on('exit', () => {
          console.log('✅ Backend server stopped');
          this.isRunning = false;
          this.backendProcess = null;
          resolve();
        });

        // محاولة الإيقاف بشكل نظيف
        this.backendProcess.kill('SIGTERM');

        // إيقاف قسري بعد 5 ثوانٍ
        setTimeout(() => {
          if (this.backendProcess) {
            console.log('⚠️ Force stopping backend...');
            this.backendProcess.kill('SIGKILL');
          }
          resolve();
        }, 5000);
      } else {
        resolve();
      }
    });
  }

  /**
   * إعادة تشغيل Backend
   */
  async restart() {
    await this.stop();
    await this.start();
  }

  /**
   * الحصول على حالة Backend
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      port: this.port,
      pid: this.backendProcess ? this.backendProcess.pid : null
    };
  }
}

module.exports = BackendManager;

