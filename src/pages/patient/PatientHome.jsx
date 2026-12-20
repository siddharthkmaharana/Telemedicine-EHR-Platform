import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
    ArrowLeft,
    Check,
    Sparkles,
    MessageSquare,
    Pill,
    ClipboardList,
    Phone,
    Heart,
    AlertTriangle,
    Calendar,
    Plus,
    Trash2,
    BookOpen,
    Download,
    Activity,
} from 'lucide-react';
import AppointmentCard from '@/components/medisync/AppointmentCard';
import EmptyState from '@/components/medisync/EmptyState';
import SkeletonCard from '@/components/medisync/SkeletonCard';
import { useNavigate, useOutletContext } from 'react-router-dom';
import apiClient from '@/lib/api';

const METRICS = {
    a1c: {
        id: 'a1c',
        title: 'A1c result',
        meta: 'Fri 13 Nov · MediSync Lab · ordered by Dr. Siddharth Maharana',
        subtitle: 'A1c · average blood sugar over about 3 months',
        value: '8.4%',
        numeric: 8.4,
        delta: 'up from 7.6% in May',
        status: 'Reviewed',
        goalStatus: 'Above goal',
        goalTone: 'amber',
        rangeMin: 4.5,
        rangeMax: 9.5,
        goalPos: 48,
        currentPos: 78,
        labels: ['Lab range under 5.7', 'Your goal 7.0 or below', 'You 8.4'],
        historyTwoYears: [
            { label: 'May 24', value: 6.8 },
            { label: 'Nov 24', value: 7.0 },
            { label: 'May 25', value: 6.9 },
            { label: 'Nov 25', value: 7.2 },
            { label: 'May 26', value: 7.6 },
            { label: 'Nov 26', value: 8.4, active: true },
        ],
        historyAll: [
            { label: 'May 23', value: 6.4 },
            { label: 'Nov 23', value: 6.6 },
            { label: 'May 24', value: 6.8 },
            { label: 'Nov 24', value: 7.0 },
            { label: 'May 25', value: 6.9 },
            { label: 'Nov 25', value: 7.2 },
            { label: 'May 26', value: 7.6 },
            { label: 'Nov 26', value: 8.4, active: true },
        ],
    },
    bp: {
        id: 'bp',
        title: 'Blood pressure',
        meta: 'Recent clinic & home reading · reviewed by Dr. Siddharth Maharana',
        subtitle: 'Systolic blood pressure · arterial pressure during heartbeat',
        value: '120/80',
        numeric: 120,
        delta: 'steady from 122/80 last month',
        status: 'Reviewed',
        goalStatus: 'In target',
        goalTone: 'green',
        goalPos: 55,
        currentPos: 42,
        labels: ['Normal under 120', 'Target under 130/80', 'You 120/80'],
        historyTwoYears: [
            { label: 'Jun', value: 128 },
            { label: 'Jul', value: 126 },
            { label: 'Aug', value: 124 },
            { label: 'Sep', value: 123 },
            { label: 'Oct', value: 122 },
            { label: 'Nov', value: 120, active: true },
        ],
        historyAll: [
            { label: 'Mar', value: 132 },
            { label: 'Apr', value: 130 },
            { label: 'May', value: 129 },
            { label: 'Jun', value: 128 },
            { label: 'Aug', value: 124 },
            { label: 'Oct', value: 122 },
            { label: 'Nov', value: 120, active: true },
        ],
    },
};

const ABOUT_TEXT = {
    Simple: 'A1c measures how much sugar is attached to your red blood cells. Because these cells live about 3 months, it shows your average, not one day.',
    Detailed: 'Hemoglobin A1c (HbA1c) reflects glycated hemoglobin across the 90–120 day lifespan of erythrocytes. An A1c of 8.4% corresponds to an estimated average glucose (eAG) near 194 mg/dL; clinical guidelines typically target ≤ 7.0% for most adults.',
    'Español': 'La prueba A1c mide cuánta azúcar está adherida a sus glóbulos rojos. Como estas células viven unos 3 meses, muestra su promedio, no solo un día.',
};

export default function PatientHome() {
    const [appointments, setAppointments] = useState([]);
    const [prescriptions, setPrescriptions] = useState([]);
    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeMetricKey, setActiveMetricKey] = useState('a1c');
    const [showAllResults, setShowAllResults] = useState(false);
    const [historyRange, setHistoryRange] = useState('2y');
    const [explainMode, setExplainMode] = useState('Simple');
    const [showSources, setShowSources] = useState(false);
    const [clarityVote, setClarityVote] = useState(null);
    const [questionsOpen, setQuestionsOpen] = useState(false);
    const [newQuestion, setNewQuestion] = useState('');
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
                setAppointments(apptsRes.data || []);
                setPrescriptions(rxsRes.data || []);
                setPatient(patientsRes.data || null);
            } catch (err) {
                console.error('Failed to fetch patient data', err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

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

    const downloadPrescription = async (rx) => {
        try {
            const response = await apiClient.get(`/prescriptions/${rx._id}/download`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `prescription_${rx._id}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (err) {
            console.error('Download failed', err);
        }
    };

    const upcoming = appointments.filter(a => ['confirmed', 'approved', 'pending'].includes(a.status)).slice(0, 3);
    const recentRx = prescriptions.slice(0, 2);
    const metric = METRICS[activeMetricKey];
    const bars = historyRange === '2y' ? metric.historyTwoYears : metric.historyAll;
    const maxVal = Math.max(...bars.map(b => b.value)) * 1.12;
    const minVal = Math.min(...bars.map(b => b.value)) * 0.85;

    const latestRx = recentRx[0];
    const nextVisitText = upcoming[0]?.startTime
        ? new Date(upcoming[0].startTime).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })
        : '4 Dec';

    return (
        <div className="space-y-6">
            {/* Page Header matching Photo 2 */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-[28px] font-bold text-slate-900 tracking-tight">
                        {showAllResults ? 'All lab results & vitals' : metric.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 mt-0.5">{metric.meta}</p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => setShowAllResults(v => !v)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200/90 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm transition-all"
                    >
                        <ArrowLeft size={13} />
                        {showAllResults ? 'Back to A1c result' : 'All results'}
                    </button>
                    <button
                        onClick={() => navigate('/patient/book')}
                        className="px-4 py-2 rounded-full bg-[#2F7CF6] text-white text-xs font-semibold hover:bg-blue-600 shadow-sm transition-all"
                    >
                        + Book Visit
                    </button>
                </div>
            </div>

            {/* Optional All Results Quick Overview Strip */}
            {showAllResults && (
                <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
                >
                    {[
                        { key: 'a1c', name: 'Hemoglobin A1c', val: '8.4%', badge: 'Above goal', tone: 'amber' },
                        { key: 'bp', name: 'Blood Pressure', val: patient?.last_vitals_bp || '120/80', badge: 'In target', tone: 'green' },
                        { key: 'a1c', name: 'Resting Pulse', val: patient?.last_vitals_pulse || '72 bpm', badge: 'Normal', tone: 'green' },
                        { key: 'bp', name: 'Body Weight', val: patient?.last_vitals_weight || '70 kg', badge: 'Logged', tone: 'blue' },
                    ].map((item, idx) => (
                        <button
                            key={idx}
                            onClick={() => {
                                setActiveMetricKey(item.key);
                                setShowAllResults(false);
                            }}
                            className="card-surface p-4 text-left hover:border-blue-300 transition-all"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-slate-500">{item.name}</span>
                                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                    item.tone === 'amber'
                                        ? 'bg-orange-50 text-orange-700'
                                        : item.tone === 'green'
                                            ? 'bg-emerald-50 text-emerald-700'
                                            : 'bg-blue-50 text-blue-700'
                                }`}>
                                    {item.badge}
                                </span>
                            </div>
                            <div className="text-2xl font-bold text-slate-900">{item.val}</div>
                        </button>
                    ))}
                </motion.div>
            )}

            {/* Top Hero Bento Grid: Result Card (8 cols) + Doctor Blue Summary Card (4 cols) */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left 8 cols: Metric, Range Indicator & History Bar Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="xl:col-span-8 card-surface p-6 lg:p-7 flex flex-col justify-between"
                >
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs sm:text-sm text-slate-500">{metric.subtitle}</span>
                            <div className="flex items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8EC] text-[#1D7A3C]">
                                    <Check size={12} strokeWidth={2.5} />
                                    {metric.status}
                                </span>
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                                    metric.goalTone === 'amber'
                                        ? 'bg-[#FFF0DF] text-[#C25E12]'
                                        : 'bg-[#E8F8EC] text-[#1D7A3C]'
                                }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${metric.goalTone === 'amber' ? 'bg-[#F97316]' : 'bg-[#22C55E]'}`} />
                                    {metric.goalStatus}
                                </span>
                            </div>
                        </div>

                        {/* Metric Big Value + Switcher */}
                        <div className="flex flex-wrap items-baseline justify-between gap-4 mt-3">
                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-bold tracking-tight text-slate-900">{metric.value}</span>
                                <span className="text-sm text-slate-500">{metric.delta}</span>
                            </div>

                            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100">
                                {['a1c', 'bp'].map((k) => (
                                    <button
                                        key={k}
                                        onClick={() => setActiveMetricKey(k)}
                                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                            activeMetricKey === k
                                                ? 'bg-white text-slate-900 shadow-sm'
                                                : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                    >
                                        {k === 'a1c' ? 'A1c' : 'BP'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Segmented Clinical Range Bar */}
                        <div className="mt-6">
                            <div className="relative h-2.5 flex items-center gap-1">
                                <div className="h-1.5 flex-[1.2] rounded-full bg-[#7CD47F]" />
                                <div className="h-1.5 flex-[1.5] rounded-full bg-[#F2AE52]" />
                                <div className="h-1.5 flex-[1.8] rounded-full bg-[#F18B7E]" />
                                {/* Goal tick */}
                                <div
                                    className="absolute top-[-3px] w-0.5 h-4 bg-slate-400 rounded-full"
                                    style={{ left: `${metric.goalPos}%` }}
                                    title="Your goal"
                                />
                                {/* Current dot */}
                                <div
                                    className="absolute w-3.5 h-3.5 rounded-full bg-slate-900 ring-4 ring-white shadow"
                                    style={{ left: `calc(${metric.currentPos}% - 7px)` }}
                                    title={`Current: ${metric.value}`}
                                />
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2.5">
                                <span>{metric.labels[0]}</span>
                                <span>{metric.labels[1]}</span>
                                <span className="font-semibold text-slate-900">{metric.labels[2]}</span>
                            </div>
                        </div>
                    </div>

                    {/* History Bar Chart */}
                    <div className="mt-8 pt-4 border-t border-slate-100">
                        <div className="flex items-center justify-between mb-5">
                            <h2 className="text-sm font-semibold text-slate-900">History</h2>
                            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100">
                                {[
                                    { id: '2y', label: '2 years' },
                                    { id: 'all', label: 'All' },
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        onClick={() => setHistoryRange(t.id)}
                                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                            historyRange === t.id
                                                ? 'bg-white text-slate-900 shadow-sm'
                                                : 'text-slate-500 hover:text-slate-800'
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid gap-3 items-end h-36 pt-6" style={{ gridTemplateColumns: `repeat(${bars.length}, minmax(0, 1fr))` }}>
                            {bars.map((bar) => {
                                const pct = Math.max(24, Math.round(((bar.value - minVal) / (maxVal - minVal || 1)) * 100));
                                return (
                                    <div key={bar.label} className="flex flex-col items-center h-full justify-end group">
                                        <span className={`text-[11px] mb-1.5 font-semibold ${bar.active ? 'text-slate-900' : 'text-slate-500'}`}>
                                            {bar.value}
                                        </span>
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${pct}%` }}
                                            transition={{ duration: 0.45, ease: 'easeOut' }}
                                            className={`w-full rounded-xl transition-colors ${
                                                bar.active
                                                    ? 'bg-[#FBB04A] shadow-sm shadow-amber-400/30'
                                                    : 'bg-[#E6EBF1] group-hover:bg-slate-300/80'
                                            }`}
                                        />
                                        <span className={`text-[11px] mt-2 ${bar.active ? 'font-semibold text-slate-900' : 'text-slate-400'}`}>
                                            {bar.label}
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </motion.div>

                {/* Right 4 cols: Cobalt-Blue Doctor Summary Card */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 }}
                    className="xl:col-span-4 card-clinical-blue p-6 lg:p-7 text-white flex flex-col justify-between"
                >
                    <div>
                        <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-100">
                            <span className="w-2 h-2 rounded-full bg-blue-200" />
                            <span>What Dr. Maharana says · Mon 8:10</span>
                        </div>

                        <h2 className="text-[22px] leading-[1.32] font-semibold text-white mt-4">
                            Your A1c went up from 7.6% to 8.4%, so your blood sugar has been higher on average since May.
                        </h2>

                        <p className="text-sm leading-relaxed text-blue-100 mt-4">
                            Keep taking your prescribed medication twice a day, and at your visit on {nextVisitText} we&apos;ll look at your morning readings and meals together.
                        </p>
                    </div>

                    <div className="mt-6 pt-5 border-t border-white/15 space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-full bg-white/20 border border-white/30 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                                SM
                            </div>
                            <div className="min-w-0">
                                <div className="text-xs font-semibold text-white truncate">
                                    Reviewed and sent by Dr. Siddharth Maharana
                                </div>
                                <div className="text-[11px] text-blue-100 flex items-center gap-1 mt-0.5">
                                    <Sparkles size={11} />
                                    <span>Drafted with AI from your record</span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <button
                                onClick={() => openAssistant('Why did my A1c go up from 7.6% to 8.4%?')}
                                className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-full bg-white text-slate-900 text-xs font-semibold hover:bg-blue-50 shadow-sm transition-all"
                            >
                                <Sparkles size={13} className="text-[#2F7CF6]" />
                                Ask about this result
                            </button>
                            <button
                                onClick={() => openMessages()}
                                className="flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-all"
                            >
                                <MessageSquare size={13} />
                                Message
                            </button>
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Bottom 3-Column Bento Row (Photo 2): About this test | What to do now | When to call today */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {/* 1. About this test */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card-surface p-6 flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                            <h3 className="text-base font-bold text-slate-900">About this test</h3>
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600">
                                General information
                            </span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {ABOUT_TEXT[explainMode]}
                        </p>
                        {showSources && (
                            <div className="mt-3 p-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 space-y-1">
                                <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                                    <BookOpen size={12} className="text-[#2F7CF6]" /> Clinical References
                                </div>
                                <div>1. ADA Standards of Care — Glycemic Targets (A1c)</div>
                                <div>2. NIDDK — The A1C Test &amp; Diabetes</div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-slate-100">
                        <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100">
                            {['Simple', 'Detailed', 'Español'].map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => setExplainMode(mode)}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        explainMode === mode
                                            ? 'bg-white text-slate-900 shadow-sm'
                                            : 'text-slate-500 hover:text-slate-800'
                                    }`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowSources(s => !s)}
                            className="text-xs font-semibold text-slate-600 hover:text-[#2F7CF6] transition-colors"
                        >
                            Sources (2)
                        </button>
                    </div>
                </motion.div>

                {/* 2. What to do now */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.14 }}
                    className="card-surface p-6 flex flex-col justify-between"
                >
                    <div>
                        <h3 className="text-base font-bold text-slate-900 mb-4">What to do now</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => navigate('/patient/prescriptions')}
                                className="w-full text-left p-3.5 rounded-2xl bg-[#F8FAFC] hover:bg-blue-50/50 border border-slate-100 hover:border-blue-200 transition-all flex items-center gap-3.5"
                            >
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#2F7CF6] flex items-center justify-center flex-shrink-0">
                                    <Pill size={17} />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-sm font-semibold text-slate-900 truncate">
                                        {latestRx?.medications?.[0]?.drugName
                                            ? `Keep taking ${latestRx.medications[0].drugName} ${latestRx.medications[0].dosage || ''}`
                                            : 'Keep taking metformin 1,000 mg'}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                                        {latestRx?.medications?.[0]?.frequency || 'Twice a day, with breakfast and dinner'}
                                    </div>
                                </div>
                            </button>

                            <button
                                onClick={() => setQuestionsOpen(o => !o)}
                                className="w-full text-left p-3.5 rounded-2xl bg-[#F8FAFC] hover:bg-pink-50/40 border border-slate-100 hover:border-pink-200 transition-all flex items-center gap-3.5"
                            >
                                <div className="w-10 h-10 rounded-xl bg-pink-50 text-pink-600 flex items-center justify-center flex-shrink-0">
                                    <ClipboardList size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-sm font-semibold text-slate-900">
                                        Add your questions for {nextVisitText}
                                    </div>
                                    <div className="text-xs text-slate-500 mt-0.5">
                                        {questions.length} saved · Dr. Maharana reads them first
                                    </div>
                                </div>
                            </button>

                            {questionsOpen && (
                                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2.5">
                                    {questions.map((q, idx) => (
                                        <div key={idx} className="flex items-start justify-between gap-2 text-xs text-slate-700 bg-white px-3 py-2 rounded-xl border border-slate-100">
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
                                            className="flex-1 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 outline-none"
                                        />
                                        <button
                                            onClick={addQuestion}
                                            className="px-3 py-1.5 rounded-xl bg-[#2F7CF6] text-white text-xs font-semibold flex items-center gap-1"
                                        >
                                            <Plus size={12} /> Add
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* 3. When to call today */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                    className="card-surface p-6 flex flex-col justify-between md:col-span-2 xl:col-span-1"
                >
                    <div>
                        <h3 className="text-base font-bold text-slate-900 mb-4">When to call today</h3>
                        <div className="p-4 rounded-2xl bg-[#FDF0EE] border border-rose-100">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                                <Phone size={15} className="text-rose-600" />
                                <span>Call (614) 555-0142 today</span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-2">
                                If your home sugar stays above 300 mg/dL, or if you are very thirsty and passing a lot of urine.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-100">
                        <span className="text-xs text-slate-500">
                            {clarityVote ? 'Thanks for your feedback!' : 'Was this clear?'}
                        </span>
                        <div className="flex items-center gap-1.5">
                            {['Yes', 'No'].map((opt) => (
                                <button
                                    key={opt}
                                    onClick={() => setClarityVote(opt)}
                                    className={`px-3.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                                        clarityVote === opt
                                            ? 'bg-[#2F7CF6] text-white border-[#2F7CF6]'
                                            : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Live MediSync EHR Section: Upcoming Appointments, Prescriptions & Patient Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 space-y-5">
                    {/* Upcoming Appointments */}
                    <div className="card-surface p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-bold text-slate-900">Plan and upcoming visits</h2>
                            <button
                                onClick={() => navigate('/patient/book')}
                                className="text-xs font-semibold text-[#2F7CF6] hover:underline"
                            >
                                + Book Appointment
                            </button>
                        </div>
                        {loading ? (
                            <div className="space-y-3">{[1, 2].map(i => <SkeletonCard key={i} />)}</div>
                        ) : upcoming.length === 0 ? (
                            <EmptyState
                                icon={Calendar}
                                title="No Upcoming Appointments"
                                message="Book a video or clinic consultation with a MediSync specialist."
                                color="blue"
                                action={() => navigate('/patient/book')}
                                actionLabel="Book Now"
                            />
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {upcoming.map((appt, i) => (
                                    <AppointmentCard
                                        key={appt._id}
                                        appointment={appt}
                                        index={i}
                                        perspective="patient"
                                        onJoin={() => navigate('/patient/video')}
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Recent Prescriptions */}
                    <div className="card-surface p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-bold text-slate-900">Active medicines &amp; prescriptions</h2>
                            <button
                                onClick={() => navigate('/patient/prescriptions')}
                                className="text-xs font-semibold text-[#2F7CF6] hover:underline"
                            >
                                View All
                            </button>
                        </div>
                        {recentRx.length === 0 && !loading ? (
                            <EmptyState
                                icon={Pill}
                                title="No Prescriptions Yet"
                                message="Verified digital prescriptions issued after visits appear here."
                                color="blue"
                            />
                        ) : (
                            <div className="space-y-2.5">
                                {recentRx.map((rx, i) => (
                                    <motion.div
                                        key={rx._id}
                                        initial={{ opacity: 0, x: -8 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.06 }}
                                        className="p-4 rounded-2xl bg-[#F8FAFC] border border-slate-100 flex items-center justify-between gap-3"
                                    >
                                        <div>
                                            <div className="text-sm font-semibold text-slate-900">
                                                {rx.diagnosisSummary || rx.diagnosis_summary || 'General Prescription'}
                                            </div>
                                            <div className="text-xs text-slate-500 mt-0.5">
                                                Dr. {rx.doctorId?.userId?.firstName} {rx.doctorId?.userId?.lastName} · {new Date(rx.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => downloadPrescription(rx)}
                                            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full font-semibold bg-white border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-[#2F7CF6] transition-all shadow-sm"
                                        >
                                            <Download size={12} /> PDF
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Live Health Summary & Vitals */}
                <div className="card-surface p-6 h-fit">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold text-slate-900">Health Summary</h2>
                        <button
                            onClick={() => navigate('/patient/readings')}
                            className="text-xs font-semibold text-[#2F7CF6] hover:underline flex items-center gap-1"
                        >
                            <Activity size={12} /> Log Reading
                        </button>
                    </div>
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-rose-50/70 border border-rose-100">
                            <Heart size={16} className="text-rose-500" />
                            <div>
                                <div className="text-[11px] text-slate-500 font-medium">Blood Group</div>
                                <div className="text-sm font-bold text-slate-900">{patient?.bloodGroup || patient?.blood_group || 'O+'}</div>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-amber-50/70 border border-amber-100">
                            <AlertTriangle size={16} className="text-amber-500" />
                            <div>
                                <div className="text-[11px] text-slate-500 font-medium">Allergies</div>
                                <div className="text-sm font-bold text-slate-900">
                                    {patient?.allergies?.join(', ') || 'Penicillin'}
                                </div>
                            </div>
                        </div>
                        <div className="pt-2">
                            <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2.5">Last Vitals</div>
                            <div className="grid grid-cols-2 gap-2.5">
                                {[
                                    { label: 'BP', value: patient?.last_vitals_bp || '120/80' },
                                    { label: 'Pulse', value: patient?.last_vitals_pulse || '72 bpm' },
                                    { label: 'Temp', value: patient?.last_vitals_temp || '98.6°F' },
                                    { label: 'Weight', value: patient?.last_vitals_weight || '70 kg' },
                                ].map(v => (
                                    <div key={v.label} className="p-3 rounded-2xl bg-[#F8FAFC] border border-slate-100 text-center">
                                        <div className="text-base font-bold text-[#2F7CF6]">{v.value}</div>
                                        <div className="text-[11px] text-slate-500 mt-0.5">{v.label}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
