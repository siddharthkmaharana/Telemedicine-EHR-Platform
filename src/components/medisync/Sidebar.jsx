import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
    ChevronLeft,
    ChevronRight,
    LogOut,
    Stethoscope,
    Home,
    Activity,
    Sparkles,
    MessageSquare,
    Users,
    HelpCircle,
    Phone,
} from 'lucide-react';
import { useMediSync } from '@/lib/MediSyncContext';

export default function Sidebar({
    navItems,
    accentColor = '#2F7CF6',
    role = 'patient',
    counts = {},
    onOpenAssistant,
    onOpenMessages,
}) {
    const [collapsed, setCollapsed] = useState(false);
    const location = useLocation();
    const navigate = useNavigate();
    const { currentUser, logout } = useMediSync();

    const roleBadgeColors = {
        patient: { bg: '#EFF6FF', text: '#2563EB' },
        doctor: { bg: '#F5F3FF', text: '#6D28D9' },
        admin: { bg: '#ECFDF5', text: '#059669' },
    };
    const rb = roleBadgeColors[role] || roleBadgeColors.patient;

    if (role === 'patient') {
        const railItems = [
            { icon: Home, label: 'Home', active: location.pathname === '/patient', onClick: () => navigate('/patient') },
            { icon: Activity, label: 'Health', active: location.pathname.startsWith('/patient'), onClick: () => navigate('/patient') },
            { icon: Sparkles, label: 'Ask AI', onClick: () => onOpenAssistant?.() },
            { icon: MessageSquare, label: 'Messages', badge: 1, onClick: () => onOpenMessages?.() },
            { icon: Users, label: 'Care Team', active: location.pathname === '/patient/book', onClick: () => navigate('/patient/book') },
        ];

        return (
            <aside className="fixed left-0 top-0 h-full z-40 flex bg-[#F3F6FA] border-r border-slate-200/80 select-none">
                {/* Far-left Icon Rail */}
                <div className="w-[62px] bg-[#ECEFF5] border-r border-slate-200/70 flex flex-col items-center py-5 justify-between">
                    <div className="flex flex-col items-center gap-5">
                        <button
                            onClick={() => navigate('/patient')}
                            title="MediSync Health"
                            className="w-10 h-10 rounded-2xl bg-[#3B82F6] text-white flex items-center justify-center shadow-md shadow-blue-500/25 hover:scale-105 transition-transform"
                        >
                            <Stethoscope size={19} />
                        </button>

                        <div className="flex flex-col items-center gap-2 mt-2">
                            {railItems.map((item) => (
                                <button
                                    key={item.label}
                                    onClick={item.onClick}
                                    title={item.label}
                                    className={`relative w-10 h-10 rounded-2xl flex items-center justify-center transition-all ${
                                        item.active
                                            ? 'bg-white text-[#2F7CF6] shadow-sm'
                                            : 'text-slate-500 hover:bg-white/70 hover:text-slate-900'
                                    }`}
                                >
                                    <item.icon size={18} />
                                    {item.badge && (
                                        <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                                            {item.badge}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        <button
                            onClick={() => onOpenAssistant?.('When should I call the 24-hour nurse line?')}
                            title="24-Hour Nurse Help"
                            className="w-10 h-10 rounded-2xl flex items-center justify-center text-slate-500 hover:bg-white/70 hover:text-slate-900 transition-all"
                        >
                            <HelpCircle size={18} />
                        </button>
                        <button
                            onClick={logout}
                            title="Logout"
                            className="w-10 h-10 rounded-2xl flex items-center justify-center text-slate-500 hover:bg-rose-50 hover:text-rose-600 transition-all"
                        >
                            <LogOut size={17} />
                        </button>
                    </div>
                </div>

                {/* Contextual Clinical Sub-Sidebar */}
                <div className="w-[206px] bg-[#F7F9FC] flex flex-col justify-between py-6 px-3.5">
                    <div>
                        <div className="px-2 mb-6">
                            <div className="text-lg font-bold text-slate-900 tracking-tight">Health</div>
                            <div className="text-xs text-slate-500 mt-0.5 truncate">
                                {currentUser?.name || 'Patient'} · MediSync Care
                            </div>
                        </div>

                        <nav className="space-y-1">
                            {navItems.map((item) => {
                                const isActive = location.pathname === item.path;
                                const count = counts[item.path];
                                return (
                                    <Link
                                        key={item.path}
                                        to={item.path}
                                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-[13.5px] transition-all ${
                                            isActive
                                                ? 'bg-white text-slate-900 font-semibold shadow-sm border border-slate-200/70'
                                                : 'text-slate-600 font-medium hover:bg-white/70 hover:text-slate-900'
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5 min-w-0">
                                            <item.icon
                                                size={16}
                                                className={isActive ? 'text-[#2F7CF6]' : 'text-slate-400'}
                                            />
                                            <span className="truncate">{item.label}</span>
                                        </span>
                                        {typeof count === 'number' && count > 0 && (
                                            <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                                {count}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>

                    {/* Pinned "Need help now?" card from Photo 2 */}
                    <div className="space-y-2.5">
                        <div className="bg-white rounded-2xl p-3.5 border border-slate-200/80 shadow-sm">
                            <div className="text-xs font-bold text-slate-900">Need help now?</div>
                            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                                <Phone size={11} className="text-[#2F7CF6]" />
                                <span>24-hour nurse line (614) 555-0142</span>
                            </div>
                            <button
                                onClick={() => navigate('/patient/video')}
                                className="mt-2.5 w-full py-1.5 rounded-xl bg-[#EFF6FF] text-[#2563EB] text-[11px] font-semibold hover:bg-blue-100 transition-colors"
                            >
                                Open Video Care
                            </button>
                        </div>
                    </div>
                </div>
            </aside>
        );
    }

    // Doctor & Admin modern light sidebar
    return (
        <motion.div
            animate={{ width: collapsed ? 76 : 244 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="bg-[#F7F9FC] border-r border-slate-200/80 fixed left-0 top-0 h-full z-40 flex flex-col py-6 overflow-hidden"
            style={{ minWidth: collapsed ? 76 : 244 }}
        >
            <div className={`flex items-center gap-3 px-4 mb-8 ${collapsed ? 'justify-center' : ''}`}>
                <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm"
                    style={{ background: '#2F7CF6' }}
                >
                    <Stethoscope size={18} color="#FFFFFF" />
                </div>
                <AnimatePresence>
                    {!collapsed && (
                        <motion.span
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            className="font-bold text-lg text-slate-900"
                        >
                            MediSync
                        </motion.span>
                    )}
                </AnimatePresence>
            </div>

            <nav className="flex-1 px-3 space-y-1">
                {navItems.map((item, i) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <motion.div
                            key={item.path}
                            initial={{ opacity: 0, x: -16 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.04 }}
                        >
                            <Link
                                to={item.path}
                                className={`sidebar-item ${isActive ? 'active font-semibold' : ''} ${collapsed ? 'justify-center' : ''}`}
                                style={isActive ? { color: '#0F172A' } : {}}
                                title={collapsed ? item.label : ''}
                            >
                                <item.icon size={18} style={{ flexShrink: 0, color: isActive ? '#2F7CF6' : '#64748B' }} />
                                <AnimatePresence>
                                    {!collapsed && (
                                        <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </Link>
                        </motion.div>
                    );
                })}
            </nav>

            <div className="px-3 space-y-2 mt-4">
                <AnimatePresence>
                    {!collapsed && (
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="px-3 py-2.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm"
                        >
                            <div className="text-xs font-semibold text-slate-900 truncate">{currentUser?.name}</div>
                            <div className="flex items-center gap-1.5 mt-1">
                                <span
                                    className="text-xs px-2 py-0.5 rounded-full capitalize font-medium"
                                    style={{ background: rb.bg, color: rb.text }}
                                >
                                    {role}
                                </span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
                <button
                    onClick={logout}
                    className={`sidebar-item w-full hover:text-rose-600 ${collapsed ? 'justify-center' : ''}`}
                    title={collapsed ? 'Logout' : ''}
                >
                    <LogOut size={18} style={{ flexShrink: 0 }} />
                    <AnimatePresence>
                        {!collapsed && (
                            <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                Logout
                            </motion.span>
                        )}
                    </AnimatePresence>
                </button>
            </div>

            <button
                onClick={() => setCollapsed(!collapsed)}
                className="absolute -right-3 top-8 w-6 h-6 rounded-full flex items-center justify-center z-50 transition-all hover:scale-110 bg-white border border-slate-200 shadow-sm"
            >
                {collapsed ? <ChevronRight size={12} color="#64748B" /> : <ChevronLeft size={12} color="#64748B" />}
            </button>
        </motion.div>
    );
}
