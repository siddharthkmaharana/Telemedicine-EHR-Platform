import React from 'react';
import { motion } from 'framer-motion';

export default function EmptyState({ icon: Icon, title, message, action, actionLabel, color = 'blue' }) {
    const colorMap = {
        teal: { text: '#0EA5A0', bg: '#CCFBF1' },
        blue: { text: '#2F7CF6', bg: '#EFF6FF' },
        violet: { text: '#6D28D9', bg: '#F5F3FF' },
        amber: { text: '#2F7CF6', bg: '#EFF6FF' },
    };
    const c = colorMap[color] || colorMap.blue;

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center py-12 px-6 text-center"
        >
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: c.bg }}>
                {Icon && <Icon size={24} style={{ color: c.text }} />}
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-1.5">{title}</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed mb-5">{message}</p>
            {action && actionLabel && (
                <button
                    onClick={action}
                    className="px-5 py-2.5 rounded-full text-sm font-semibold text-white bg-[#2F7CF6] hover:bg-blue-600 shadow-sm transition-all"
                >
                    {actionLabel}
                </button>
            )}
        </motion.div>
    );
}
