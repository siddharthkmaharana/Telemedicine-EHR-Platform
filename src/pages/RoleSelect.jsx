import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Stethoscope, User, Shield, Zap, Eye, EyeOff } from 'lucide-react';

const ROLES = [
    { id: 'patient', label: 'Patient', icon: User, color: '#2F7CF6', desc: 'Results, readings, visits & prescriptions' },
    { id: 'doctor', label: 'Doctor', icon: Stethoscope, color: '#6366F1', desc: 'Manage schedule, write prescriptions' },
    { id: 'admin', label: 'Admin', icon: Shield, color: '#0EA5A0', desc: 'Platform overview and management' },
];

const DEMO_ACCOUNTS = {
    patient: { email: 'patient@medisync.com', password: 'Demo@123' },
    doctor: { email: 'doctor@medisync.com', password: 'Demo@123' },
    admin: { email: 'admin@medisync.com', password: 'Demo@123' },
};

export default function RoleSelect() {
    const [activeRole, setActiveRole] = useState('patient');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const roleConfig = ROLES.find(r => r.id === activeRole);

    const doLogin = async (emailVal, passwordVal) => {
        try {
            const { default: api } = await import('@/lib/api');
            const response = await api.post('/auth/login', { email: emailVal, password: passwordVal });
            const { token, user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('medisync_user', JSON.stringify(user));

            navigate(`/${user.role}`);
        } catch (err) {
            console.error('Login failed:', err);
            setError(err.response?.data?.message || 'Invalid credentials or server error');
            setLoading(false);
        }
    };

    const handleLogin = (e) => {
        e?.preventDefault();
        setError('');
        setLoading(true);
        setTimeout(() => doLogin(email, password), 500);
    };

    const handleDemoLogin = (role) => {
        const demo = DEMO_ACCOUNTS[role];
        setActiveRole(role);
        setEmail(demo.email);
        setPassword(demo.password);
        setError('');
        setLoading(true);
        setTimeout(() => doLogin(demo.email, demo.password), 500);
    };

    return (
        <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden bg-[#F3F6FA]">
            <div className="absolute -top-24 left-1/4 w-96 h-96 rounded-full opacity-35 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(59,130,246,0.22), transparent)' }} />
            <div className="absolute -bottom-24 right-1/4 w-80 h-80 rounded-full opacity-35 blur-3xl pointer-events-none"
                style={{ background: 'radial-gradient(circle, rgba(14,165,160,0.18), transparent)' }} />

            <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }} className="w-full max-w-md relative z-10">
                <div className="flex items-center justify-center gap-3 mb-7">
                    <div className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-md shadow-blue-500/25 bg-[#2F7CF6]">
                        <Stethoscope size={22} color="#FFFFFF" />
                    </div>
                    <div>
                        <span className="text-2xl font-bold text-slate-900 tracking-tight">MediSync</span>
                        <div className="text-[11px] font-medium text-slate-500 -mt-0.5">Clinical Telemedicine &amp; EHR</div>
                    </div>
                </div>

                <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-900/5 p-8">
                    <h2 className="text-lg font-bold text-slate-900 text-center mb-1">Welcome back</h2>
                    <p className="text-sm text-slate-500 text-center mb-6">Sign in to your care portal</p>

                    <div className="flex gap-1.5 mb-5 p-1 rounded-2xl bg-slate-100">
                        {ROLES.map(role => (
                            <button
                                key={role.id}
                                type="button"
                                onClick={() => setActiveRole(role.id)}
                                className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 ${
                                    activeRole === role.id
                                        ? 'bg-white text-slate-900 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-800'
                                }`}
                            >
                                <role.icon size={13} style={{ color: activeRole === role.id ? role.color : undefined }} />
                                {role.label}
                            </button>
                        ))}
                    </div>

                    <div className="text-center mb-5">
                        <span
                            className="text-xs font-semibold px-3 py-1 rounded-full"
                            style={{ background: `${roleConfig.color}15`, color: roleConfig.color }}
                        >
                            {roleConfig.desc}
                        </span>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Email</label>
                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder={`${activeRole}@medisync.com`}
                                className="w-full px-4 py-3 rounded-xl text-sm text-slate-900 placeholder-slate-400 bg-slate-50 border border-slate-200 outline-none focus:border-blue-400 focus:bg-white transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5">Password</label>
                            <div className="relative">
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="••••••••"
                                    className="w-full px-4 py-3 rounded-xl text-sm text-slate-900 placeholder-slate-400 bg-slate-50 border border-slate-200 outline-none focus:border-blue-400 focus:bg-white pr-12 transition-all"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                                >
                                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                </button>
                            </div>
                        </div>

                        <AnimatePresence>
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="text-rose-600 text-xs font-medium px-4 py-3 rounded-xl bg-rose-50 border border-rose-200"
                                >
                                    {error}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <motion.button
                            type="submit"
                            disabled={loading || !email || !password}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            className="w-full py-3 rounded-full font-semibold text-sm text-white shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                            style={{ background: roleConfig.color }}
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                    Signing in...
                                </span>
                            ) : 'Sign In'}
                        </motion.button>
                    </form>

                    <div className="mt-6 pt-5 border-t border-slate-100">
                        <div className="flex items-center gap-2 mb-3">
                            <Zap size={13} className="text-[#2F7CF6]" />
                            <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Quick Demo Login</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            {ROLES.map(role => (
                                <motion.button
                                    key={role.id}
                                    type="button"
                                    onClick={() => handleDemoLogin(role.id)}
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.97 }}
                                    className="py-2.5 rounded-xl text-xs font-semibold transition-all bg-slate-50 hover:bg-slate-100 border border-slate-200/80"
                                    style={{ color: role.color }}
                                >
                                    {role.label}
                                </motion.button>
                            ))}
                        </div>
                    </div>
                </div>
                <p className="text-center text-xs text-slate-500 mt-4">
                    Password for all demo accounts: <span className="font-semibold text-slate-800">Demo@123</span>
                </p>
            </motion.div>
        </div>
    );
}
