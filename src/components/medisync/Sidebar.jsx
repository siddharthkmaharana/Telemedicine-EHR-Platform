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
    Pill,
    Sparkles,
    MessageSquare,
    FileText,
    Users,
    HelpCircle,
    Phone,
    Plus,
    X,
    SlidersHorizontal,
} from 'lucide-react';
import { useMediSync } from '@/lib/MediSyncContext';
import { getPatientDisplayName } from '@/lib/userDisplay';

export default function Sidebar({
    navItems,
    accentColor = '#2F7CF6',
    role = 'patient',
    counts = {},
    onOpenAssistant,
    onOpenMessages,
}) {
    const [collapsed, setCollapsed] = useState(false);
    const [railMenuOpen, setRailMenuOpen] = useState(false);
    const [manageHelpers, setManageHelpers] = useState(false);
    const [inviteOpen, setInviteOpen] = useState(false);
    const [helperName, setHelperName] = useState('');
    const [helperRelation, setHelperRelation] = useState('');
    const [helpers, setHelpers] = useState(() => {
        try {
            const saved = localStorage.getItem('medisync_shared_helpers');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    const location = useLocation();
    const navigate = useNavigate();
    const { currentUser, logout } = useMediSync();
    const storedUser = currentUser || JSON.parse(localStorage.getItem('medisync_user') || '{}');
    const patientDisplayName = getPatientDisplayName(storedUser);

    const addHelper = (e) => {
        e.preventDefault();
        if (!helperName.trim()) return;
        const next = [
            ...helpers,
            { id: Date.now().toString(), name: helperName.trim(), relation: helperRelation.trim() || 'Family helper' },
        ];
        setHelpers(next);
        localStorage.setItem('medisync_shared_helpers', JSON.stringify(next));
        setHelperName('');
        setHelperRelation('');
        setInviteOpen(false);
    };

    const removeHelper = (id) => {
        const next = helpers.filter((h) => h.id !== id);
        setHelpers(next);
        localStorage.setItem('medisync_shared_helpers', JSON.stringify(next));
    };

    const roleBadgeColors = {
        patient: { bg: '#EFF6FF', text: '#2563EB' },
        doctor: { bg: '#F5F3FF', text: '#6D28D9' },
        admin: { bg: '#ECFDF5', text: '#059669' },
    };
    const rb = roleBadgeColors[role] || roleBadgeColors.patient;

    if (role === 'patient') {
        const railItems = [
            { icon: Home, label: 'Home', active: location.pathname === '/patient', onClick: () => navigate('/patient') },
            { icon: Activity, label: 'Readings', active: location.pathname === '/patient/readings', onClick: () => navigate('/patient/readings') },
            { icon: Pill, label: 'Medicines', active: location.pathname === '/patient/prescriptions', onClick: () => navigate('/patient/prescriptions') },
            { icon: Sparkles, label: 'Ask AI', onClick: () => onOpenAssistant?.() },
            { icon: MessageSquare, label: 'Messages', badge: 1, onClick: () => onOpenMessages?.() },
            { icon: FileText, label: 'Records', active: location.pathname === '/patient/records', onClick: () => navigate('/patient/records') },
            { icon: Users, label: 'Care Team', active: location.pathname === '/patient/book', onClick: () => navigate('/patient/book') },
        ];
        const initials = patientDisplayName.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) || 'P';

        return (
            <aside className="fixed left-0 top-0 h-full z-40 flex bg-[#F3F6FA] dark:bg-[#18191D] select-none transition-colors duration-200">
                {/* Far-left Icon Rail matching uploaded layout */}
                <div className="w-[62px] bg-[#F3F6FA] dark:bg-[#18191D] flex flex-col items-center pt-4 pb-4 justify-between">
                    <div className="h-[50px] flex items-center justify-center">
                        <button
                            onClick={() => navigate('/patient')}
                            title="MediSync Health"
                            className="w-11 h-11 rounded-full bg-[#3B82F6] text-white flex items-center justify-center shadow-md shadow-blue-500/25 hover:scale-105 transition-transform"
                        >
                            <Stethoscope size={20} />
                        </button>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                        {railItems.map((item) => (
                            <button
                                key={item.label}
                                onClick={item.onClick}
                                title={item.label}
                                className={`relative w-11 h-11 rounded-full flex items-center justify-center transition-all ${
                                    item.active
                                        ? 'bg-white dark:bg-[#262830] text-[#2F7CF6] dark:text-blue-400 shadow-sm'
                                        : 'text-slate-500 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                <item.icon size={18} />
                                {item.badge && (
                                    <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-pink-500 text-white text-[10px] font-bold flex items-center justify-center">
                                        {item.badge}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    <div className="relative flex flex-col items-center gap-3">
                        <button
                            onClick={() => onOpenAssistant?.('When should I call the 24-hour nurse line?')}
                            title="24-Hour Nurse Help"
                            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-all"
                        >
                            <HelpCircle size={18} />
                        </button>

                        <button
                            onClick={() => setRailMenuOpen((o) => !o)}
                            title="Settings & Account"
                            className="w-10 h-10 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-white/70 dark:hover:bg-white/[0.06] hover:text-slate-900 dark:hover:text-white transition-all"
                        >
                            <SlidersHorizontal size={17} />
                        </button>

                        {railMenuOpen && (
                            <div className="absolute left-14 bottom-2 w-44 rounded-2xl bg-white dark:bg-[#24262C] shadow-xl p-2 z-50 border border-slate-200/70 dark:border-white/10 space-y-1">
                                <button
                                    onClick={() => { setRailMenuOpen(false); navigate('/patient/prescriptions'); }}
                                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.06]"
                                >
                                    Medicines &amp; Rx
                                </button>
                                <button
                                    onClick={() => { setRailMenuOpen(false); navigate('/patient/records'); }}
                                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.06]"
                                >
                                    Clinical Record
                                </button>
                                <button
                                    onClick={() => { setRailMenuOpen(false); navigate('/patient/video'); }}
                                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.06]"
                                >
                                    Video Care
                                </button>
                                <button
                                    onClick={() => { setRailMenuOpen(false); navigate('/patient/profile'); }}
                                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/[0.06]"
                                >
                                    My Profile
                                </button>
                                <button
                                    onClick={logout}
                                    className="w-full text-left px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/15 flex items-center gap-2"
                                >
                                    <LogOut size={13} /> Logout
                                </button>
                            </div>
                        )}

                        <button
                            onClick={() => navigate('/patient/profile')}
                            title={patientDisplayName}
                            className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs text-white shadow-sm hover:scale-105 transition-transform"
                            style={{ background: 'linear-gradient(135deg, #3B82F6, #2563EB)' }}
                        >
                            {initials}
                        </button>
                    </div>
                </div>

                {/* Contextual Care Team Sub-Sidebar */}
                <div className="w-[214px] bg-[#F3F6FA] dark:bg-[#18191D] flex flex-col justify-between pt-4 pb-5 px-4 transition-colors duration-200 overflow-y-auto">
                    <div className="space-y-5">
                        {/* Care team header & clinicians */}
                        <div>
                            <div className="h-[50px] flex flex-col justify-center">
                                <div className="text-[20px] font-bold text-slate-900 dark:text-white tracking-tight leading-tight">Care team</div>
                                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-tight truncate">
                                    MediSync Primary Care
                                </div>
                            </div>

                            <div className="mt-3.5 space-y-3">
                                <button
                                    onClick={() => navigate('/patient/book')}
                                    className="w-full text-left flex items-center gap-3 group"
                                >
                                    <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-500/20 text-[#2563EB] dark:text-blue-300 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                        MT
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-[13px] font-semibold text-slate-900 dark:text-white truncate group-hover:text-[#2F7CF6] transition-colors">
                                            Dr. Mahendra Prasad Tripathy
                                        </div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                            Family physician
                                        </div>
                                    </div>
                                </button>

                                <button
                                    onClick={() => onOpenMessages?.()}
                                    className="w-full text-left flex items-center gap-3 group"
                                >
                                    <div className="relative w-9 h-9 rounded-full bg-teal-100 dark:bg-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                        PN
                                        <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#0EA5A0] ring-2 ring-[#F3F6FA] dark:ring-[#18191D]" />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="text-[13px] font-semibold text-slate-900 dark:text-white truncate group-hover:text-[#2F7CF6] transition-colors">
                                            Priya Nair, RN
                                        </div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                                            Nurse care manager
                                        </div>
                                    </div>
                                </button>
                            </div>

                            <button
                                onClick={() => onOpenMessages?.()}
                                className="mt-4 w-full flex items-center gap-2.5 px-1 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                            >
                                <Plus size={14} className="text-slate-400" />
                                <span>Message the team</span>
                            </button>
                        </div>

                        {/* Shared with section */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-[13px] font-bold text-slate-900 dark:text-white">Shared with</span>
                                <button
                                    onClick={() => setManageHelpers((m) => !m)}
                                    className="text-xs font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                                >
                                    {manageHelpers ? 'Done' : 'Manage'}
                                </button>
                            </div>

                            {helpers.length === 0 ? (
                                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                    No one yet. Family can help with their own login.
                                </p>
                            ) : (
                                <div className="space-y-2 mb-2">
                                    {helpers.map((h) => (
                                        <div key={h.id} className="flex items-center justify-between gap-2 text-xs py-1">
                                            <div className="min-w-0">
                                                <div className="font-semibold text-slate-800 dark:text-slate-200 truncate">{h.name}</div>
                                                <div className="text-[11px] text-slate-400 truncate">{h.relation}</div>
                                            </div>
                                            {manageHelpers && (
                                                <button onClick={() => removeHelper(h.id)} className="text-slate-400 hover:text-rose-500">
                                                    <X size={12} />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}

                            {inviteOpen ? (
                                <form onSubmit={addHelper} className="mt-2.5 p-2.5 rounded-2xl bg-white dark:bg-[#222429] shadow-sm space-y-2">
                                    <input
                                        value={helperName}
                                        onChange={(e) => setHelperName(e.target.value)}
                                        placeholder="Helper name"
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] text-xs text-slate-800 dark:text-white outline-none"
                                    />
                                    <input
                                        value={helperRelation}
                                        onChange={(e) => setHelperRelation(e.target.value)}
                                        placeholder="Relation (e.g. Spouse)"
                                        className="w-full px-2.5 py-1.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] text-xs text-slate-800 dark:text-white outline-none"
                                    />
                                    <div className="flex gap-1.5">
                                        <button type="submit" className="flex-1 py-1 rounded-lg bg-[#2F7CF6] text-white text-[11px] font-semibold">
                                            Invite
                                        </button>
                                        <button type="button" onClick={() => setInviteOpen(false)} className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-[#2A2C32] text-slate-500 text-[11px]">
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <button
                                    onClick={() => setInviteOpen(true)}
                                    className="mt-2.5 w-full flex items-center gap-2.5 px-1 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors"
                                >
                                    <Plus size={14} className="text-slate-400" />
                                    <span>Invite a helper</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Pinned "Need help now?" card */}
                    <div className="mt-6">
                        <div className="bg-white dark:bg-[#222429] rounded-2xl p-3.5 shadow-sm">
                            <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Need help now?</div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                                24-hour nurse line (614) 555-0142. In an emergency, call 911.
                            </div>
                            <button
                                onClick={() => navigate('/patient/video')}
                                className="mt-3 w-full py-2 px-3 rounded-full bg-slate-50 dark:bg-[#2A2C32] hover:bg-slate-100 dark:hover:bg-[#32353E] text-slate-800 dark:text-slate-100 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                            >
                                <Phone size={12} />
                                <span>Call nurse line</span>
                            </button>
                        </div>
                    </div>
                </div>
            </aside>
        );
    }

    // Doctor & Admin modern sidebar
    return (
        <motion.div
            animate={{ width: collapsed ? 76 : 244 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="bg-[#F3F6FA] dark:bg-[#18191D] fixed left-0 top-0 h-full z-40 flex flex-col py-6 overflow-hidden transition-colors duration-200"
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
                            className="font-bold text-lg text-slate-900 dark:text-white"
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
                                title={collapsed ? item.label : ''}
                            >
                                <item.icon size={18} style={{ flexShrink: 0, color: isActive ? '#2F7CF6' : undefined }} />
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
                            className="px-3 py-2.5 rounded-2xl bg-white dark:bg-[#222429] border border-slate-200/80 dark:border-white/[0.08] shadow-sm"
                        >
                            <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{storedUser?.name}</div>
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
                    className={`sidebar-item w-full hover:text-rose-600 dark:hover:text-rose-400 ${collapsed ? 'justify-center' : ''}`}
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
                className="absolute -right-3 top-8 w-6 h-6 rounded-full flex items-center justify-center z-50 transition-all hover:scale-110 bg-white dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 shadow-sm"
            >
                {collapsed ? <ChevronRight size={12} color="#64748B" /> : <ChevronLeft size={12} color="#64748B" />}
            </button>
        </motion.div>
    );
}
