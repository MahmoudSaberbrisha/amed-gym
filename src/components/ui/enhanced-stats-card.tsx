import React, { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface EnhancedStatsCardProps {
  title: string;
  value: string | number;
  subtitle?: ReactNode;
  icon: LucideIcon;
  color: 'blue' | 'green' | 'purple' | 'orange' | 'emerald' | 'yellow' | 'pink' | 'indigo' | 'red' | 'cyan' | 'violet';
  index?: number;
  onClick?: () => void;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  sparkle?: boolean;
}

export function EnhancedStatsCard({ 
  title, 
  value, 
  subtitle, 
  icon: Icon, 
  color, 
  index = 0,
  onClick,
  trend,
  trendValue,
  sparkle = true
}: EnhancedStatsCardProps) {
  const getColorClasses = (color: string) => {
    const colorMap = {
      'blue': {
        bg: 'bg-gradient-to-br from-blue-600 to-blue-800',
        lightBg: 'bg-blue-50 dark:bg-blue-950/30',
        gradient: 'from-blue-400 to-blue-600',
        iconBg: 'bg-blue-500/20',
        text: 'text-blue-100',
        titleText: 'text-blue-300',
        numberText: 'text-white',
        hover: 'hover:shadow-blue-500/25',
        border: 'border-blue-400/30',
        particle: 'bg-blue-400',
        glow: 'shadow-blue-500/20',
        ring: 'ring-blue-400/50'
      },
      'green': {
        bg: 'bg-gradient-to-br from-emerald-600 to-emerald-800',
        lightBg: 'bg-emerald-50 dark:bg-emerald-950/30',
        gradient: 'from-emerald-400 to-emerald-600',
        iconBg: 'bg-emerald-500/20',
        text: 'text-emerald-100',
        titleText: 'text-emerald-300',
        numberText: 'text-white',
        hover: 'hover:shadow-emerald-500/25',
        border: 'border-emerald-400/30',
        particle: 'bg-emerald-400',
        glow: 'shadow-emerald-500/20',
        ring: 'ring-emerald-400/50'
      },
      'purple': {
        bg: 'bg-gradient-to-br from-purple-600 to-purple-800',
        lightBg: 'bg-purple-50 dark:bg-purple-950/30',
        gradient: 'from-purple-400 to-purple-600',
        iconBg: 'bg-purple-500/20',
        text: 'text-purple-100',
        titleText: 'text-purple-300',
        numberText: 'text-white',
        hover: 'hover:shadow-purple-500/25',
        border: 'border-purple-400/30',
        particle: 'bg-purple-400',
        glow: 'shadow-purple-500/20',
        ring: 'ring-purple-400/50'
      },
      'orange': {
        bg: 'bg-gradient-to-br from-orange-600 to-orange-800',
        lightBg: 'bg-orange-50 dark:bg-orange-950/30',
        gradient: 'from-orange-400 to-orange-600',
        iconBg: 'bg-orange-500/20',
        text: 'text-orange-100',
        titleText: 'text-orange-300',
        numberText: 'text-white',
        hover: 'hover:shadow-orange-500/25',
        border: 'border-orange-400/30',
        particle: 'bg-orange-400',
        glow: 'shadow-orange-500/20',
        ring: 'ring-orange-400/50'
      },
      'emerald': {
        bg: 'bg-gradient-to-br from-teal-600 to-teal-800',
        lightBg: 'bg-teal-50 dark:bg-teal-950/30',
        gradient: 'from-teal-400 to-teal-600',
        iconBg: 'bg-teal-500/20',
        text: 'text-teal-100',
        titleText: 'text-teal-300',
        numberText: 'text-white',
        hover: 'hover:shadow-teal-500/25',
        border: 'border-teal-400/30',
        particle: 'bg-teal-400',
        glow: 'shadow-teal-500/20',
        ring: 'ring-teal-400/50'
      },
      'yellow': {
        bg: 'bg-gradient-to-br from-amber-600 to-amber-800',
        lightBg: 'bg-amber-50 dark:bg-amber-950/30',
        gradient: 'from-amber-400 to-amber-600',
        iconBg: 'bg-amber-500/20',
        text: 'text-amber-100',
        titleText: 'text-amber-300',
        numberText: 'text-white',
        hover: 'hover:shadow-amber-500/25',
        border: 'border-amber-400/30',
        particle: 'bg-amber-400',
        glow: 'shadow-amber-500/20',
        ring: 'ring-amber-400/50'
      },
      'pink': {
        bg: 'bg-gradient-to-br from-pink-600 to-pink-800',
        lightBg: 'bg-pink-50 dark:bg-pink-950/30',
        gradient: 'from-pink-400 to-pink-600',
        iconBg: 'bg-pink-500/20',
        text: 'text-pink-100',
        titleText: 'text-pink-300',
        numberText: 'text-white',
        hover: 'hover:shadow-pink-500/25',
        border: 'border-pink-400/30',
        particle: 'bg-pink-400',
        glow: 'shadow-pink-500/20',
        ring: 'ring-pink-400/50'
      },
      'indigo': {
        bg: 'bg-gradient-to-br from-indigo-600 to-indigo-800',
        lightBg: 'bg-indigo-50 dark:bg-indigo-950/30',
        gradient: 'from-indigo-400 to-indigo-600',
        iconBg: 'bg-indigo-500/20',
        text: 'text-indigo-100',
        titleText: 'text-indigo-300',
        numberText: 'text-white',
        hover: 'hover:shadow-indigo-500/25',
        border: 'border-indigo-400/30',
        particle: 'bg-indigo-400',
        glow: 'shadow-indigo-500/20',
        ring: 'ring-indigo-400/50'
      },
      'red': {
        bg: 'bg-gradient-to-br from-rose-600 to-rose-800',
        lightBg: 'bg-rose-50 dark:bg-rose-950/30',
        gradient: 'from-rose-400 to-rose-600',
        iconBg: 'bg-rose-500/20',
        text: 'text-rose-100',
        titleText: 'text-rose-300',
        numberText: 'text-white',
        hover: 'hover:shadow-rose-500/25',
        border: 'border-rose-400/30',
        particle: 'bg-rose-400',
        glow: 'shadow-rose-500/20',
        ring: 'ring-rose-400/50'
      },
      'cyan': {
        bg: 'bg-gradient-to-br from-cyan-600 to-cyan-800',
        lightBg: 'bg-cyan-50 dark:bg-cyan-950/30',
        gradient: 'from-cyan-400 to-cyan-600',
        iconBg: 'bg-cyan-500/20',
        text: 'text-cyan-100',
        titleText: 'text-cyan-300',
        numberText: 'text-white',
        hover: 'hover:shadow-cyan-500/25',
        border: 'border-cyan-400/30',
        particle: 'bg-cyan-400',
        glow: 'shadow-cyan-500/20',
        ring: 'ring-cyan-400/50'
      },
      'violet': {
        bg: 'bg-gradient-to-br from-violet-600 to-violet-800',
        lightBg: 'bg-violet-50 dark:bg-violet-950/30',
        gradient: 'from-violet-400 to-violet-600',
        iconBg: 'bg-violet-500/20',
        text: 'text-violet-100',
        titleText: 'text-violet-300',
        numberText: 'text-white',
        hover: 'hover:shadow-violet-500/25',
        border: 'border-violet-400/30',
        particle: 'bg-violet-400',
        glow: 'shadow-violet-500/20',
        ring: 'ring-violet-400/50'
      }
    };
    
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  const colors = getColorClasses(color);

  return (
    <div
      className="animate-fade-in-up"
      style={{ animationDelay: `${index * 100}ms` }}
    >
      <Card 
        className={`group relative overflow-hidden cursor-pointer transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] active:scale-[0.98] ${colors.hover} ${colors.glow} border-0`}
        onClick={onClick}
      >
        {/* Background Gradient */}
        <div className={`absolute inset-0 ${colors.bg}`}></div>
        
        {/* Animated Glow Effect */}
        <div className={`absolute -inset-1 bg-gradient-to-r ${colors.gradient} rounded-xl opacity-0 group-hover:opacity-30 blur-xl transition-all duration-700`}></div>
        
        {/* Floating Orbs - CSS Animation */}
        <div className="absolute inset-0 overflow-hidden">
          <div 
            className={`absolute w-32 h-32 ${colors.particle} rounded-full blur-3xl opacity-20 -top-10 -right-10 animate-pulse-slow`}
          />
          <div 
            className={`absolute w-24 h-24 ${colors.particle} rounded-full blur-2xl opacity-10 -bottom-8 -left-8 animate-pulse-slower`}
          />
        </div>
        
        {/* Sparkle Effects - CSS Animation */}
        {sparkle && (
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none sparkle-container">
            <div className={`sparkle sparkle-1 ${colors.particle}`} />
            <div className={`sparkle sparkle-2 ${colors.particle}`} />
            <div className={`sparkle sparkle-3 ${colors.particle}`} />
          </div>
        )}
        
        <CardHeader className="relative flex flex-row items-center justify-between space-y-0 pb-3 z-10">
          <CardTitle className={`text-sm font-semibold ${colors.titleText} uppercase tracking-wider`}>
            {title}
          </CardTitle>
          <div 
            className="relative transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
          >
            <div className={`p-3 rounded-2xl ${colors.iconBg} backdrop-blur-sm border ${colors.border} shadow-lg transition-all duration-300`}>
              <Icon className={`h-6 w-6 ${colors.text}`} />
            </div>
            {/* Animated Ring */}
            <div 
              className={`absolute inset-0 rounded-2xl border-2 ${colors.ring} opacity-0 group-hover:opacity-100 transition-all duration-500 group-hover:animate-ping-ring`}
            />
          </div>
        </CardHeader>
        
        <CardContent className="relative z-10 pt-0">
          <div className={`text-4xl font-bold ${colors.numberText} mb-2 tracking-tight transition-transform duration-300 group-hover:scale-105`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </div>
          
          {/* Trend Indicator */}
          {trend && trendValue && (
            <div className={`flex items-center gap-1 text-xs mb-2 ${
              trend === 'up' ? 'text-emerald-300' : 
              trend === 'down' ? 'text-rose-300' : 
              'text-gray-300'
            }`}>
              <span className="font-medium">
                {trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→'} {trendValue}
              </span>
            </div>
          )}
          
          {subtitle && (
            <div className={`text-xs ${colors.text} opacity-80`}>
              {subtitle}
            </div>
          )}
        </CardContent>
        
        {/* Bottom Gradient Line */}
        <div className={`absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r ${colors.gradient}`}></div>
        
        {/* Hover Shine Effect */}
        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        </div>
      </Card>
    </div>
  );
}

export default EnhancedStatsCard;