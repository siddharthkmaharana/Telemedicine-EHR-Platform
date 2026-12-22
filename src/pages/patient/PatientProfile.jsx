import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, Save, Shield, Clock } from 'lucide-react';
import apiClient from '@/lib/api';
import { getPatientDisplayName } from '@/lib/userDisplay';

export default function PatientProfile() {
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const user = JSON.parse(localStorage.getItem('medisync_user') || '{}');

    useEffect(() => {
        apiClient.get(`/patients/${user.userId || ''}`)
            .then(res => { setPatient(res.data?.data || res.data || {}); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, []);

    const save = async () => {
        setSaving(true);
        try {
            if (patient?._id) {
                await apiClient.put(`/patients/${patient._id}`, patient);
            }
            setSaving(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (err) {
            console.error(err);
            setSaving(false);
        }
    };

    if (loading) return <div className="card-surface h-96 shimmer" />;

    const displayName = getPatientDisplayName(user, patient);
    const displayEmail = patient?.userId?.email || user?.email || '';

    return (
        <div className="max-w-2xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">My Profile</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Personal health details, allergies, and emergency contacts</p>
            </div>

            <div className="card-surface p-6">
                <div className="flex items-center gap-5">
                    <div className="relative">
                        <div className="w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-3xl bg-blue-50 dark:bg-blue-500/15 text-[#2F7CF6] dark:text-blue-400 border border-blue-100 dark:border-blue-500/25">
                            {displayName.charAt(0).toUpperCase() || 'P'}
                        </div>
                        <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center bg-[#2F7CF6] text-white shadow">
                            <Camera size={13} />
                        </button>
                    </div>
                    <div>
                        <div className="text-lg font-bold text-slate-900 dark:text-white">
                            {displayName}
                        </div>
                        <div className="text-sm text-slate-500 dark:text-slate-400">{displayEmail}</div>
                    </div>
                </div>
            </div>

            <div className="card-surface p-6 space-y-4">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Personal Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                        { label: 'Blood Group', key: 'bloodGroup', type: 'select', options: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] },
                        { label: 'Date of Birth', key: 'dob', type: 'date' },
                        { label: 'Phone', key: 'phone', type: 'tel' },
                    ].map(field => (
                        <div key={field.key}>
                            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block">{field.label}</label>
                            {field.type === 'select' ? (
                                <select
                                    value={patient?.[field.key] || ''}
                                    onChange={e => setPatient(p => ({ ...p, [field.key]: e.target.value }))}
                                    className="w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 outline-none focus:border-blue-400"
                                >
                                    {field.options.map(o => <option key={o} value={o}>{o}</option>)}
                                </select>
                            ) : (
                                <input
                                    type={field.type}
                                    value={patient?.[field.key] || ''}
                                    onChange={e => setPatient(p => ({ ...p, [field.key]: e.target.value }))}
                                    className="w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 outline-none focus:border-blue-400"
                                />
                            )}
                        </div>
                    ))}
                </div>
                <div>
                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1.5 block">Allergies (comma separated)</label>
                    <input
                        type="text"
                        value={patient?.allergies?.join(', ') || ''}
                        onChange={e => setPatient(p => ({ ...p, allergies: e.target.value.split(',').map(s => s.trim()).filter(Boolean) }))}
                        className="w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 outline-none focus:border-blue-400"
                    />
                </div>
            </div>

            <div className="card-surface p-6 space-y-4">
                <h3 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Emergency Contact</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 block">Name</label>
                        <input
                            type="text"
                            value={patient?.emergencyContactName || ''}
                            onChange={e => setPatient(p => ({ ...p, emergencyContactName: e.target.value }))}
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 outline-none focus:border-blue-400"
                        />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 block">Phone</label>
                        <input
                            type="tel"
                            value={patient?.emergencyContactPhone || ''}
                            onChange={e => setPatient(p => ({ ...p, emergencyContactPhone: e.target.value }))}
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-white bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 outline-none focus:border-blue-400"
                        />
                    </div>
                </div>
            </div>

            <div className="card-surface p-5 border-blue-100 dark:border-blue-500/20">
                <div className="flex items-center gap-3">
                    <Shield size={16} className="text-[#2F7CF6] dark:text-blue-400" />
                    <div className="flex-1">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">Account Security</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex items-center gap-2">
                            <Clock size={11} />
                            Last login: {new Date(user.loginTime || Date.now()).toLocaleString()}
                        </div>
                    </div>
                </div>
            </div>

            <motion.button
                onClick={save}
                disabled={saving}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-sm text-white shadow-sm disabled:opacity-50 ${
                    saved ? 'bg-emerald-600' : 'bg-[#2F7CF6] hover:bg-blue-600'
                }`}
            >
                <Save size={16} />
                {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
            </motion.button>
        </div>
    );
}
