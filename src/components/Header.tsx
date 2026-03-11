import {
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  Moon,
  Sun,
  Calendar,
  Clock,
} from "lucide-react";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useTheme } from "next-themes";

// MetaGym header palette
const LIGHT_BG = "bg-[hsl(var(--background))]/95";
const DARK_COFFEE_GRADIENT =
  "bg-gradient-to-l from-[#050608] via-[#11131b] to-[#1b2030]";

export function Header() {
  const { theme, setTheme } = useTheme();
  const [currentDate, setCurrentDate] = useState(new Date());
  const { user, logout } = useAuth();
  const { language, t } = useLanguage();
  const navigate = useNavigate();

  // الحصول على بيانات المستخدم
  const userName =
    user?.name || user?.username || user?.email || (language === "ar" ? "المستخدم" : "User");

  // التعامل مع role كـ object أو string
  let userRole = language === "ar" ? "مستخدم" : "User";
  if (user?.role) {
    if (typeof user.role === "string") {
      userRole = user.role;
    } else if (typeof user.role === "object" && user.role.roleName) {
      userRole = user.role.roleName;
    }
  } else if (user?.roleName) {
    userRole = user.roleName;
  }

  const userEmail = user?.email || "user@example.com";
  const userInitials =
    userName
      .split(" ")
      .map((n: string) => n[0])
      .join("")
      .substring(0, 2) || (language === "ar" ? "أح" : "Us");

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(language === "ar" ? "ar-SA" : "en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(language === "ar" ? "ar-SA" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const getCurrentFiscalYear = () => {
    const now = new Date();
    const year = now.getFullYear();
    // العام المالي يبدأ من أبريل
    const fiscalYear = now.getMonth() >= 3 ? year : year - 1;
    return `${fiscalYear}/${fiscalYear + 1}`;
  };

  // Determine header background based on theme
  const headerBg =
    theme === "dark"
      ? DARK_COFFEE_GRADIENT
      : LIGHT_BG + " bg-opacity-95";

  // For text color in logo and header - ألوان القهوة والذهبي
  const logoTextGradient =
    theme === "dark"
      ? "bg-gradient-to-r from-[#f9e7a7] via-[#d4af37] to-[#f5d97d] bg-clip-text text-transparent"
      : "bg-gradient-to-r from-[#4a3a18] via-[#c6a23a] to-[#f5d97d] bg-clip-text text-transparent";

  return (
    <header
      className={`sticky top-0 z-50 w-full border-b border-primary/25 ${headerBg} backdrop-blur-xl supports-[backdrop-filter]:bg-white/80 dark:supports-[backdrop-filter]:bg-[rgba(5,6,8,0.85)] shadow-elegant-glow transition-all duration-500`}
    >
      <div className="flex h-14 items-center justify-between px-5">
        <div className="flex items-center gap-4 order-1">
          <SidebarTrigger className="text-foreground hover:bg-primary/15 dark:hover:bg-primary/20 hover:scale-105 transition-all duration-200 p-1.5 rounded-xl border border-transparent hover:border-primary/30 shadow-sm hover:shadow-md" />

          {/* Logo and Company Name */}
          <Link
            to="/dashboard"
            className="flex items-center gap-3 mr-4 group cursor-pointer"
          >
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-xl blur-md opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
              <img
                src="/logo.png"
                alt="KINGS-HUB"
                className="relative w-10 h-10 rounded-xl shadow-lg ring-2 ring-primary/45 hover:ring-primary/65 transition-all duration-300 group-hover:scale-110 group-hover:rotate-1"
              />
              <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <div className="absolute inset-0 rounded-xl bg-gradient-to-bl from-accent/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </div>
            <div className="hidden md:block text-right">
              <h1
                className={`text-lg font-bold ${logoTextGradient} group-hover:from-[hsl(var(--primary))] group-hover:to-[hsl(var(--accent))] transition-all duration-300 tracking-wide`}
              >
                KINGS-HUB
              </h1>
              <p className="text-[10px] text-muted-foreground font-medium group-hover:text-foreground/80 transition-colors duration-300">
                {language === "ar" ? "منصة إدارة نادي KINGS-HUB المتكاملة" : "KINGS-HUB Integrated Management Platform"}
              </p>
            </div>
            {/* Show only logo on small screens */}
            <div className="md:hidden text-right">
              <h1
                className={`text-base font-bold ${logoTextGradient}`}
              >
                KINGS-HUB
              </h1>
            </div>
          </Link>

          
        </div>

        <div className="flex items-center order-2 animate-fade-in">
          <div className="flex items-center gap-4">
            <div
              className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-lg group ${
                theme === "dark"
                  ? "bg-[rgba(17,19,27,0.65)] border-sidebar-border/50 hover:border-primary/30"
                  : "bg-[rgba(220,85,55,0.12)] border-primary/30 hover:border-primary/50"
              }`}
            >
              <div className="p-1 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 group-hover:from-primary/30 group-hover:to-accent/30 transition-all duration-300">
                <Calendar className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="text-right">
                <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
                  {formatDate(currentDate)}
                </p>
              </div>
            </div>

            <div
              className={`flex items-center gap-2.5 px-3 py-2 rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-lg group ${
                theme === "dark"
                  ? "bg-[rgba(17,19,27,0.65)] border-sidebar-border/50 hover:border-primary/30"
                  : "bg-[rgba(220,85,55,0.12)] border-primary/30 hover:border-primary/50"
              }`}
            >
              <div className="p-1 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 group-hover:from-primary/30 group-hover:to-accent/30 transition-all duration-300">
                <Clock className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="text-right">
                <p className="text-base font-bold text-primary font-mono group-hover:scale-105 transition-transform duration-300">
                  {formatTime(currentDate)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 px-3 py-2 rounded-2xl bg-gradient-to-l from-white via-[hsl(var(--background))] to-[hsl(var(--primary))]/80 text-foreground shadow-glow dark:from-[#050608] dark:via-[#11131b] dark:to-[hsl(var(--primary))]/80 dark:text-primary-foreground backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:shadow-xl group">
              <div className="p-1 rounded-lg bg-gradient-to-br from-primary/30 to-accent/30 group-hover:from-primary/40 group-hover:to-accent/40 transition-all duration-300">
                <Calendar className="h-3.5 w-3.5 text-primary group-hover:animate-pulse" />
              </div>
              <div className="text-center">
                <p className="text-[10px] font-semibold group-hover:text-primary transition-colors duration-300">{language === "ar" ? "العام المالي" : "Fiscal Year"}</p>
                <p className="text-xs font-bold group-hover:scale-105 transition-transform duration-300">{getCurrentFiscalYear()}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 order-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="hover:bg-primary/15 dark:hover:bg-primary/20 hover:scale-105 transition-all duration-200 rounded-2xl border border-transparent hover:border-primary/30 shadow-sm hover:shadow-md p-2"
          >
            <Sun className="h-3.5 w-3.5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0 text-primary" />
            <Moon className="absolute h-3.5 w-3.5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100 text-primary" />
            <span className="sr-only">{language === "ar" ? "تبديل الوضع" : "Toggle theme"}</span>
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="relative hover:bg-primary/15 dark:hover:bg-primary/20 hover:scale-105 transition-all duration-200 rounded-2xl border border-transparent hover:border-primary/30 shadow-sm hover:shadow-md p-2"
              >
                <div className="relative">
                  <Bell className="h-3.5 w-3.5 text-primary" />
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-full animate-pulse opacity-0 hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <Badge className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 text-[10px] bg-gradient-to-tr from-[#f9e7a7] via-[#d4af37] to-[#f4d87c] text-primary-foreground animate-bounce-gentle shadow-lg">
                  3
                </Badge>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className={`w-80 ${
                theme === "dark"
                  ? "bg-[rgba(8,9,12,0.92)]"
                  : "bg-[rgba(255,255,255,0.95)]"
              } backdrop-blur-xl border border-primary/25 shadow-glass animate-scale-in rounded-2xl`}
            >
              <div className="p-3 border-b border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
                <h4 className="font-bold text-primary flex items-center gap-2">
                  <div className="p-0.5 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                    <Bell className="h-3.5 w-3.5 text-primary" />
                  </div>
                  <span className="text-sm">{language === "ar" ? "الإشعارات" : "Notifications"}</span>
                </h4>
              </div>
              <div className="p-1.5 max-h-64 overflow-y-auto">
                <div className="flex items-start gap-2.5 p-2.5 hover:bg-primary/10 rounded-xl transition-all duration-200 hover:scale-[1.02] group">
                  <div className="w-2.5 h-2.5 bg-gradient-to-tr from-[#f9e7a7] via-[#d4af37] to-[#f4d87c] rounded-full mt-2 animate-pulse shadow-sm"></div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold group-hover:text-primary transition-colors duration-200">
                      {language === "ar" ? "تم إنجاز طلب جديد" : "New order completed"}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {language === "ar" ? "منذ 5 دقائق" : "5 minutes ago"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 hover:bg-primary/10 rounded-xl transition-all duration-200 hover:scale-[1.02] group">
                  <div className="w-2.5 h-2.5 bg-warning rounded-full mt-2 shadow-sm"></div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold group-hover:text-primary transition-colors duration-200">
                      {language === "ar" ? "موعد جديد قيد المراجعة" : "New appointment under review"}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {language === "ar" ? "منذ 15 دقيقة" : "15 minutes ago"}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 p-2.5 hover:bg-primary/10 rounded-xl transition-all duration-200 hover:scale-[1.02] group">
                  <div className="w-2.5 h-2.5 bg-success rounded-full mt-2 shadow-sm"></div>
                  <div className="flex-1">
                    <p className="text-xs font-semibold group-hover:text-primary transition-colors duration-200">
                      {language === "ar" ? "تم استلام دفعة جديدة" : "New payment received"}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {language === "ar" ? "منذ ساعة" : "1 hour ago"}
                    </p>
                  </div>
                </div>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2.5 hover:bg-primary/15 dark:hover:bg-primary/20 hover:scale-[1.02] transition-all duration-200 rounded-2xl p-2.5 border border-transparent hover:border-primary/30 shadow-sm hover:shadow-md group"
              >
                <div className="text-right hidden sm:block">
                  <p className="text-xs font-bold group-hover:text-primary transition-colors duration-200">{userName}</p>
                  <p className="text-[10px] text-muted-foreground group-hover:text-foreground/80 transition-colors duration-200">{userRole}</p>
                </div>
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-xl blur-sm opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                  <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-white via-[#f4e7c3] to-[#d4af37]/85 text-foreground flex items-center justify-center shadow-brand dark:from-[#050608] dark:via-[#1b2030] dark:to-[#d4af37]/85 dark:text-primary-foreground group-hover:scale-110 group-hover:rotate-1 transition-all duration-300">
                    <span className="text-sm font-bold">{userInitials}</span>
                  </div>
                  <div className="absolute inset-0 rounded-xl bg-gradient-to-tr from-primary/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className={`w-64 ${
                theme === "dark"
                  ? "bg-[rgba(8,9,12,0.92)]"
                  : "bg-[rgba(255,255,255,0.95)]"
              } backdrop-blur-xl border border-primary/25 shadow-glass animate-scale-in rounded-2xl`}
            >
              <div className="p-3 border-b border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-xl blur-sm"></div>
                    <div className="relative w-10 h-10 rounded-xl bg-gradient-to-br from-white via-[#f4e7c3] to-[#d4af37]/85 text-foreground flex items-center justify-center shadow-brand dark:from-[#050608] dark:via-[#1b2030] dark:to-[#d4af37]/85 dark:text-primary-foreground">
                      <User className="h-5 w-5 text-foreground dark:text-primary-foreground" />
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold">{userName}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {userEmail}
                    </p>
                  </div>
                </div>
              </div>
              <div className="p-1.5">
                <DropdownMenuItem
                  asChild
                  className="gap-2.5 p-2.5 rounded-xl hover:bg-primary/10 transition-all duration-200 cursor-pointer hover:scale-[1.02] group"
                >
                  <Link to="/profile" className="flex items-center gap-2.5 w-full">
                    <div className="p-1 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 group-hover:from-primary/30 group-hover:to-accent/30 transition-all duration-300">
                      <User className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="text-xs font-semibold group-hover:text-primary transition-colors duration-200">{language === "ar" ? "الملف الشخصي" : "Profile"}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  asChild
                  className="gap-2.5 p-2.5 rounded-xl hover:bg-primary/10 transition-all duration-200 cursor-pointer hover:scale-[1.02] group"
                >
                  <Link to="/user-settings" className="flex items-center gap-2.5 w-full">
                    <div className="p-1 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20 group-hover:from-primary/30 group-hover:to-accent/30 transition-all duration-300">
                      <Settings className="h-3.5 w-3.5 text-primary" />
                    </div>
                    <span className="text-xs font-semibold group-hover:text-primary transition-colors duration-200">{language === "ar" ? "الإعدادات" : "Settings"}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="my-1.5 bg-primary/20" />
                <DropdownMenuItem
                  onClick={() => {
                    logout();
                    navigate("/login");
                  }}
                  className="gap-2.5 p-2.5 rounded-xl text-destructive hover:bg-destructive/10 transition-all duration-200 cursor-pointer flex items-center w-full hover:scale-[1.02] group"
                >
                  <div className="p-1 rounded-lg bg-gradient-to-br from-destructive/20 to-destructive/10 group-hover:from-destructive/30 group-hover:to-destructive/20 transition-all duration-300">
                    <LogOut className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-xs font-semibold">{language === "ar" ? "تسجيل الخروج" : "Logout"}</span>
                </DropdownMenuItem>
              </div>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}