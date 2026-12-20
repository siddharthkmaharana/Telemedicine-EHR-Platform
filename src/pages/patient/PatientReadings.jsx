import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, HeartPulse, Droplets, Thermometer, Scale, Plus, CheckCircle2 } from 'lucide-react';

const INITIAL_READINGS = [
    { id: '1', type: 'Morning Blood Sugar', value: '142 mg/dL', target: '80–130 mg/dL', status: 'Slightly high', date: 'Today, 7:45 AM' },
    { id: '2', type: 'Blood Pressure', value: '120/80 mmHg', target: 'Under 130/80', status: 'In target', date: 'Yesterday, 8:15 PM' },
    { id: '3', type: 'Resting Heart Rate', value: '72 bpm', target: '60–100 bpm', status: 'Normal', date: 'Yesterday, 8:15 PM' },
    { id: '4', type: 'Body Weight', value: '70 kg', target: 'Stable', status: 'Logged', date: '2 days ago' },
];

export default function PatientReadings() {
    const [readings, setReadings] = useState(() => {
        try {
            const saved = localStorage.getItem('medisync_readings');
            if (saved) return JSON.parse(saved);
        } catch { }
        return INITIAL_READINGS;
    });
    const [type, setType] = useState('Morning Blood Sugar');
    const [value, setValue] = useState('');
    const [savedToast, setSavedToast] = useState(false);

    const addReading = (e) => {
        e.preventDefault();
        if (!value.trim()) return;
        const next = [
            {
                id: Date.now().toString(),
                type,
                value: value.trim(),
                target: type.includes('Sugar') ? '80–130 mg/dL' : type.includes('Pressure') ? 'Under 130/80' : 'Normal range',
                status: 'Logged',
                date: 'Just now',
            },
            ...readings,
        ];
        setReadings(next);
        localStorage.setItem('medisync_readings', JSON.stringify(next));
        setValue('');
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
    };

    const cards = [
        { icon: Droplets, label: 'Glucose Avg', value: '142 mg/dL', note: '7-day morning avg', bg: 'bg-amber-50', color: 'text-amber-600' },
        { icon: HeartPulse, label: 'Blood Pressure', value: '120/80', note: 'In target range', bg: 'bg-blue-50', color: 'text-[#2F7CF6]' },
        { icon: Thermometer, label: 'Temperature', value: '98.6°F', note: 'Last clinic visit', bg: 'bg-emerald-50', color: 'text-emerald-600' },
        { icon: Scale, label: 'Weight', value: '70 kg', note: 'Stable this month', bg: 'bg-indigo-50', color: 'text-indigo-600' },
    ];

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Home Readings &amp; Vitals</h1>
                    <p className="text-sm text-slate-500 mt-0.5">Log daily blood sugar, blood pressure, and vitals for your care team</p>
                </div>
                {savedToast && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
                        <CheckCircle2 size={14} /> Reading saved
                    </span>
                )}
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((c, idx) => (
                    <motion.div
                        key={c.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        className="card-surface p-5"
                    >
                        <div className={`w-10 h-10 rounded-xl ${c.bg} ${c.color} flex items-center justify-center mb-3`}>
                            <c.icon size={18} />
                        </div>
                        <div className="text-2xl font-bold text-slate-900">{c.value}</div>
                        <div className="text-xs font-semibold text-slate-700 mt-0.5">{c.label}</div>
                        <div className="text-[11px] text-slate-400 mt-1">{c.note}</div>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={addReading} className="card-surface p-6 space-y-4 h-fit">
                    <div className="flex items-center gap-2">
                        <Activity size={17} className="text-[#2F7CF6]" />
                        <h2 className="text-base font-bold text-slate-900">Log a New Reading</h2>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Measurement Type</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 outline-none focus:border-blue-400"
                        >
                            <option>Morning Blood Sugar</option>
                            <option>Blood Pressure</option>
                            <option>Resting Heart Rate</option>
                            <option>Body Weight</option>
                            <option>Body Temperature</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 mb-1.5">Value</label>
                        <input
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder={type.includes('Sugar') ? 'e.g. 128 mg/dL' : 'e.g. 118/78 mmHg'}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-blue-400"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full py-2.5 rounded-full bg-[#2F7CF6] hover:bg-blue-600 text-white text-sm font-semibold flex items-center justify-center gap-1.5 shadow-sm transition-all"
                    >
                        <Plus size={15} /> Save Reading
                    </button>
                </form>

                <div className="lg:col-span-2 card-surface p-6">
                    <h2 className="text-base font-bold text-slate-900 mb-4">Recent Log</h2>
                    <div className="space-y-2.5">
                        {readings.map((r) => (
                            <div
                                key={r.id}
                                className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-100 flex flex-wrap items-center justify-between gap-3"
                            >
                                <div>
                                    <div className="text-sm font-semibold text-slate-900">{r.type}</div>
                                    <div className="text-xs text-slate-500 mt-0.5">
                                        {r.date} · Target: {r.target}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-base font-bold text-slate-900">{r.value}</span>
                                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                                        r.status === 'Slightly high'
                                            ? 'bg-orange-50 text-orange-700'
                                            : 'bg-emerald-50 text-emerald-700'
                                    }`}>
                                        {r.status}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
