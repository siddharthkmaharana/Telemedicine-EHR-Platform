import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, delta, color = 'teal', index = 0 }) {
    const [displayValue, setDisplayValue] = useState(0);
    const numericValue = parseInt(value?.toString().replace(/\D/g, '')) || 0;
    const isString = isNaN(parseInt(value));

    useEffect(() => {
        if (isString) return;
        let start = 0;
        const end = numericValue;
        if (end === 0) { setDisplayValue(0); return; }
        const duration = 900;
        const increment = end / (duration / 16);
        const timer = setInterval(() => {
            start += increment;
            if (start >= end) { setDisplayValue(end); clearInterval(timer); }
            else setDisplayValue(Math.floor(start));
        }, 16);
        return () => clearInterval(timer);
    }, [numericValue, isString]);

    const colorMap = {
        teal: { bg: '#EFF6FF', text: '#2563EB', border: '#DBEAFE' },
        blue: { bg: '#EFF6FF', text: '#2563EB', border: '#DBEAFE' },
        violet: { bg: '#F5F3FF', text: '#6D28D9', border: '#EDE9FE' },
        amber: { bg: '#FFF7ED', text: '#D97706', border: '#FFEDD5' },
        red: { bg: '#FEF2F2', text: '#DC2626', border: '#FEE2E2' },
    };
    const c = colorMap[color] || colorMap.teal;

    return (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: index * 0.05 }}
            className="card-surface p-5 relative overflow-hidden"
        >
            <div className="relative">
                <div className="flex items-start justify-between mb-3">
                    <div className="p-2.5 rounded-xl" style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                        <Icon size={17} style={{ color: c.text }} />
                    </div>
                    {delta && (
                        <div className={`flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full ${
                            String(delta).startsWith('+') ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'
                        }`}>
                            {String(delta).startsWith('+') ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                            {delta}
                        </div>
                    )}
                </div>
                <div className="text-2xl font-bold text-slate-900 dark:text-white mb-0.5">
                    {isString ? value : displayValue}
                </div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {label}
                </div>
            </div>
        </motion.div>
    );
}
