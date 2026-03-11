import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { ReactNode } from "react";

interface StatisticsCardProps {
  title: string;
  value: string | number;
  subtitle: string | ReactNode;
  icon: LucideIcon;
  iconColor?: string;
  borderColor?: string;
  bgGradient?: string;
  onClick?: () => void;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  index?: number;
}

export function StatisticsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  iconColor = 'blue',
  trend,
  trendValue,
  index = 0,
  onClick
}: StatisticsCardProps) {
  
  const getColorConfig = (color: string) => {
    const configs: Record<string, any> = {
      blue: {
        bg: 'bg-gradient-to-br from-blue-600 to-blue-800',
        iconBg: 'bg-blue-500/20',
        text: 'text-blue-100',
        titleText: 'text-blue-300',
        border: 'border-blue-400/30',
        shadow: 'shadow-blue-500/20',
        glow: 'group-hover:shadow-blue-500/30',
      },
      green: {
        bg: 'bg-gradient-to-br from-emerald-600 to-emerald-800',
        iconBg: 'bg-emerald-500/20',
        text: 'text-emerald-100',
        titleText: 'text-emerald-300',
        border: 'border-emerald-400/30',
        shadow: 'shadow-emerald-500/20',
        glow: 'group-hover:shadow-emerald-500/30',
      },
      purple: {
        bg: 'bg-gradient-to-br from-purple-600 to-purple-800',
        iconBg: 'bg-purple-500/20',
        text: 'text-purple-100',
        titleText: 'text-purple-300',
        border: 'border-purple-400/30',
        shadow: 'shadow-purple-500/20',
        glow: 'group-hover:shadow-purple-500/30',
      },
      orange: {
        bg: 'bg-gradient-to-br from-orange-600 to-orange-800',
        iconBg: 'bg-orange-500/20',
        text: 'text-orange-100',
        titleText: 'text-orange-300',
        border: 'border-orange-400/30',
        shadow: 'shadow-orange-500/20',
        glow: 'group-hover:shadow-orange-500/30',
      },
      red: {
        bg: 'bg-gradient-to-br from-rose-600 to-rose-800',
        iconBg: 'bg-rose-500/20',
        text: 'text-rose-100',
        titleText: 'text-rose-300',
        border: 'border-rose-400/30',
        shadow: 'shadow-rose-500/20',
        glow: 'group-hover:shadow-rose-500/30',
      },
      cyan: {
        bg: 'bg-gradient-to-br from-cyan-600 to-cyan-800',
        iconBg: 'bg-cyan-500/20',
        text: 'text-cyan-100',
        titleText: 'text-cyan-300',
        border: 'border-cyan-400/30',
        shadow: 'shadow-cyan-500/20',
        glow: 'group-hover:shadow-cyan-500/30',
      },
    };
    return configs[color] || configs.blue;
  };

  const colors = getColorConfig(iconColor);

  const getTrendIcon = () => {
    if (trend === 'up') return <TrendingUp className="w-3 h-3 text-emerald-400" />;
    if (trend === 'down') return <TrendingDown className="w-3 h-3 text-rose-400" />;
    return <Minus className="w-3 h-3 text-gray-400" />;
  };

  return (
    <div
      className="animate-fade-in-up"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <Card 
        className={`group relative overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-1 border-0 ${colors.shadow} ${colors.glow}`}
        onClick={onClick}
      >
        {/* Background */}
        <div className={`absolute inset-0 ${colors.bg}`}></div>
        
        {/* Animated Glow */}
        <div className={`absolute -inset-1 bg-gradient-to-r from-white/20 to-transparent rounded-xl opacity-0 group-hover:opacity-100 blur-xl transition-all duration-700`}></div>
        
        {/* Floating Particles - CSS Animation */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute w-20 h-20 bg-white/10 rounded-full blur-2xl -top-5 -right-5 animate-pulse-slow`} />
        </div>
        
        <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-2 z-10">
          <CardTitle className={`text-sm font-semibold ${colors.titleText} uppercase tracking-wider`}>
            {title}
          </CardTitle>
          <div 
            className={`p-2.5 rounded-xl ${colors.iconBg} backdrop-blur-sm border ${colors.border} transition-all duration-300 group-hover:scale-110 group-hover:rotate-6`}
          >
            <Icon className={`h-5 w-5 ${colors.text}`} />
          </div>
        </CardHeader>
        
        <CardContent className="relative z-10">
          <div className={`text-3xl font-bold text-white mb-1 tracking-tight transition-transform duration-300 group-hover:scale-105`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </div>
          
          {/* Trend */}
          {trend && trendValue && (
            <div className="flex items-center gap-1.5 mb-2">
              {getTrendIcon()}
              <span className={`text-xs font-medium ${
                trend === 'up' ? 'text-emerald-300' : 
                trend === 'down' ? 'text-rose-300' : 
                'text-gray-300'
              }`}>
                {trendValue}
              </span>
            </div>
          )}
          
          <div className={`text-xs ${colors.text} opacity-70`}>
            {subtitle}
          </div>
        </CardContent>
        
        {/* Shine Effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 skew-x-12"></div>
        </div>
        
        {/* Bottom Line */}
        <div className={`absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-white/30 to-transparent`}></div>
      </Card>
    </div>
  );
}

export default StatisticsCard;