import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ArrowUpRight,
    ArrowRight,
    Check,
    Sparkles,
    Pill,
    MessageSquare,
    Phone,
    Plus,
    Trash2,
    BookOpen,
    Activity,
} from 'lucide-react';
import HoverPopover from '@/components/medisync/HoverPopover';
import { useNavigate, useOutletContext } from 'react-router-dom';
import apiClient from '@/lib/api';
import { getPatientDisplayName } from '@/lib/userDisplay';

const BP_7DAYS = [
    { day: 'TUE', fullDate: 'Tue 10 Nov · 8:06', sys: 141, dia: 88, pulse: 71 },
    { day: 'WED', fullDate: 'Wed 11 Nov · 8:03', sys: 139, dia: 87, pulse: 70 },
    { day: 'THU', fullDate: 'Thu 12 Nov · 7:58', sys: 142, dia: 89, pulse: 73 },
    { day: 'FRI', fullDate: 'Fri 13 Nov · 8:10', sys: 137, dia: 85, pulse: 69 },
    { day: 'SAT', fullDate: 'Sat 14 Nov · 8:14', sys: 136, dia: 85, pulse: 70 },
    { day: 'SUN', fullDate: 'Sun 15 Nov · 8:01', sys: 138, dia: 85, pulse: 71 },
    { day: 'MON', fullDate: 'Today · 7:56', sys: 134, dia: 84, pulse: 72, active: true },
];

const A1C_METRIC = {
    value: '8.4%',
    unit: '%',
    goalPos: 48,
    currentPos: 74,
    segments: [
        {
            id: 'normal',
            title: 'Lab Normal · Under 5.7%',
            subtitle: 'Typical non-diabetic A1c range',
            detail: 'Estimated avg glucose under 117 mg/dL',
            badge: 'Optimal',
            badgeTone: 'green',
            flex: 1.2,
            color: '#7CD47F',
            align: 'left',
        },
        {
            id: 'goal',
            title: 'Target Zone · 5.7% – 7.0%',
            subtitle: 'Your clinical goal is 7.0% or below',
            detail: 'Lower risk of long-term complications',
            badge: 'Target',
            badgeTone: 'blue',
            flex: 1.5,
            color: '#F2AE52',
            align: 'center',
        },
        {
            id: 'high',
            title: 'Above Goal · Over 7.0%',
            subtitle: 'Current reading: 8.4% (eAG ~194 mg/dL)',
            detail: 'Review morning glucose & meals with Dr. Maharana',
            badge: 'Attention',
            badgeTone: 'amber',
            flex: 1.8,
            color: '#F18B7E',
            align: 'right',
        },
    ],
    historyTwoYears: [
        { label: 'May 24', fullDate: 'May 2024', value: 6.8, recorded: 'Tue 14 May · MediSync Lab', deltaText: 'Within 7.0% goal' },
        { label: 'Nov 24', fullDate: 'Nov 2024', value: 7.0, recorded: 'Thu 14 Nov · MediSync Lab', deltaText: 'Up 0.2 since May · At goal' },
        { label: 'May 25', fullDate: 'May 2025', value: 6.9, recorded: 'Mon 12 May · MediSync Lab', deltaText: 'Down 0.1 since Nov · At goal' },
        { label: 'Nov 25', fullDate: 'Nov 2025', value: 7.2, recorded: 'Wed 12 Nov · MediSync Lab', deltaText: 'Up 0.3 since May · Slightly high' },
        { label: 'May 26', fullDate: 'May 2026', value: 7.6, recorded: 'Tue 12 May · MediSync Lab', deltaText: 'Up 0.4 since Nov · Above goal' },
        { label: 'Nov 26', fullDate: 'Nov 2026', value: 8.4, recorded: 'Fri 13 Nov · MediSync Lab', deltaText: 'Up 0.8 since May · eAG ~194 mg/dL', active: true },
    ],
    historyAll: [
        { label: 'May 23', fullDate: 'May 2023', value: 6.4, recorded: 'Fri 12 May · Clinic Lab', deltaText: 'Baseline reading · On target' },
        { label: 'Nov 23', fullDate: 'Nov 2023', value: 6.6, recorded: 'Mon 13 Nov · Clinic Lab', deltaText: 'Up 0.2 since May' },
        { label: 'May 24', fullDate: 'May 2024', value: 6.8, recorded: 'Tue 14 May · MediSync Lab', deltaText: 'Up 0.2 since Nov' },
        { label: 'Nov 24', fullDate: 'Nov 2024', value: 7.0, recorded: 'Thu 14 Nov · MediSync Lab', deltaText: 'Up 0.2 since May · At goal' },
        { label: 'May 25', fullDate: 'May 2025', value: 6.9, recorded: 'Mon 12 May · MediSync Lab', deltaText: 'Down 0.1 since Nov' },
        { label: 'Nov 25', fullDate: 'Nov 2025', value: 7.2, recorded: 'Wed 12 Nov · MediSync Lab', deltaText: 'Up 0.3 since May' },
        { label: 'May 26', fullDate: 'May 2026', value: 7.6, recorded: 'Tue 12 May · MediSync Lab', deltaText: 'Up 0.4 since Nov' },
        { label: 'Nov 26', fullDate: 'Nov 2026', value: 8.4, recorded: 'Fri 13 Nov · MediSync Lab', deltaText: 'Up 0.8 since May · eAG ~194 mg/dL', active: true },
    ],
};

const ABOUT_TEXT = {
    Simple: 'A1c measures how much sugar is attached to your red blood cells. Because these cells live about 3 months, it shows your average, not one day.',
    Detailed: 'Hemoglobin A1c (HbA1c) reflects glycated hemoglobin across the 90–120 day lifespan of erythrocytes. An A1c of 8.4% corresponds to an estimated average glucose (eAG) near 194 mg/dL; clinical guidelines typically target ≤ 7.0% for most adults.',
};

const INITIAL_MEDICINES = [
    { id: 'm1', name: 'Metformin 1,000 mg', schedule: '8:00 · with breakfast', iconBg: 'bg-emerald-50 dark:bg-[#1F3526]', iconColor: 'text-emerald-600 dark:text-[#74D680]', taken: true },
    { id: 'm2', name: 'Lisinopril 10 mg', schedule: '8:00 · last dose', iconBg: 'bg-rose-50 dark:bg-[#332524]', iconColor: 'text-rose-500 dark:text-rose-300', tag: 'Last dose', taken: false },
    { id: 'm3', name: 'Metformin 1,000 mg', schedule: '19:00 · with dinner', iconBg: 'bg-blue-50 dark:bg-blue-500/15', iconColor: 'text-[#2F7CF6] dark:text-blue-400', taken: false },
    { id: 'm4', name: 'Atorvastatin 20 mg', schedule: '21:00 · at night', iconBg: 'bg-pink-50 dark:bg-pink-500/15', iconColor: 'text-pink-600 dark:text-pink-400', taken: false },
];

export default function PatientHome() {
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [patient, setPatient] = useState(null);

    const [ackReply, setAckReply] = useState(false);
    const [historyRange, setHistoryRange] = useState('2y');
    const [explainMode, setExplainMode] = useState('Simple');
    const [showSources, setShowSources] = useState(false);
    const [clarityVote, setClarityVote] = useState(null);
    const [questionsOpen, setQuestionsOpen] = useState(false);
    const [newQuestion, setNewQuestion] = useState('');

    // Hover states
    const [hoveredBpDay, setHoveredBpDay] = useState(null);
    const [hoveredBar, setHoveredBar] = useState(null);
    const [hoveredSegment, setHoveredSegment] = useState(null);
    const [hoveredMarker, setHoveredMarker] = useState(null);
    const [hoveredReviewed, setHoveredReviewed] = useState(false);

    const [medicines, setMedicines] = useState(() => {
        try {
            const saved = localStorage.getItem('medisync_today_meds');
            if (saved) return JSON.parse(saved);
        } catch { }
        return INITIAL_MEDICINES;
    });

    const [questions, setQuestions] = useState(() => {
        try {
            const saved = localStorage.getItem('medisync_visit_questions');
            if (saved) return JSON.parse(saved);
        } catch { }
        return [
            'Should I check fasting sugar before or after morning walks?',
            'Could we review my evening meal carbs on 4 Dec?',
        ];
    });

    const navigate = useNavigate();
    const outletCtx = useOutletContext() || {};
    const openAssistant = outletCtx.openAssistant || (() => {});
    const openMessages = outletCtx.openMessages || (() => {});
    const user = JSON.parse(localStorage.getItem('medisync_user') || '{}');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [apptsRes, rxsRes, patientsRes] = await Promise.all([
                    apiClient.get('/appointments/patient/me'),
                    apiClient.get('/prescriptions/patient/me'),
                    apiClient.get(`/patients/${user.userId || ''}`),
                ]);
                setAppointments(apptsRes.data?.data || apptsRes.data || []);
                setPrescriptions(rxsRes.data?.data || rxsRes.data || []);
                setPatient(patientsRes.data?.data || patientsRes.data || null);
            } catch (err) {
                console.error('Failed to fetch patient data', err);
            }
        };
        fetchData();
    }, []);

    const toggleMedicine = (id) => {
        const next = medicines.map((m) => (m.id === id ? { ...m, taken: !m.taken } : m));
        setMedicines(next);
        localStorage.setItem('medisync_today_meds', JSON.stringify(next));
    };

    const saveQuestions = (next) => {
        setQuestions(next);
        localStorage.setItem('medisync_visit_questions', JSON.stringify(next));
    };

    const addQuestion = () => {
        const trimmed = newQuestion.trim();
        if (!trimmed) return;
        saveQuestions([...questions, trimmed]);
        setNewQuestion('');
    };

    const removeQuestion = (idx) => {
        saveQuestions(questions.filter((_, i) => i !== idx));
    };

    const hours = new Date().getHours();
    const greeting = hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : 'Good evening';
    const firstName = getPatientDisplayName(user, patient).split(' ')[0];
    const todayFormatted = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

    const upcoming = appointments.filter(a => ['confirmed', 'approved', 'pending'].includes(a.status)).slice(0, 3);
    const recentRx = prescriptions.slice(0, 2);
    const nextVisitText = upcoming[0]?.startTime
        ? new Date(upcoming[0].startTime).toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })
        : 'Fri 4 Dec';

    const takenCount = medicines.filter((m) => m.taken).length;
    const bars = historyRange === '2y' ? A1C_METRIC.historyTwoYears : A1C_METRIC.historyAll;
    const maxVal = Math.max(...bars.map(b => b.value)) * 1.12;
    const minVal = Math.min(...bars.map(b => b.value)) * 0.85;

    return (
        <div className="space-y-6">
            {/* Header matching 2nd uploaded image */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-[30px] font-bold text-slate-900 dark:text-white tracking-tight">
                        {greeting}, {firstName}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        {todayFormatted} · MediSync Primary Care
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => navigate('/patient/book')}
                        className="px-4 py-2 rounded-full bg-[#2F7CF6] text-white text-xs font-semibold hover:bg-blue-600 shadow-sm transition-all"
                    >
                        + Book Visit
                    </button>
                </div>
            </div>

            {/* Top Hero 12-Col Bento: Care Team Reply (7 cols) + Waiting on you (5 cols) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left 7 Cols: Reply from Care Team */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="xl:col-span-7 card-surface p-6 lg:p-7 flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/15 text-[#2563EB] dark:text-blue-300 text-xs font-medium">
                                <span className="w-2 h-2 rounded-full bg-[#2F7CF6]" />
                                Reply from your care team · 8:12
                            </span>
                            <button
                                onClick={() => openMessages()}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-slate-50 dark:bg-[#2A2C32] hover:bg-slate-100 dark:hover:bg-[#32353E] text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors"
                            >
                                Open message <ArrowUpRight size={13} />
                            </button>
                        </div>

                        <h2 className="text-2xl lg:text-[26px] leading-[1.25] font-bold text-slate-900 dark:text-white tracking-tight mt-4">
                            Dr. Maharana reviewed your A1c &amp; updated your care plan
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                            Start the adjusted evening plan tomorrow and bring your morning readings to your {nextVisitText} visit.
                        </p>

                        {/* Stop -> Start Medication Transition Strip */}
                        <div className="mt-5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                            <div className="flex-1 p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] flex items-center gap-3">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FFF0DF] dark:bg-[#3B2A1A] text-[#C25E12] dark:text-[#F4A259] text-[11px] font-semibold flex-shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                                    Stop
                                </span>
                                <div className="min-w-0">
                                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">Lisinopril 10 mg</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">Take your last dose today</div>
                                </div>
                            </div>

                            <div className="hidden sm:flex items-center justify-center text-slate-400 px-1">
                                <ArrowRight size={16} />
                            </div>

                            <div className="flex-1 p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] flex items-center gap-3">
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-500/20 text-[#2563EB] dark:text-blue-300 text-[11px] font-semibold flex-shrink-0">
                                    <span className="w-1.5 h-1.5 rounded-full bg-[#2F7CF6]" />
                                    Start
                                </span>
                                <div className="min-w-0">
                                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                        {recentRx[0]?.medications?.[0]?.drugName || 'Losartan 50 mg'}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                        {recentRx[0]?.medications?.[0]?.frequency || 'Once a day from tomorrow'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Attribution & CTA Footer */}
                    <div className="mt-6 pt-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-blue-100 dark:bg-blue-500/20 text-[#2563EB] dark:text-blue-300 flex items-center justify-center text-xs font-bold flex-shrink-0">
                                SM
                            </div>
                            <div>
                                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                    Reviewed and sent by Dr. Siddharth Maharana
                                </div>
                                <div className="text-[11px] text-slate-400 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                                    <Sparkles size={11} className="text-[#2F7CF6] dark:text-blue-400" />
                                    <span>Drafted with AI from your check-in</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => openAssistant('Why did Dr. Maharana adjust my plan and what about my 8.4% A1c?')}
                                className="px-4 py-2 rounded-full bg-[#F8FAFC] dark:bg-[#2A2C32] hover:bg-slate-100 dark:hover:bg-[#32353E] text-xs font-semibold text-slate-800 dark:text-slate-200 shadow-sm transition-all"
                            >
                                Ask a question
                            </button>
                            <button
                                onClick={() => setAckReply((v) => !v)}
                                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold shadow-sm transition-all ${
                                    ackReply
                                        ? 'bg-emerald-500 text-white'
                                        : 'bg-[#2F7CF6] hover:bg-blue-600 text-white'
                                }`}
                            >
                                <Check size={13} strokeWidth={2.5} />
                                {ackReply ? 'Acknowledged' : 'Got it'}
                            </button>
                        </div>
                    </div>
                </motion.div>

                {/* Right 5 Cols: Waiting on you */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.05 }}
                    className="xl:col-span-5 card-surface p-6 flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Waiting on you</h2>
                            <span className="text-xs font-semibold text-slate-400 dark:text-slate-500">3</span>
                        </div>

                        <div className="space-y-3">
                            <button
                                onClick={() => navigate('/patient/readings')}
                                className="w-full text-left p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] hover:bg-blue-50/60 dark:hover:bg-[#32353E] transition-all flex items-center gap-3.5 group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#2F7CF6] dark:text-blue-400 flex items-center justify-center flex-shrink-0">
                                    <Activity size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#2F7CF6]" />
                                        Reading due this morning
                                    </div>
                                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">Take your blood pressure</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">Cuff connected · 1 of 2 today</div>
                                </div>
                                <ArrowUpRight size={15} className="text-slate-400 group-hover:text-[#2F7CF6] transition-colors flex-shrink-0" />
                            </button>

                            <button
                                onClick={() => setQuestionsOpen((o) => !o)}
                                className="w-full text-left p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] hover:bg-pink-50/50 dark:hover:bg-[#32353E] transition-all flex items-center gap-3.5 group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-pink-50 dark:bg-pink-500/15 text-pink-600 dark:text-pink-400 flex items-center justify-center flex-shrink-0">
                                    <MessageSquare size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-pink-500" />
                                        Visit on {nextVisitText}
                                    </div>
                                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">Add questions for Dr. Maharana</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">{questions.length} saved · he reads them first</div>
                                </div>
                                <ArrowUpRight size={15} className="text-slate-400 group-hover:text-pink-500 transition-colors flex-shrink-0" />
                            </button>

                            <button
                                onClick={() => navigate('/patient/prescriptions')}
                                className="w-full text-left p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] hover:bg-amber-50/50 dark:hover:bg-[#32353E] transition-all flex items-center gap-3.5 group"
                            >
                                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-[#3B2A1A] text-amber-600 dark:text-[#F4A259] flex items-center justify-center flex-shrink-0">
                                    <Pill size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                        Refill in 6 days
                                    </div>
                                    <div className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">Metformin 1,000 mg</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">
                                        {prescriptions.length > 0 ? `${prescriptions.length} active prescriptions` : 'View prescriptions & QR'}
                                    </div>
                                </div>
                                <ArrowUpRight size={15} className="text-slate-400 group-hover:text-amber-500 transition-colors flex-shrink-0" />
                            </button>
                        </div>

                        {/* Expandable Visit Questions Editor */}
                        <AnimatePresence>
                            {questionsOpen && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1B1C20] space-y-2.5 overflow-hidden"
                                >
                                    {questions.map((q, idx) => (
                                        <div key={idx} className="flex items-start justify-between gap-2 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-[#2A2C32] px-3 py-2 rounded-xl">
                                            <span>{q}</span>
                                            <button onClick={() => removeQuestion(idx)} className="text-slate-400 hover:text-rose-500">
                                                <Trash2 size={13} />
                                            </button>
                                        </div>
                                    ))}
                                    <div className="flex gap-2">
                                        <input
                                            value={newQuestion}
                                            onChange={e => setNewQuestion(e.target.value)}
                                            onKeyDown={e => e.key === 'Enter' && addQuestion()}
                                            placeholder="Type a question for your doctor..."
                                            className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#2A2C32] text-xs text-slate-800 dark:text-white placeholder-slate-400 outline-none"
                                        />
                                        <button
                                            onClick={addQuestion}
                                            className="px-3 py-1.5 rounded-xl bg-[#2F7CF6] text-white text-xs font-semibold flex items-center gap-1"
                                        >
                                            <Plus size={12} /> Add
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </motion.div>
            </div>

            {/* Bottom 3-Column Bento Row: BP Last 7 Days | New Result A1c | Today's Medicines */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {/* 1. Blood pressure, last 7 days */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.08 }}
                    className="card-surface p-6 flex flex-col justify-between"
                >
                    <div>
                        <div className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Blood pressure, last 7 days</div>
                        <div className="flex items-baseline gap-2.5 mt-1.5">
                            <span className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">138/86</span>
                            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">average</span>
                        </div>
                        <div className="mt-2.5">
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#FFF0DF] text-[#C25E12] dark:bg-[#3B2A1A] dark:text-[#F4A259]">
                                <span className="w-1.5 h-1.5 rounded-full bg-[#F97316]" />
                                Above your goal of 130/80
                            </span>
                        </div>

                        {/* 7-Day Daily Strip with Blue Highlight Pill */}
                        <div className="grid grid-cols-7 gap-1.5 mt-6 items-center">
                            {BP_7DAYS.map((d, idx) => {
                                const isHovered = hoveredBpDay === d.day;
                                const align = idx === 0 ? 'left' : idx === BP_7DAYS.length - 1 ? 'right' : 'center';
                                return (
                                    <div
                                        key={d.day}
                                        onMouseEnter={() => setHoveredBpDay(d.day)}
                                        onMouseLeave={() => setHoveredBpDay(null)}
                                        onClick={() => navigate('/patient/readings')}
                                        className={`relative py-2.5 px-1 rounded-2xl text-center cursor-pointer transition-all ${
                                            d.active
                                                ? 'bg-gradient-to-b from-[#3B82F6] to-[#2563EB] text-white shadow-md shadow-blue-500/25'
                                                : isHovered
                                                    ? 'bg-slate-100 dark:bg-[#2A2C32]'
                                                    : 'hover:bg-slate-50 dark:hover:bg-[#2A2C32]/70'
                                        }`}
                                    >
                                        <HoverPopover
                                            open={isHovered}
                                            title={`${d.fullDate}`}
                                            subtitle={`${d.sys}/${d.dia} mmHg · ${d.pulse} bpm`}
                                            detail={d.sys <= 130 ? 'Within 130/80 goal' : `${d.sys - 130} mmHg above systolic goal`}
                                            align={align}
                                        />
                                        <div className={`text-[10px] font-semibold tracking-wider ${d.active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'}`}>
                                            {d.day}
                                        </div>
                                        <div className={`text-xs font-bold mt-1 ${d.active ? 'text-white' : 'text-slate-900 dark:text-white'}`}>
                                            {d.sys}
                                        </div>
                                        <div className={`text-[11px] mt-0.5 ${d.active ? 'text-blue-100' : 'text-slate-400 dark:text-slate-500'}`}>
                                            {d.dia}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <button
                        onClick={() => navigate('/patient/readings')}
                        className="mt-5 text-left text-xs text-slate-500 dark:text-slate-400 hover:text-[#2F7CF6] dark:hover:text-blue-400 transition-colors"
                    >
                        Today 134/84 at 7:56 · from your cuff
                    </button>
                </motion.div>

                {/* 2. New result · A1c */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.12 }}
                    className="card-surface p-6 flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between gap-2">
                            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">New result · A1c</span>
                            <div
                                className="relative"
                                onMouseEnter={() => setHoveredReviewed(true)}
                                onMouseLeave={() => setHoveredReviewed(false)}
                            >
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8EC] text-[#1D7A3C] dark:bg-[#1F3526] dark:text-[#74D680] cursor-default">
                                    <Check size={12} strokeWidth={2.5} />
                                    Reviewed
                                </span>
                                <HoverPopover
                                    open={hoveredReviewed}
                                    title="Clinician Reviewed"
                                    subtitle="Verified by Dr. Siddharth Maharana · Mon 8:10 AM"
                                    detail="Signed & visible in your EHR record"
                                    badge="Verified"
                                    badgeTone="green"
                                    align="right"
                                />
                            </div>
                        </div>

                        <div className="flex items-baseline gap-2.5 mt-1.5">
                            <span className="text-3xl lg:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                                {A1C_METRIC.value}
                            </span>
                            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">average blood sugar</span>
                        </div>

                        {/* Interactive Segmented Range Bar */}
                        <div className="mt-5">
                            <div className="relative h-4 flex items-center gap-1">
                                {A1C_METRIC.segments.map((seg) => (
                                    <div
                                        key={seg.id}
                                        style={{ flex: seg.flex }}
                                        className="relative h-4 flex items-center cursor-pointer group"
                                        onMouseEnter={() => setHoveredSegment(seg.id)}
                                        onMouseLeave={() => setHoveredSegment(null)}
                                    >
                                        <div
                                            className="w-full h-1.5 group-hover:h-2.5 rounded-full transition-all"
                                            style={{ background: seg.color }}
                                        />
                                        <HoverPopover
                                            open={hoveredSegment === seg.id}
                                            title={seg.title}
                                            subtitle={seg.subtitle}
                                            detail={seg.detail}
                                            badge={seg.badge}
                                            badgeTone={seg.badgeTone}
                                            align={seg.align}
                                        />
                                    </div>
                                ))}

                                <div
                                    className="absolute top-0 w-3 h-4 -ml-1.5 flex justify-center cursor-pointer"
                                    style={{ left: `${A1C_METRIC.goalPos}%` }}
                                    onMouseEnter={() => setHoveredMarker('goal')}
                                    onMouseLeave={() => setHoveredMarker(null)}
                                >
                                    <div className="w-0.5 h-4 bg-slate-500 dark:bg-slate-400 rounded-full" />
                                    <HoverPopover
                                        open={hoveredMarker === 'goal'}
                                        title="Personal Goal · 7.0% or below"
                                        subtitle="Set with Dr. Siddharth Maharana"
                                        detail="Target threshold for your care plan"
                                        badge="Goal"
                                        badgeTone="blue"
                                        align="center"
                                    />
                                </div>

                                <div
                                    className="absolute w-5 h-5 -ml-2.5 flex items-center justify-center cursor-pointer"
                                    style={{ left: `${A1C_METRIC.currentPos}%` }}
                                    onMouseEnter={() => setHoveredMarker('current')}
                                    onMouseLeave={() => setHoveredMarker(null)}
                                >
                                    <div className="w-3.5 h-3.5 rounded-full bg-slate-900 dark:bg-white ring-4 ring-white dark:ring-[#222429] shadow hover:scale-125 transition-transform" />
                                    <HoverPopover
                                        open={hoveredMarker === 'current'}
                                        title="Latest Reading · 8.4%"
                                        subtitle="Fri 13 Nov · MediSync Lab"
                                        detail="1.4% above 7.0% target (eAG ~194 mg/dL)"
                                        badge="Above goal"
                                        badgeTone="amber"
                                        align="right"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                                <span>Lab range under 5.7</span>
                                <span>Goal 7.0</span>
                                <span className="font-semibold text-slate-900 dark:text-white">You 8.4</span>
                            </div>
                        </div>

                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-4">
                            Up from 7.6% in May. Dr. Maharana added a note.
                        </p>
                    </div>
                </motion.div>

                {/* 3. Today's medicines (highlighted cobalt-blue card) */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.16 }}
                    className="card-clinical-blue p-6 text-white flex flex-col justify-between md:col-span-2 xl:col-span-1"
                >
                    <div>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-sm font-semibold text-blue-100">Today&apos;s medicines</h3>
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-white">
                                {takenCount} of {medicines.length} taken
                            </span>
                        </div>

                        <div className="space-y-2">
                            {medicines.map((med) => (
                                <button
                                    key={med.id}
                                    onClick={() => toggleMedicine(med.id)}
                                    className="w-full text-left flex items-center justify-between gap-3 px-2.5 py-2 -mx-2.5 rounded-2xl hover:bg-white/10 transition-colors group"
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className={`w-9 h-9 rounded-full ${med.iconBg} ${med.iconColor} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                                            <Pill size={15} />
                                        </div>
                                        <div className="min-w-0">
                                            <div className={`text-sm font-semibold truncate transition-colors ${
                                                med.taken ? 'text-blue-100/75 line-through' : 'text-white'
                                            }`}>
                                                {med.name}
                                            </div>
                                            <div className="text-xs text-blue-100/85 truncate">{med.schedule}</div>
                                        </div>
                                    </div>

                                    {med.tag && !med.taken ? (
                                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 text-[11px] font-semibold flex-shrink-0 shadow-sm">
                                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                                            {med.tag}
                                        </span>
                                    ) : (
                                        <div
                                            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
                                                med.taken
                                                    ? 'bg-emerald-500 text-white shadow-sm'
                                                    : 'border-2 border-white/40 group-hover:border-white'
                                            }`}
                                        >
                                            {med.taken && <Check size={13} strokeWidth={3} />}
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Permanent Detailed A1c Breakdown (History Chart + About This Test + When To Call Today) */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-1 xl:grid-cols-12 gap-5"
            >
                <div className="xl:col-span-6 card-surface p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">A1c History</h3>
                            <span className="text-[11px] text-slate-400 dark:text-slate-500">Hover any bar for lab details</span>
                        </div>
                        <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#1A1B20]">
                            {[
                                { id: '2y', label: '2 years' },
                                { id: 'all', label: 'All' },
                            ].map((t) => (
                                <button
                                    key={t.id}
                                    onClick={() => setHistoryRange(t.id)}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        historyRange === t.id
                                            ? 'bg-white dark:bg-[#2C2E35] text-slate-900 dark:text-white shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>

                            <div className="grid gap-3 items-end h-40 pt-8" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
                                {bars.map((bar, idx) => {
                                    const pct = Math.max(24, Math.round(((bar.value - minVal) / (maxVal - minVal || 1)) * 100));
                                    const isHovered = hoveredBar === bar.label;
                                    const align = idx === 0 ? 'left' : idx === bars.length - 1 ? 'right' : 'center';
                                    return (
                                        <div
                                            key={bar.label}
                                            onMouseEnter={() => setHoveredBar(bar.label)}
                                            onMouseLeave={() => setHoveredBar(null)}
                                            className="relative flex flex-col items-center h-full justify-end cursor-pointer"
                                        >
                                            <HoverPopover
                                                open={isHovered}
                                                title={`${bar.fullDate} · ${bar.value}%`}
                                                subtitle={bar.recorded}
                                                detail={bar.deltaText}
                                                align={align}
                                            />
                                            <span className={`text-[11px] mb-1.5 font-semibold ${isHovered || bar.active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'}`}>
                                                {bar.value}
                                            </span>
                                            <div
                                                style={{ height: `${pct}%` }}
                                                className={`w-full rounded-xl transition-all ${
                                                    bar.active
                                                        ? 'bg-[#FBB04A]'
                                                        : isHovered
                                                            ? 'bg-[#CBD5E1] dark:bg-[#43464F]'
                                                            : 'bg-[#E6EBF1] dark:bg-[#34363D]'
                                                }`}
                                            />
                                            <span className={`text-[11px] mt-2 ${isHovered || bar.active ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'}`}>
                                                {bar.label}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="xl:col-span-3 card-surface p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <h3 className="text-base font-bold text-slate-900 dark:text-white">About this test</h3>
                                    <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-[#2A2C32] text-slate-600 dark:text-slate-300">
                                        General info
                                    </span>
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                                    {ABOUT_TEXT[explainMode]}
                                </p>
                                {showSources && (
                                    <div className="mt-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#2A2C32] text-xs text-slate-600 dark:text-slate-300 space-y-1">
                                        <div className="font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                                            <BookOpen size={12} className="text-[#2F7CF6]" /> Clinical References
                                        </div>
                                        <div>1. ADA Standards of Care</div>
                                        <div>2. NIDDK — The A1C Test</div>
                                    </div>
                                )}
                            </div>
                            <div className="flex items-center justify-between gap-2 mt-4 pt-3">
                                <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#1A1B20]">
                                    {['Simple', 'Detailed'].map((mode) => (
                                        <button
                                            key={mode}
                                            onClick={() => setExplainMode(mode)}
                                            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                                explainMode === mode
                                                    ? 'bg-white dark:bg-[#2C2E35] text-slate-900 dark:text-white shadow-sm'
                                                    : 'text-slate-500 dark:text-slate-400'
                                            }`}
                                        >
                                            {mode}
                                        </button>
                                    ))}
                                </div>
                                <button onClick={() => setShowSources(s => !s)} className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2F7CF6]">
                                    Sources (2)
                                </button>
                            </div>
                        </div>

                        <div className="xl:col-span-3 card-surface p-6 flex flex-col justify-between">
                            <div>
                                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-3">When to call today</h3>
                                <div className="p-4 rounded-2xl bg-[#FDF0EE] dark:bg-[#332524]">
                                    <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                                        <Phone size={14} className="text-rose-600 dark:text-rose-300" />
                                        <span>Call (614) 555-0142 today</span>
                                    </div>
                                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed mt-2">
                                        If your home sugar stays above 300 mg/dL, or if you are very thirsty and passing a lot of urine.
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center justify-between mt-4 pt-3">
                                <span className="text-xs text-slate-500 dark:text-slate-400">
                                    {clarityVote ? 'Thanks!' : 'Was this clear?'}
                                </span>
                                <div className="flex items-center gap-1.5">
                                    {['Yes', 'No'].map((opt) => (
                                        <button
                                            key={opt}
                                            onClick={() => setClarityVote(opt)}
                                            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                                clarityVote === opt
                                                    ? 'bg-[#2F7CF6] text-white'
                                                    : 'bg-slate-100 dark:bg-[#2A2C32] text-slate-700 dark:text-slate-200'
                                            }`}
                                        >
                                            {opt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </motion.div>
        </div>
    );
}
