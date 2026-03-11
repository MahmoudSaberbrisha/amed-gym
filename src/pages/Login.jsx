import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, User, Lock, AlertCircle, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { useLoginMutation } from '@/services/authApi';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';
import raghwaLogo from '/public/logo.png';


const Login = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [shake, setShake] = useState(false);
  const [hasShownSuccessToast, setHasShownSuccessToast] = useState(false);

  // استخدام طلب تسجيل الدخول من الخادم
  const [login, { isLoading, error, isSuccess, data }] = useLoginMutation();
  const { toast } = useToast();
  const { login: authLogin } = useAuth();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // إعادة تعيين متغير toast عند بدء تسجيل دخول جديد
    setHasShownSuccessToast(false);
    
    if (!username.trim() || !password.trim()) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      toast({
        title: "حقول فارغة",
        description: "يرجى إدخال رقم الهاتف وكلمة المرور",
        variant: "destructive"
      });
      return;
    }

    try {
      await login({ 
        phoneNumber: username,
        password: password 
      }).unwrap();
    } catch (err) {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      
      // عرض رسالة الخطأ المناسبة
      if (err?.data?.message) {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: err.data.message,
          variant: "destructive"
        });
      } else if (err?.status === 'FETCH_ERROR') {
        toast({
          title: "خطأ في الاتصال",
          description: "خطأ في الاتصال بالخادم. تأكد من تشغيل الخادم",
          variant: "destructive"
        });
      } else {
        toast({
          title: "خطأ في تسجيل الدخول",
          description: "حدث خطأ في تسجيل الدخول",
          variant: "destructive"
        });
      }
    }
  };

  // إعادة تعيين toast عند تغيير بيانات تسجيل الدخول
  useEffect(() => {
    setHasShownSuccessToast(false);
  }, [username, password]);

  // معالجة نجاح تسجيل الدخول
  useEffect(() => {
    if (isSuccess && data && !hasShownSuccessToast) {
      if (data.token) {
        authLogin(data.token, data.data?.user);
        
        setHasShownSuccessToast(true);
        toast({
          title: "تم تسجيل الدخول",
          description: "تم تسجيل الدخول بنجاح!",
          variant: "default"
        });
        
        setTimeout(() => {
          navigate('/dashboard');
        }, 1000);
      }
    }
  }, [isSuccess, data, navigate, authLogin, toast, hasShownSuccessToast]);

  // Parallax effect for background
  useEffect(() => {
    const handleMouseMove = (e) => {
      const moveX = (e.clientX * -1) / 100;
      const moveY = (e.clientY * -1) / 100;
      const bg = document.querySelector('.parallax-bg');
      if (bg) {
        bg.style.transform = `translate3d(${moveX}px, ${moveY}px, 0)`;
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center p-4">
      {/* Background image with overlay */}
      <div 
        className="parallax-bg absolute inset-0 scale-105 transition-transform duration-100 ease-out"
        style={{
          backgroundImage: 'url(/bgg.jpeg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          imageRendering: 'crisp-edges',
          filter: 'none'
        }}
      />
      
      {/* Blue overlay for brand consistency - using MetaGym colors */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-600/40 via-blue-500/30 to-indigo-600/40" />
      
            
      {/* Main login container */}
      <div className={`max-w-sm mx-auto animate-scale-in relative z-10 ${shake ? 'animate-pulse' : ''}`}>
        {/* Login card with enhanced glassmorphism */}
        <Card className="bg-white/15 backdrop-blur-xl border border-white/25 rounded-3xl p-6 shadow-2xl transform transition-all duration-300 hover:scale-105 hover:bg-white/20">
          {/* Logo section */}
          <div className="text-center mb-6">
            {/* Company Logo */}
            <div className="mb-4">
              <img 
                src={raghwaLogo}
                className="w-24 h-auto mx-auto filter drop-shadow-xl"
              />
            </div>
            
            {/* Login Header */}
            <h2 className="text-xl font-bold text-white mb-2 drop-shadow-lg">
              تسجيل الدخول
            </h2>
            
          </div>

          {/* Login form with enhanced interactions */}
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Phone number field with floating label effect */}
            <div className="relative group">
              <Phone className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-blue-500" />
              <Input
                type="tel"
                placeholder="رقم الهاتف"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-12 pr-12 pl-4 bg-white/90 backdrop-blur-sm border-0 rounded-2xl text-gray-700 placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all duration-300 transform focus:scale-105"
              />
            </div>

            {/* Password field with enhanced security visual */}
            <div className="relative group">
              <Lock className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5 transition-colors group-focus-within:text-blue-500" />
              <Input
                type={showPassword ? 'text' : 'password'}
                placeholder="كلمة المرور"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 pr-12 pl-12 bg-white/90 backdrop-blur-sm border-0 rounded-2xl text-gray-700 placeholder:text-gray-500 focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all duration-300 transform focus:scale-105"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-all duration-200 hover:scale-110"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            {/* Enhanced login button with ripple effect */}
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold rounded-2xl transition-all duration-300 transform hover:scale-105 hover:shadow-2xl relative overflow-hidden group mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="absolute inset-0 bg-white opacity-0 group-hover:opacity-20 transition-opacity duration-300"></span>
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  جاري تسجيل الدخول...
                </div>
              ) : (
                <span className="relative z-10">دخول</span>
              )}
            </Button>

            {/* Enhanced forgot password link */}
            <div className="text-center mt-4">
              <button
                type="button"
                className="text-white/90 hover:text-white transition-all duration-200 text-sm font-medium hover:underline transform hover:scale-105"
              >
                نسيت كلمة المرور؟
              </button>
            </div>
          </form>
        </Card>

        {/* Enhanced footer */}
        <div className="text-center mt-6">
          <p className="text-xs text-white/80 drop-shadow-sm">
            © جميع الحقوق محفوظة Meta Codecx 2025.
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;