import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Save, Upload } from 'lucide-react';
import apiClient from '@/lib/api';

const SPECIALIZATIONS = ['Cardiology', 'Dermatology', 'General Medicine', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology', 'Psychiatry', 'Ophthalmology', 'ENT'];

export default function DoctorProfile() {
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const user = JSON.parse(localStorage.getItem('medisync_user') || '{}');

    useEffect(() => {
        apiClient.get(`/doctors/me`)
            .then(res => {
                setDoctor(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const save = async () => {
        setSaving(true);
        try {
            await apiClient.put(`/doctors/${doctor._id}`, doctor);
            setSaving(false);
            setSaved(true);
            setTimeout(() => setSaved(false), 2000);
        } catch (err) {
            console.error(err);
            setSaving(false);
        }
    };

    if (loading) return <div className="card-surface h-96 shimmer" />;

    return (
        <div className="max-w-2xl space-y-6">
            <h2 className="text-xl font-bold text-[#0F172A]">My Profile</h2>

            <div className="card-surface p-6 flex items-center gap-5">
                <div className="relative">
                    <div className="w-20 h-20 rounded-2xl flex items-center justify-center font-bold text-3xl"
                        style={{ background: 'rgba(124,58,237,0.2)', color: '#7C3AED' }}>
                        {doctor?.userId?.firstName?.charAt(0) || 'D'}
                    </div>
                </div>
                <div>
                    <div className="text-lg font-bold text-[#0F172A]">{doctor?.userId?.firstName} {doctor?.userId?.lastName}</div>
                    <div className="text-sm text-[#94A3B8]">{doctor?.specialization}</div>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'rgba(0,217,184,0.15)', color: '#00D9B8' }}>
                            {doctor?.isActive ? 'Active' : 'Inactive'}
                        </span>
                    </div>
                </div>
            </div>

            <div className="card-surface p-6 space-y-4">
                <h3 className="text-sm font-semibold text-[#0F172A] uppercase tracking-wider">Professional Details</h3>
                <div className="grid grid-cols-2 gap-4">
                    {[
                        { label: 'License ID', key: 'licenseId', type: 'text' },
                        { label: 'Experience (Years)', key: 'experienceYears', type: 'number' },
                        { label: 'Consultation Fee (₹)', key: 'consultationFee', type: 'number' },
                    ].map(f => (
                        <div key={f.key}>
                            <label className="text-xs text-[#94A3B8] mb-1.5 block">{f.label}</label>
                            <input type={f.type} value={doctor?.[f.key] || ''} onChange={e => setDoctor(d => ({ ...d, [f.key]: f.type === 'number' ? parseFloat(e.target.value) : e.target.value }))}
                                className="w-full px-3 py-2.5 rounded-xl text-sm text-[#0F172A] outline-none"
                                style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.10)' }} />
                        </div>
                    ))}
                    <div className="col-span-2">
                        <label className="text-xs text-[#94A3B8] mb-1.5 block">Specialization</label>
                        <select value={doctor?.specialization || ''} onChange={e => setDoctor(d => ({ ...d, specialization: e.target.value }))}
                            className="w-full px-3 py-2.5 rounded-xl text-sm text-[#0F172A] outline-none"
                            style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.10)' }}>
                            {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="col-span-2">
                        <label className="text-xs text-[#94A3B8] mb-1.5 block">Bio</label>
                        <textarea rows={3} value={doctor?.bio || ''} onChange={e => setDoctor(d => ({ ...d, bio: e.target.value }))}
                            className="w-full px-3 py-2.5 rounded-xl text-sm text-[#0F172A] outline-none resize-none"
                            style={{ background: 'rgba(15,23,42,0.04)', border: '1px solid rgba(15,23,42,0.10)' }} />
                    </div>
                </div>

                <div className="flex items-center gap-3 pt-2">
                    <label className="text-sm text-[#0F172A]">Available Today</label>
                    <button onClick={() => setDoctor(d => ({ ...d, isAvailableToday: !d.isAvailableToday }))}
                        className="relative w-11 h-6 rounded-full transition-all"
                        style={{ background: doctor?.isAvailableToday ? '#7C3AED' : 'rgba(15,23,42,0.10)' }}>
                        <div className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
                            style={{ left: doctor?.isAvailableToday ? '1.375rem' : '0.125rem' }} />
                    </button>
                </div>
            </div>

            <div className="card-surface p-5">
                <button className="flex items-center gap-2 text-sm font-medium" style={{ color: '#7C3AED' }}>
                    <Upload size={15} /> Upload Medical Council Certificate
                </button>
            </div>

            <motion.button onClick={save} disabled={saving} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm"
                style={{ background: saved ? '#00D9B8' : '#7C3AED', color: '#fff' }}>
                <Save size={16} />
                {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
            </motion.button>
        </div>
    );
}
