import React, { useState } from 'react';
import { Bell, Sparkles, Plus, Sun, Moon } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMediSync } from '@/lib/MediSyncContext';
import { getPatientDisplayName } from '@/lib/userDisplay';
import { useTheme } from '@/lib/ThemeContext';

export default function TopBar({ title, subtitle, role = 'patient', navItems = [], onOpenAssistant }) {
    const { currentUser } = useMediSync();
    const { theme, toggleTheme } = useTheme();
    const storedUser = currentUser || JSON.parse(localStorage.getItem('medisync_user') || '{}');
    const resolvedName = role === 'patient' ? getPatientDisplayName(storedUser) : (storedUser?.name || 'User');
    const [notifOpen, setNotifOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const initials = resolvedName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

    return (
        <header className="sticky top-0 z-30 bg-[#F3F6FA]/90 dark:bg-[#18191D]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-white/[0.07] px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4 transition-colors duration-200">
            {role === 'patient' && navItems.length > 0 ? (
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                    {navItems.slice(0, 5).map((item) => {
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                                    isActive
                                        ? 'bg-white dark:bg-[#2A2C32] text-slate-900 dark:text-white font-semibold shadow-sm border border-slate-200/80 dark:border-white/[0.08]'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/[0.06]'
                                }`}
                            >
                                <item.icon size={13} className={isActive ? 'text-[#2F7CF6] dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'} />
                                <span>{item.shortLabel || item.label}</span>
                            </Link>
                        );
                    })}
                    <button
                        onClick={() => navigate('/patient/book')}
                        title="Book new appointment"
                        className="w-7 h-7 rounded-xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white dark:hover:bg-white/[0.06] transition-all flex-shrink-0"
                    >
                        <Plus size={14} />
                    </button>
                </div>
            ) : (
                <div>
                    <h1 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h1>
                    {subtitle && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
                </div>
            )}

            <div className="flex items-center gap-2.5 flex-shrink-0">
                {role === 'patient' && (
                    <button
                        onClick={() => onOpenAssistant?.()}
                        className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-white dark:bg-[#24262C] border border-slate-200/90 dark:border-white/[0.08] text-xs text-slate-500 dark:text-slate-400 hover:border-blue-300 dark:hover:border-blue-500/40 hover:text-slate-800 dark:hover:text-slate-200 shadow-sm transition-all min-w-[230px]"
                    >
                        <Sparkles size={13} className="text-[#2F7CF6] dark:text-blue-400" />
                        <span>Ask about your health or a result</span>
                    </button>
                )}

                {/* Light / Dark Mode Toggle */}
                <button
                    onClick={toggleTheme}
                    title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                    className="w-9 h-9 rounded-full bg-white dark:bg-[#24262C] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white shadow-sm transition-all"
                >
                    {theme === 'dark' ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} />}
                </button>

                <div className="relative">
                    <button
                        onClick={() => setNotifOpen((o) => !o)}
                        className="relative w-9 h-9 rounded-full bg-white dark:bg-[#24262C] border border-slate-200/80 dark:border-white/[0.08] flex items-center justify-center text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white shadow-sm transition-all"
                    >
                        <Bell size={15} />
                        <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[#2F7CF6]" />
                    </button>

                    {notifOpen && (
                        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-[#24262C] rounded-2xl border border-slate-200 dark:border-white/10 shadow-xl p-4 z-50">
                            <div className="text-xs font-bold text-slate-900 dark:text-white mb-2">Notifications</div>
                            <div className="space-y-2 text-xs">
                                <div className="p-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-500/15 text-slate-700 dark:text-slate-200">
                                    <span className="font-semibold text-blue-700 dark:text-blue-300">Dr. Maharana</span> reviewed your latest clinical summary.
                                </div>
                                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.05] text-slate-600 dark:text-slate-300">
                                    Remember to add any questions before your next visit.
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div
                    onClick={() => role === 'patient' && navigate('/patient/profile')}
                    title={resolvedName}
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs cursor-pointer shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)', color: '#fff' }}
                >
                    {initials}
                </div>
            </div>
        </header>
    );
}
