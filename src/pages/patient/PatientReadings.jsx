import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Activity, HeartPulse, Droplets, Thermometer, Scale, Plus, CheckCircle2 } from 'lucide-react';
import HoverPopover from '@/components/medisync/HoverPopover';

const INITIAL_READINGS = [
    { id: '1', type: 'Morning Blood Sugar', value: '142 mg/dL', target: '80–130 mg/dL', status: 'Slightly high', date: 'Today, 7:45 AM' },
    { id: '2', type: 'Blood Pressure', value: '120/80 mmHg', target: 'Under 130/80', status: 'In target', date: 'Yesterday, 8:15 PM' },
    { id: '3', type: 'Resting Heart Rate', value: '72 bpm', target: '60–100 bpm', status: 'Normal', date: 'Yesterday, 8:15 PM' },
    { id: '4', type: 'Body Weight', value: '70 kg', target: 'Stable', status: 'Logged', date: '2 days ago' },
];

const SEVEN_DAY_GLUCOSE = [
    { day: 'Mon', fullDate: 'Mon 15 Dec · 7:30 AM', value: 128, deltaText: 'Within 80–130 mg/dL target', tone: 'green' },
    { day: 'Tue', fullDate: 'Tue 16 Dec · 7:40 AM', value: 134, deltaText: 'Up 6 mg/dL from Mon · Borderline', tone: 'amber' },
    { day: 'Wed', fullDate: 'Wed 17 Dec · 7:25 AM', value: 126, deltaText: 'Down 8 mg/dL from Tue · In target', tone: 'green' },
    { day: 'Thu', fullDate: 'Thu 18 Dec · 7:50 AM', value: 139, deltaText: 'Up 13 mg/dL from Wed · Slightly high', tone: 'amber' },
    { day: 'Fri', fullDate: 'Fri 19 Dec · 7:35 AM', value: 136, deltaText: 'Down 3 mg/dL from Thu · Slightly high', tone: 'amber' },
    { day: 'Sat', fullDate: 'Sat 20 Dec · 8:00 AM', value: 131, deltaText: 'Down 5 mg/dL from Fri · Near target', tone: 'blue' },
    { day: 'Sun', fullDate: 'Today · 7:45 AM', value: 142, deltaText: 'Up 11 mg/dL since Sat · Fasting', tone: 'amber', active: true },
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
    const [hoveredCard, setHoveredCard] = useState(null);
    const [hoveredDay, setHoveredDay] = useState(null);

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
        {
            icon: Droplets,
            label: 'Glucose Avg',
            value: '142 mg/dL',
            note: '7-day morning avg',
            bg: 'bg-amber-50',
            color: 'text-amber-600',
            hoverTitle: 'Fasting Glucose · 142 mg/dL',
            hoverSubtitle: 'Target fasting range: 80–130 mg/dL',
            hoverDetail: 'Up 6 mg/dL vs 7-day average (133.7)',
            badge: 'Slightly high',
            badgeTone: 'amber',
            align: 'left',
        },
        {
            icon: HeartPulse,
            label: 'Blood Pressure',
            value: '120/80',
            note: 'In target range',
            bg: 'bg-blue-50',
            color: 'text-[#2F7CF6]',
            hoverTitle: 'Blood Pressure · 120/80 mmHg',
            hoverSubtitle: 'Target: under 130/80 mmHg',
            hoverDetail: 'Steady from 122/80 last week',
            badge: 'In target',
            badgeTone: 'green',
            align: 'center',
        },
        {
            icon: Thermometer,
            label: 'Temperature',
            value: '98.6°F',
            note: 'Last clinic visit',
            bg: 'bg-emerald-50',
            color: 'text-emerald-600',
            hoverTitle: 'Temperature · 98.6°F',
            hoverSubtitle: 'Normal range: 97.8°F – 99.1°F',
            hoverDetail: 'Recorded at last checkup',
            badge: 'Normal',
            badgeTone: 'green',
            align: 'center',
        },
        {
            icon: Scale,
            label: 'Weight',
            value: '70 kg',
            note: 'Stable this month',
            bg: 'bg-indigo-50',
            color: 'text-indigo-600',
            hoverTitle: 'Body Weight · 70 kg',
            hoverSubtitle: '30-day variance: ±0.4 kg',
            hoverDetail: 'Consistent with care plan goal',
            badge: 'Stable',
            badgeTone: 'blue',
            align: 'right',
        },
    ];

    const maxGlucose = 160;
    const minGlucose = 100;

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Home Readings &amp; Vitals</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Log daily blood sugar, blood pressure, and vitals for your care team</p>
                </div>
                {savedToast && (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-[#1F3526] text-emerald-700 dark:text-[#74D680] text-xs font-semibold border border-emerald-200 dark:border-emerald-500/20">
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
                        onMouseEnter={() => setHoveredCard(c.label)}
                        onMouseLeave={() => setHoveredCard(null)}
                        className="relative card-surface p-5 cursor-default hover:border-blue-200 dark:hover:border-blue-500/30 transition-all"
                    >
                        <HoverPopover
                            open={hoveredCard === c.label}
                            title={c.hoverTitle}
                            subtitle={c.hoverSubtitle}
                            detail={c.hoverDetail}
                            badge={c.badge}
                            badgeTone={c.badgeTone}
                            align={c.align}
                        />
                        <div className={`w-10 h-10 rounded-xl ${c.bg} dark:bg-white/[0.08] ${c.color} flex items-center justify-center mb-3`}>
                            <c.icon size={18} />
                        </div>
                        <div className="text-2xl font-bold text-slate-900 dark:text-white">{c.value}</div>
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mt-0.5">{c.label}</div>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{c.note}</div>
                    </motion.div>
                ))}
            </div>

            {/* Interactive 7-Day Trend Diagram */}
            <div className="card-surface p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <div>
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">7-Day Fasting Blood Sugar Trend</h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Target morning range: 80–130 mg/dL · Hover any bar for daily details</p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-orange-50 dark:bg-[#3B2A1A] text-orange-700 dark:text-[#F4A259] text-xs font-semibold">
                        7-day avg: 133.7 mg/dL
                    </span>
                </div>

                <div className="grid grid-cols-7 gap-3 items-end h-40 pt-8">
                    {SEVEN_DAY_GLUCOSE.map((item, idx) => {
                        const pct = Math.max(24, Math.round(((item.value - minGlucose) / (maxGlucose - minGlucose)) * 100));
                        const isHovered = hoveredDay === item.day;
                        const align = idx === 0 ? 'left' : idx === SEVEN_DAY_GLUCOSE.length - 1 ? 'right' : 'center';
                        return (
                            <div
                                key={item.day}
                                onMouseEnter={() => setHoveredDay(item.day)}
                                onMouseLeave={() => setHoveredDay(null)}
                                className="relative flex flex-col items-center h-full justify-end cursor-pointer"
                            >
                                <HoverPopover
                                    open={isHovered}
                                    title={`${item.day} · ${item.value} mg/dL`}
                                    subtitle={item.fullDate}
                                    detail={item.deltaText}
                                    badge={item.value > 130 ? 'Above 130' : 'In target'}
                                    badgeTone={item.value > 130 ? 'amber' : 'green'}
                                    align={align}
                                />
                                <span className={`text-[11px] mb-1.5 font-semibold ${isHovered || item.active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                    {item.value}
                                </span>
                                <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: `${pct}%` }}
                                    transition={{ duration: 0.4 }}
                                    className={`w-full rounded-xl transition-all ${
                                        item.active
                                            ? 'bg-[#FBB04A] ring-2 ring-amber-300/60 dark:ring-amber-400/30'
                                            : isHovered
                                                ? 'bg-[#CBD5E1] dark:bg-[#43464F] ring-2 ring-blue-300/60 dark:ring-blue-400/40'
                                                : 'bg-[#E6EBF1] dark:bg-[#34363D]'
                                    }`}
                                />
                                <span className={`text-[11px] mt-2 ${isHovered || item.active ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                                    {item.day}
                                </span>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={addReading} className="card-surface p-6 space-y-4 h-fit">
                    <div className="flex items-center gap-2">
                        <Activity size={17} className="text-[#2F7CF6] dark:text-blue-400" />
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">Log a New Reading</h2>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Measurement Type</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 text-sm text-slate-800 dark:text-white outline-none focus:border-blue-400"
                        >
                            <option>Morning Blood Sugar</option>
                            <option>Blood Pressure</option>
                            <option>Resting Heart Rate</option>
                            <option>Body Weight</option>
                            <option>Body Temperature</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Value</label>
                        <input
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            placeholder={type.includes('Sugar') ? 'e.g. 128 mg/dL' : 'e.g. 118/78 mmHg'}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 text-sm text-slate-800 dark:text-white placeholder-slate-400 outline-none focus:border-blue-400"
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
                    <h2 className="text-base font-bold text-slate-900 dark:text-white mb-4">Recent Log</h2>
                    <div className="space-y-2.5">
                        {readings.map((r) => (
                            <div
                                key={r.id}
                                className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] border border-slate-100 dark:border-white/[0.06] flex flex-wrap items-center justify-between gap-3"
                            >
                                <div>
                                    <div className="text-sm font-semibold text-slate-900 dark:text-white">{r.type}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        {r.date} · Target: {r.target}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-base font-bold text-slate-900 dark:text-white">{r.value}</span>
                                    <span className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                                        r.status === 'Slightly high'
                                            ? 'bg-orange-50 text-orange-700 dark:bg-[#3B2A1A] dark:text-[#F4A259]'
                                            : 'bg-emerald-50 text-emerald-700 dark:bg-[#1F3526] dark:text-[#74D680]'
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
