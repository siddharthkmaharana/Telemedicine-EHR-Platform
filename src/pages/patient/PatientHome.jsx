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
import HoverPopover from '@/components/medisync/HoverPopover';
import { useNavigate, useOutletContext } from 'react-router-dom';
import apiClient from '@/lib/api';

const METRICS = {
    a1c: {
        id: 'a1c',
        title: 'A1c result',
        meta: 'Fri 13 Nov · MediSync Lab · ordered by Dr. Siddharth Maharana',
        subtitle: 'A1c · average blood sugar over about 3 months',
        value: '8.4%',
        unit: '%',
        numeric: 8.4,
        delta: 'up from 7.6% in May',
        status: 'Reviewed',
        reviewDetail: 'Verified by Dr. Siddharth Maharana · Mon 8:10 AM',
        goalStatus: 'Above goal',
        goalDetail: '1.4% above your 7.0% personal target (eAG ~194 mg/dL)',
        goalTone: 'amber',
        goalPos: 48,
        currentPos: 78,
        labels: ['Lab range under 5.7', 'Your goal 7.0 or below', 'You 8.4'],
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
            { label: 'May 24', fullDate: 'May 2024', value: 6.8, recorded: 'Tue 14 May · MediSync Lab', deltaText: 'Within 7.0% goal', tone: 'green' },
            { label: 'Nov 24', fullDate: 'Nov 2024', value: 7.0, recorded: 'Thu 14 Nov · MediSync Lab', deltaText: 'Up 0.2 since May · At goal', tone: 'blue' },
            { label: 'May 25', fullDate: 'May 2025', value: 6.9, recorded: 'Mon 12 May · MediSync Lab', deltaText: 'Down 0.1 since Nov · At goal', tone: 'green' },
            { label: 'Nov 25', fullDate: 'Nov 2025', value: 7.2, recorded: 'Wed 12 Nov · MediSync Lab', deltaText: 'Up 0.3 since May · Slightly high', tone: 'amber' },
            { label: 'May 26', fullDate: 'May 2026', value: 7.6, recorded: 'Tue 12 May · MediSync Lab', deltaText: 'Up 0.4 since Nov · Above goal', tone: 'amber' },
            { label: 'Nov 26', fullDate: 'Nov 2026', value: 8.4, recorded: 'Fri 13 Nov · MediSync Lab', deltaText: 'Up 0.8 since May · eAG ~194 mg/dL', tone: 'amber', active: true },
        ],
        historyAll: [
            { label: 'May 23', fullDate: 'May 2023', value: 6.4, recorded: 'Fri 12 May · Clinic Lab', deltaText: 'Baseline reading · On target', tone: 'green' },
            { label: 'Nov 23', fullDate: 'Nov 2023', value: 6.6, recorded: 'Mon 13 Nov · Clinic Lab', deltaText: 'Up 0.2 since May', tone: 'green' },
            { label: 'May 24', fullDate: 'May 2024', value: 6.8, recorded: 'Tue 14 May · MediSync Lab', deltaText: 'Up 0.2 since Nov', tone: 'green' },
            { label: 'Nov 24', fullDate: 'Nov 2024', value: 7.0, recorded: 'Thu 14 Nov · MediSync Lab', deltaText: 'Up 0.2 since May · At goal', tone: 'blue' },
            { label: 'May 25', fullDate: 'May 2025', value: 6.9, recorded: 'Mon 12 May · MediSync Lab', deltaText: 'Down 0.1 since Nov', tone: 'green' },
            { label: 'Nov 25', fullDate: 'Nov 2025', value: 7.2, recorded: 'Wed 12 Nov · MediSync Lab', deltaText: 'Up 0.3 since May', tone: 'amber' },
            { label: 'May 26', fullDate: 'May 2026', value: 7.6, recorded: 'Tue 12 May · MediSync Lab', deltaText: 'Up 0.4 since Nov', tone: 'amber' },
            { label: 'Nov 26', fullDate: 'Nov 2026', value: 8.4, recorded: 'Fri 13 Nov · MediSync Lab', deltaText: 'Up 0.8 since May · eAG ~194 mg/dL', tone: 'amber', active: true },
        ],
    },
    bp: {
        id: 'bp',
        title: 'Blood pressure',
        meta: 'Recent clinic & home reading · reviewed by Dr. Siddharth Maharana',
        subtitle: 'Systolic blood pressure · arterial pressure during heartbeat',
        value: '120/80',
        unit: ' mmHg',
        numeric: 120,
        delta: 'steady from 122/80 last month',
        status: 'Reviewed',
        reviewDetail: 'Verified by Dr. Siddharth Maharana · Clinic check',
        goalStatus: 'In target',
        goalDetail: 'Within recommended < 130/80 mmHg target',
        goalTone: 'green',
        goalPos: 55,
        currentPos: 42,
        labels: ['Normal under 120', 'Target under 130/80', 'You 120/80'],
        segments: [
            {
                id: 'normal',
                title: 'Optimal · Under 120/80',
                subtitle: 'Healthy resting blood pressure',
                detail: 'Current reading: 120/80 mmHg',
                badge: 'Optimal',
                badgeTone: 'green',
                flex: 1.4,
                color: '#7CD47F',
                align: 'left',
            },
            {
                id: 'goal',
                title: 'Goal Zone · 120–129 / 80',
                subtitle: 'Target under 130/80 mmHg',
                detail: 'Keep monitoring 2–3x weekly',
                badge: 'In target',
                badgeTone: 'blue',
                flex: 1.4,
                color: '#F2AE52',
                align: 'center',
            },
            {
                id: 'high',
                title: 'Elevated · 130/80 or higher',
                subtitle: 'Requires clinician review',
                detail: 'Contact clinic if consistently > 140/90',
                badge: 'Watch',
                badgeTone: 'amber',
                flex: 1.6,
                color: '#F18B7E',
                align: 'right',
            },
        ],
        historyTwoYears: [
            { label: 'Jun', fullDate: 'Jun 2026', value: 128, recorded: '128/84 mmHg · Home cuff', deltaText: 'Down 2 mmHg from May', tone: 'blue' },
            { label: 'Jul', fullDate: 'Jul 2026', value: 126, recorded: '126/82 mmHg · Home cuff', deltaText: 'Down 2 mmHg since Jun', tone: 'blue' },
            { label: 'Aug', fullDate: 'Aug 2026', value: 124, recorded: '124/82 mmHg · Clinic check', deltaText: 'Down 2 mmHg since Jul', tone: 'green' },
            { label: 'Sep', fullDate: 'Sep 2026', value: 123, recorded: '123/80 mmHg · Home cuff', deltaText: 'Down 1 mmHg since Aug', tone: 'green' },
            { label: 'Oct', fullDate: 'Oct 2026', value: 122, recorded: '122/80 mmHg · Home cuff', deltaText: 'Down 1 mmHg since Sep', tone: 'green' },
            { label: 'Nov', fullDate: 'Nov 2026', value: 120, recorded: '120/80 mmHg · MediSync Clinic', deltaText: 'Down 2 since Oct · In target', tone: 'green', active: true },
        ],
        historyAll: [
            { label: 'Mar', fullDate: 'Mar 2026', value: 132, recorded: '132/86 mmHg · Clinic check', deltaText: 'Baseline reading', tone: 'amber' },
            { label: 'Apr', fullDate: 'Apr 2026', value: 130, recorded: '130/84 mmHg · Home cuff', deltaText: 'Down 2 mmHg since Mar', tone: 'amber' },
            { label: 'May', fullDate: 'May 2026', value: 129, recorded: '129/84 mmHg · Home cuff', deltaText: 'Down 1 mmHg since Apr', tone: 'blue' },
            { label: 'Jun', fullDate: 'Jun 2026', value: 128, recorded: '128/84 mmHg · Home cuff', deltaText: 'Down 1 mmHg since May', tone: 'blue' },
            { label: 'Aug', fullDate: 'Aug 2026', value: 124, recorded: '124/82 mmHg · Clinic check', deltaText: 'Down 4 mmHg since Jun', tone: 'green' },
            { label: 'Oct', fullDate: 'Oct 2026', value: 122, recorded: '122/80 mmHg · Home cuff', deltaText: 'Down 2 mmHg since Aug', tone: 'green' },
            { label: 'Nov', fullDate: 'Nov 2026', value: 120, recorded: '120/80 mmHg · MediSync Clinic', deltaText: 'Down 2 since Oct · In target', tone: 'green', active: true },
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

    // Hover states for interactive diagrams
    const [hoveredBar, setHoveredBar] = useState(null);
    const [hoveredSegment, setHoveredSegment] = useState(null);
    const [hoveredMarker, setHoveredMarker] = useState(null);
    const [hoveredPill, setHoveredPill] = useState(null);
    const [hoveredVital, setHoveredVital] = useState(null);
    const [hoveredSummary, setHoveredSummary] = useState(null);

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

    const vitalCards = [
        {
            label: 'BP',
            value: patient?.vitals?.bp || patient?.last_vitals_bp || '120/80',
            title: `Blood Pressure · ${patient?.vitals?.bp || patient?.last_vitals_bp || '120/80'} mmHg`,
            subtitle: 'Optimal range: under 120/80 mmHg',
            detail: 'Steady since last clinic checkup',
            badge: 'In target',
            badgeTone: 'green',
            align: 'left',
        },
        {
            label: 'Pulse',
            value: patient?.vitals?.pulse || patient?.last_vitals_pulse || '72 bpm',
            title: `Resting Pulse · ${patient?.vitals?.pulse || patient?.last_vitals_pulse || '72 bpm'}`,
            subtitle: 'Normal adult range: 60–100 bpm',
            detail: 'Regular sinus rhythm recorded',
            badge: 'Normal',
            badgeTone: 'green',
            align: 'right',
        },
        {
            label: 'Temp',
            value: patient?.vitals?.temp || patient?.last_vitals_temp || '98.6°F',
            title: `Body Temperature · ${patient?.vitals?.temp || patient?.last_vitals_temp || '98.6°F'}`,
            subtitle: 'Normal range: 97.8°F – 99.1°F',
            detail: 'No fever or acute sign noted',
            badge: 'Normal',
            badgeTone: 'blue',
            align: 'left',
        },
        {
            label: 'Weight',
            value: patient?.vitals?.weight || patient?.last_vitals_weight || '70 kg',
            title: `Body Weight · ${patient?.vitals?.weight || patient?.last_vitals_weight || '70 kg'}`,
            subtitle: 'Stable over last 30 days',
            detail: 'Click Log Reading to update',
            badge: 'Logged',
            badgeTone: 'neutral',
            align: 'right',
        },
    ];

    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
                        {showAllResults ? 'All lab results & vitals' : metric.title}
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">{metric.meta}</p>
                </div>

                <div className="flex items-center gap-2.5">
                    <button
                        onClick={() => setShowAllResults(v => !v)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-[#24262C] border border-slate-200/90 dark:border-white/[0.08] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#2D3038] shadow-sm transition-all"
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
                            className="card-surface p-4 text-left hover:border-blue-300 dark:hover:border-blue-500/40 transition-all"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.name}</span>
                                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                    item.tone === 'amber'
                                        ? 'bg-orange-50 text-orange-700 dark:bg-[#3B2A1A] dark:text-[#F4A259]'
                                        : item.tone === 'green'
                                            ? 'bg-emerald-50 text-emerald-700 dark:bg-[#1F3526] dark:text-[#74D680]'
                                            : 'bg-blue-50 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300'
                                }`}>
                                    {item.badge}
                                </span>
                            </div>
                            <div className="text-2xl font-bold text-slate-900 dark:text-white">{item.val}</div>
                        </button>
                    ))}
                </motion.div>
            )}

            {/* Top Hero Bento Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left 8 cols: Metric, Range Indicator & History Bar Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="xl:col-span-8 card-surface p-6 lg:p-7 flex flex-col justify-between relative"
                >
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">{metric.subtitle}</span>
                            <div className="flex items-center gap-2">
                                <div
                                    className="relative"
                                    onMouseEnter={() => setHoveredPill('reviewed')}
                                    onMouseLeave={() => setHoveredPill(null)}
                                >
                                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8EC] text-[#1D7A3C] dark:bg-[#1F3526] dark:text-[#74D680] cursor-default">
                                        <Check size={12} strokeWidth={2.5} />
                                        {metric.status}
                                    </span>
                                    <HoverPopover
                                        open={hoveredPill === 'reviewed'}
                                        title="Clinician Reviewed"
                                        subtitle={metric.reviewDetail}
                                        detail="Signed & visible in your EHR record"
                                        badge="Verified"
                                        badgeTone="green"
                                        align="right"
                                    />
                                </div>
                                <div
                                    className="relative"
                                    onMouseEnter={() => setHoveredPill('goal')}
                                    onMouseLeave={() => setHoveredPill(null)}
                                >
                                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold cursor-default ${
                                        metric.goalTone === 'amber'
                                            ? 'bg-[#FFF0DF] text-[#C25E12] dark:bg-[#3B2A1A] dark:text-[#F4A259]'
                                            : 'bg-[#E8F8EC] text-[#1D7A3C] dark:bg-[#1F3526] dark:text-[#74D680]'
                                    }`}>
                                        <span className={`w-1.5 h-1.5 rounded-full ${metric.goalTone === 'amber' ? 'bg-[#F97316]' : 'bg-[#22C55E]'}`} />
                                        {metric.goalStatus}
                                    </span>
                                    <HoverPopover
                                        open={hoveredPill === 'goal'}
                                        title={metric.goalStatus}
                                        subtitle={metric.goalDetail}
                                        badge={metric.value}
                                        badgeTone={metric.goalTone === 'amber' ? 'amber' : 'green'}
                                        align="right"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Metric Big Value + Switcher */}
                        <div className="flex flex-wrap items-baseline justify-between gap-4 mt-3">
                            <div className="flex items-baseline gap-3">
                                <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">{metric.value}</span>
                                <span className="text-sm text-slate-500 dark:text-slate-400">{metric.delta}</span>
                            </div>

                            <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#1A1B20]">
                                {['a1c', 'bp'].map((k) => (
                                    <button
                                        key={k}
                                        onClick={() => {
                                            setActiveMetricKey(k);
                                            setHoveredBar(null);
                                        }}
                                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                            activeMetricKey === k
                                                ? 'bg-white dark:bg-[#2C2E35] text-slate-900 dark:text-white shadow-sm'
                                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        {k === 'a1c' ? 'A1c' : 'BP'}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Interactive Segmented Clinical Range Bar */}
                        <div className="mt-6">
                            <div className="relative h-4 flex items-center gap-1">
                                {metric.segments.map((seg) => (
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

                                {/* Goal tick */}
                                <div
                                    className="absolute top-0 w-3 h-4 -ml-1.5 flex justify-center cursor-pointer"
                                    style={{ left: `${metric.goalPos}%` }}
                                    onMouseEnter={() => setHoveredMarker('goal')}
                                    onMouseLeave={() => setHoveredMarker(null)}
                                >
                                    <div className="w-0.5 h-4 bg-slate-500 dark:bg-slate-400 rounded-full" />
                                    <HoverPopover
                                        open={hoveredMarker === 'goal'}
                                        title={`Personal Goal · ${metric.id === 'a1c' ? '7.0% or below' : '< 130/80 mmHg'}`}
                                        subtitle="Set with Dr. Siddharth Maharana"
                                        detail="Target threshold for your care plan"
                                        badge="Goal"
                                        badgeTone="blue"
                                        align="center"
                                    />
                                </div>

                                {/* Current dot */}
                                <div
                                    className="absolute w-5 h-5 -ml-2.5 flex items-center justify-center cursor-pointer"
                                    style={{ left: `${metric.currentPos}%` }}
                                    onMouseEnter={() => setHoveredMarker('current')}
                                    onMouseLeave={() => setHoveredMarker(null)}
                                >
                                    <div className="w-3.5 h-3.5 rounded-full bg-slate-900 dark:bg-white ring-4 ring-white dark:ring-[#222429] shadow hover:scale-125 transition-transform" />
                                    <HoverPopover
                                        open={hoveredMarker === 'current'}
                                        title={`Latest Reading · ${metric.value}`}
                                        subtitle={metric.meta.split('·').slice(0, 2).join('·').trim()}
                                        detail={metric.goalDetail}
                                        badge={metric.goalStatus}
                                        badgeTone={metric.goalTone === 'amber' ? 'amber' : 'green'}
                                        align="right"
                                    />
                                </div>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mt-2">
                                <span>{metric.labels[0]}</span>
                                <span>{metric.labels[1]}</span>
                                <span className="font-semibold text-slate-900 dark:text-white">{metric.labels[2]}</span>
                            </div>
                        </div>
                    </div>

                    {/* History Bar Chart with Floating Hover Popover */}
                    <div className="mt-8 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                        <div className="flex items-center justify-between mb-5">
                            <div className="flex items-center gap-2">
                                <h2 className="text-sm font-semibold text-slate-900 dark:text-white">History</h2>
                                <span className="text-[11px] text-slate-400 dark:text-slate-500">Hover any bar for details</span>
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
                                                : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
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
                                        className="relative flex flex-col items-center h-full justify-end cursor-pointer group"
                                    >
                                        <HoverPopover
                                            open={isHovered}
                                            title={`${bar.fullDate} · ${bar.value}${metric.unit}`}
                                            subtitle={bar.recorded}
                                            detail={bar.deltaText}
                                            align={align}
                                        />
                                        <span className={`text-[11px] mb-1.5 font-semibold transition-colors ${
                                            isHovered || bar.active ? 'text-slate-900 dark:text-white' : 'text-slate-500 dark:text-slate-400'
                                        }`}>
                                            {bar.value}
                                        </span>
                                        <motion.div
                                            initial={{ height: 0 }}
                                            animate={{ height: `${pct}%` }}
                                            transition={{ duration: 0.4, ease: 'easeOut' }}
                                            className={`w-full rounded-xl transition-all duration-150 ${
                                                bar.active
                                                    ? 'bg-[#FBB04A] shadow-sm shadow-amber-400/30 ring-2 ring-amber-300/60 dark:ring-amber-400/30'
                                                    : isHovered
                                                        ? 'bg-[#CBD5E1] dark:bg-[#43464F] ring-2 ring-blue-300/60 dark:ring-blue-400/40'
                                                        : 'bg-[#E6EBF1] dark:bg-[#34363D]'
                                            }`}
                                        />
                                        <span className={`text-[11px] mt-2 transition-colors ${
                                            isHovered || bar.active ? 'font-semibold text-slate-900 dark:text-white' : 'text-slate-400 dark:text-slate-500'
                                        }`}>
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

            {/* Middle 3-Column Bento Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="card-surface p-6 flex flex-col justify-between"
                >
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                            <h3 className="text-base font-bold text-slate-900 dark:text-white">About this test</h3>
                            <span className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-slate-100 dark:bg-[#2A2C32] text-slate-600 dark:text-slate-300">
                                General information
                            </span>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {ABOUT_TEXT[explainMode]}
                        </p>
                        {showSources && (
                            <div className="mt-3 p-3 rounded-2xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-200/70 dark:border-white/[0.08] text-xs text-slate-600 dark:text-slate-300 space-y-1">
                                <div className="font-semibold text-slate-800 dark:text-white flex items-center gap-1.5">
                                    <BookOpen size={12} className="text-[#2F7CF6] dark:text-blue-400" /> Clinical References
                                </div>
                                <div>1. ADA Standards of Care — Glycemic Targets (A1c)</div>
                                <div>2. NIDDK — The A1C Test &amp; Diabetes</div>
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                        <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100 dark:bg-[#1A1B20]">
                            {['Simple', 'Detailed', 'Español'].map((mode) => (
                                <button
                                    key={mode}
                                    onClick={() => setExplainMode(mode)}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                        explainMode === mode
                                            ? 'bg-white dark:bg-[#2C2E35] text-slate-900 dark:text-white shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                    }`}
                                >
                                    {mode}
                                </button>
                            ))}
                        </div>
                        <button
                            onClick={() => setShowSources(s => !s)}
                            className="text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-[#2F7CF6] dark:hover:text-blue-400 transition-colors"
                        >
                            Sources (2)
                        </button>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.14 }}
                    className="card-surface p-6 flex flex-col justify-between"
                >
                    <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">What to do now</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => navigate('/patient/prescriptions')}
                                className="w-full text-left p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] hover:bg-blue-50/50 dark:hover:bg-[#31343C] border border-slate-100 dark:border-white/[0.06] hover:border-blue-200 dark:hover:border-blue-500/30 transition-all flex items-center gap-3.5"
                            >
                                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-500/15 text-[#2F7CF6] dark:text-blue-400 flex items-center justify-center flex-shrink-0">
                                    <Pill size={17} />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                                        {latestRx?.medications?.[0]?.drugName
                                            ? `Keep taking ${latestRx.medications[0].drugName} ${latestRx.medications[0].dosage || ''}`
                                            : 'Keep taking metformin 1,000 mg'}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                        {latestRx?.medications?.[0]?.frequency || 'Twice a day, with breakfast and dinner'}
                                    </div>
                                </div>
                            </button>

                            <button
                                onClick={() => setQuestionsOpen(o => !o)}
                                className="w-full text-left p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] hover:bg-pink-50/40 dark:hover:bg-[#31343C] border border-slate-100 dark:border-white/[0.06] hover:border-pink-200 dark:hover:border-pink-500/30 transition-all flex items-center gap-3.5"
                            >
                                <div className="w-10 h-10 rounded-xl bg-pink-50 dark:bg-pink-500/15 text-pink-600 dark:text-pink-400 flex items-center justify-center flex-shrink-0">
                                    <ClipboardList size={17} />
                                </div>
                                <div className="min-w-0 flex-1">
                                    <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                        Add your questions for {nextVisitText}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        {questions.length} saved · Dr. Maharana reads them first
                                    </div>
                                </div>
                            </button>

                            {questionsOpen && (
                                <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1B1C20] border border-slate-200/70 dark:border-white/[0.08] space-y-2.5">
                                    {questions.map((q, idx) => (
                                        <div key={idx} className="flex items-start justify-between gap-2 text-xs text-slate-700 dark:text-slate-200 bg-white dark:bg-[#2A2C32] px-3 py-2 rounded-xl border border-slate-100 dark:border-white/[0.06]">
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
                                            className="flex-1 px-3 py-1.5 rounded-xl bg-white dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 text-xs text-slate-800 dark:text-white placeholder-slate-400 outline-none"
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

                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.18 }}
                    className="card-surface p-6 flex flex-col justify-between md:col-span-2 xl:col-span-1"
                >
                    <div>
                        <h3 className="text-base font-bold text-slate-900 dark:text-white mb-4">When to call today</h3>
                        <div className="p-4 rounded-2xl bg-[#FDF0EE] dark:bg-[#332524] border border-rose-100 dark:border-rose-400/15">
                            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                                <Phone size={15} className="text-rose-600 dark:text-rose-300" />
                                <span>Call (614) 555-0142 today</span>
                            </div>
                            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed mt-2">
                                If your home sugar stays above 300 mg/dL, or if you are very thirsty and passing a lot of urine.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-100 dark:border-white/[0.06]">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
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
                                            : 'bg-slate-50 dark:bg-[#2A2C32] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10'
                                    }`}
                                >
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>

            {/* Live MediSync EHR Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                <div className="lg:col-span-2 space-y-5">
                    <div className="card-surface p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">Plan and upcoming visits</h2>
                            <button
                                onClick={() => navigate('/patient/book')}
                                className="text-xs font-semibold text-[#2F7CF6] dark:text-blue-400 hover:underline"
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

                    <div className="card-surface p-6">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">Active medicines &amp; prescriptions</h2>
                            <button
                                onClick={() => navigate('/patient/prescriptions')}
                                className="text-xs font-semibold text-[#2F7CF6] dark:text-blue-400 hover:underline"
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
                                        className="p-4 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] border border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-3"
                                    >
                                        <div>
                                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                                {rx.diagnosisSummary || rx.diagnosis_summary || 'General Prescription'}
                                            </div>
                                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                                Dr. {rx.doctorId?.userId?.firstName} {rx.doctorId?.userId?.lastName} · {new Date(rx.createdAt).toLocaleDateString()}
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => downloadPrescription(rx)}
                                            className="flex items-center gap-1.5 text-xs px-3.5 py-2 rounded-full font-semibold bg-white dark:bg-[#222429] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-blue-300 hover:text-[#2F7CF6] dark:hover:text-blue-400 transition-all shadow-sm"
                                        >
                                            <Download size={12} /> PDF
                                        </button>
                                    </motion.div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Live Health Summary & Interactive Hover Vitals */}
                <div className="card-surface p-6 h-fit">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">Health Summary</h2>
                        <button
                            onClick={() => navigate('/patient/readings')}
                            className="text-xs font-semibold text-[#2F7CF6] dark:text-blue-400 hover:underline flex items-center gap-1"
                        >
                            <Activity size={12} /> Log Reading
                        </button>
                    </div>
                    <div className="space-y-3">
                        <div
                            className="relative flex items-center gap-3 p-3.5 rounded-2xl bg-rose-50/70 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 cursor-default"
                            onMouseEnter={() => setHoveredSummary('blood')}
                            onMouseLeave={() => setHoveredSummary(null)}
                        >
                            <Heart size={16} className="text-rose-500 dark:text-rose-400" />
                            <div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Blood Group</div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">{patient?.bloodGroup || patient?.blood_group || 'O+'}</div>
                            </div>
                            <HoverPopover
                                open={hoveredSummary === 'blood'}
                                title={`Blood Type · ${patient?.bloodGroup || patient?.blood_group || 'O+'}`}
                                subtitle="Verified in patient intake profile"
                                detail="Used for emergency & lab cross-matching"
                                badge="On file"
                                badgeTone="rose"
                                align="right"
                            />
                        </div>

                        <div
                            className="relative flex items-center gap-3 p-3.5 rounded-2xl bg-amber-50/70 dark:bg-[#3B2A1A]/70 border border-amber-100 dark:border-amber-500/20 cursor-default"
                            onMouseEnter={() => setHoveredSummary('allergy')}
                            onMouseLeave={() => setHoveredSummary(null)}
                        >
                            <AlertTriangle size={16} className="text-amber-500 dark:text-[#F4A259]" />
                            <div>
                                <div className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">Allergies</div>
                                <div className="text-sm font-bold text-slate-900 dark:text-white">
                                    {patient?.allergies?.join(', ') || 'Penicillin'}
                                </div>
                            </div>
                            <HoverPopover
                                open={hoveredSummary === 'allergy'}
                                title="Allergy Alert"
                                subtitle={patient?.allergies?.join(', ') || 'Penicillin'}
                                detail="Automatically flagged before prescribing"
                                badge="Active"
                                badgeTone="amber"
                                align="right"
                            />
                        </div>

                        <div className="pt-2">
                            <div className="text-[11px] font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2.5">
                                Last Vitals · Hover for reference
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                                {vitalCards.map(v => (
                                    <div
                                        key={v.label}
                                        onMouseEnter={() => setHoveredVital(v.label)}
                                        onMouseLeave={() => setHoveredVital(null)}
                                        className="relative p-3 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] hover:bg-blue-50/40 dark:hover:bg-[#32353E] border border-slate-100 dark:border-white/[0.06] hover:border-blue-200 dark:hover:border-blue-500/30 text-center cursor-default transition-all"
                                    >
                                        <HoverPopover
                                            open={hoveredVital === v.label}
                                            title={v.title}
                                            subtitle={v.subtitle}
                                            detail={v.detail}
                                            badge={v.badge}
                                            badgeTone={v.badgeTone}
                                            align={v.align}
                                        />
                                        <div className="text-base font-bold text-[#2F7CF6] dark:text-blue-400">{v.value}</div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{v.label}</div>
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
