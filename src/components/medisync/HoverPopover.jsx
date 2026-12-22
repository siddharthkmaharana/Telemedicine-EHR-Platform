import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function HoverPopover({
    open,
    title,
    subtitle,
    detail,
    badge,
    badgeTone = 'neutral', // 'neutral' | 'amber' | 'green' | 'blue' | 'rose'
    align = 'center', // 'left' | 'center' | 'right'
    position = 'top', // 'top' | 'bottom'
    className = '',
}) {
    const alignClasses = {
        left: 'left-0',
        center: 'left-1/2 -translate-x-1/2',
        right: 'right-0',
    };

    const posClasses = position === 'bottom' ? 'top-full mt-2.5' : 'bottom-full mb-2.5';

    const badgeClasses = {
        neutral: 'bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300',
        amber: 'bg-orange-50 text-orange-700 dark:bg-[#3B2A1A] dark:text-[#F4A259]',
        green: 'bg-emerald-50 text-emerald-700 dark:bg-[#1F3526] dark:text-[#74D680]',
        blue: 'bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300',
        rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    initial={{ opacity: 0, y: position === 'bottom' ? -4 : 4, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: position === 'bottom' ? -4 : 4, scale: 0.97 }}
                    transition={{ duration: 0.14, ease: 'easeOut' }}
                    className={`pointer-events-none absolute z-40 min-w-[205px] max-w-[260px] rounded-2xl bg-white dark:bg-[#2A2C32] border border-slate-200/90 dark:border-white/10 px-4 py-3 text-left shadow-[0_14px_34px_-10px_rgba(15,23,42,0.18)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.65)] ${posClasses} ${alignClasses[align]} ${className}`}
                >
                    <div className="flex items-center justify-between gap-2">
                        <div className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">{title}</div>
                        {badge && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${badgeClasses[badgeTone]}`}>
                                {badge}
                            </span>
                        )}
                    </div>
                    {subtitle && (
                        <div className="text-xs text-slate-500 dark:text-slate-300 mt-1 leading-snug">{subtitle}</div>
                    )}
                    {detail && (
                        <div className="text-xs font-medium text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">{detail}</div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
