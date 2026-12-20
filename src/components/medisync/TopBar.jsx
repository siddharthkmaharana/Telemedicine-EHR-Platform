import React, { useState } from 'react';
import { Bell, Sparkles, Plus } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useMediSync } from '@/lib/MediSyncContext';

export default function TopBar({ title, subtitle, role = 'patient', navItems = [], onOpenAssistant }) {
    const { currentUser } = useMediSync();
    const [notifOpen, setNotifOpen] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const initials = currentUser?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

    return (
        <header className="sticky top-0 z-30 bg-[#F3F6FA]/90 backdrop-blur-md border-b border-slate-200/70 px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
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
                                        ? 'bg-white text-slate-900 font-semibold shadow-sm border border-slate-200/80'
                                        : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                                }`}
                            >
                                <item.icon size={13} className={isActive ? 'text-[#2F7CF6]' : 'text-slate-400'} />
                                <span>{item.shortLabel || item.label}</span>
                            </Link>
                        );
                    })}
                    <button
                        onClick={() => navigate('/patient/book')}
                        title="Book new appointment"
                        className="w-7 h-7 rounded-xl flex items-center justify-center text-slate-500 hover:text-slate-900 hover:bg-white transition-all flex-shrink-0"
                    >
                        <Plus size={14} />
                    </button>
                </div>
            ) : (
                <div>
                    <h1 className="text-lg font-bold text-slate-900">{title}</h1>
                    {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
                </div>
            )}

            <div className="flex items-center gap-2.5 flex-shrink-0">
                {role === 'patient' && (
                    <button
                        onClick={() => onOpenAssistant?.()}
                        className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200/90 text-xs text-slate-500 hover:border-blue-300 hover:text-slate-800 shadow-sm transition-all min-w-[230px]"
                    >
                        <Sparkles size={13} className="text-[#2F7CF6]" />
                        <span>Ask about your health or a result</span>
                    </button>
                )}

                <div className="relative">
                    <button
                        onClick={() => setNotifOpen((o) => !o)}
                        className="relative w-9 h-9 rounded-full bg-white border border-slate-200/80 flex items-center justify-center text-slate-500 hover:text-slate-900 shadow-sm transition-all"
                    >
                        <Bell size={15} />
                        <span className="absolute top-2 right-2.5 w-1.5 h-1.5 rounded-full bg-[#2F7CF6]" />
                    </button>

                    {notifOpen && (
                        <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 z-50">
                            <div className="text-xs font-bold text-slate-900 mb-2">Notifications</div>
                            <div className="space-y-2 text-xs">
                                <div className="p-2.5 rounded-xl bg-blue-50/70 text-slate-700">
                                    <span className="font-semibold text-blue-700">Dr. Maharana</span> reviewed your latest clinical summary.
                                </div>
                                <div className="p-2.5 rounded-xl bg-slate-50 text-slate-600">
                                    Remember to add any questions before your next visit.
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div
                    onClick={() => role === 'patient' && navigate('/patient/profile')}
                    title={currentUser?.name || 'Profile'}
                    className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs cursor-pointer shadow-sm"
                    style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)', color: '#fff' }}
                >
                    {initials}
                </div>
            </div>
        </header>
    );
}
