import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    List,
    LineChart as LineChartIcon,
    Check,
    ShieldCheck,
    Activity,
    TrendingDown,
    X,
    RefreshCw,
    CheckCircle2,
} from 'lucide-react';

const INITIAL_LOG_READINGS = [
    { id: '1', type: 'Morning Blood Sugar', value: '142 mg/dL', target: '80–130 mg/dL', status: 'Slightly high', date: 'Today, 7:45 AM' },
    { id: '2', type: 'Blood Pressure', value: '120/80 mmHg', target: 'Under 130/80', status: 'In target', date: 'Yesterday, 8:15 PM' },
    { id: '3', type: 'Resting Heart Rate', value: '72 bpm', target: '60–100 bpm', status: 'Normal', date: 'Yesterday, 8:15 PM' },
    { id: '4', type: 'Body Weight', value: '70 kg', target: 'Stable', status: 'Logged', date: '2 days ago' },
];

const METRIC_CONFIGS = {
    bp: {
        id: 'bp',
        label: 'Blood pressure',
        subtitle: 'Blood pressure · from your cuff and what you type in',
        unit: 'mmHg',
        heroValue: '138/86',
        heroSub: '7-day average',
        goalPill: 'Above your goal of 130/80',
        goalTone: 'amber',
        trendPill: 'Down 10 since lisinopril',
        hasSecondSeries: true,
        series1Label: 'Top number',
        series2Label: 'Bottom number',
        goalLabel: 'Goal 130/80',
        goal1: 130,
        goal2: 80,
        yMin: 68,
        yMax: 162,
        milestoneIndex: 13,
        milestoneLabel: 'Lisinopril started · 2 Nov',
        deviceTitle: 'Blood pressure cuff',
        deviceSync: 'Connected · last sync 7:58',
        deviceProgress: 75,
        deviceCaption: '12 of 16 days with readings this month',
        careRule:
            'They check in when your 7-day average stays above 140/90. One very high reading (180/120 or more) asks you to measure again and may connect you to the office.',
        summaryCards: [
            { title: '30-day average', value: '141/88', sub: '7 points above goal' },
            { title: 'Highest', value: '152/95', sub: 'Mon 19 Oct, 8:10' },
            { title: 'In goal', value: '3 of 30 days', sub: 'all since 9 Nov' },
        ],
        points: [
            { date: '17 Oct', fullDate: 'Sat 17 Oct, 8:05', v1: 146, v2: 92, pulse: 74, source: 'Home cuff' },
            { date: '18 Oct', fullDate: 'Sun 18 Oct, 8:12', v1: 142, v2: 89, pulse: 72, source: 'Home cuff' },
            { date: '19 Oct', fullDate: 'Mon 19 Oct, 8:10', v1: 152, v2: 95, pulse: 78, source: 'Home cuff' },
            { date: '20 Oct', fullDate: 'Tue 20 Oct, 7:55', v1: 145, v2: 90, pulse: 73, source: 'Home cuff' },
            { date: '21 Oct', fullDate: 'Wed 21 Oct, 8:02', v1: 149, v2: 91, pulse: 75, source: 'Home cuff' },
            { date: '23 Oct', fullDate: 'Fri 23 Oct, 8:20', v1: 147, v2: 90, pulse: 71, source: 'Home cuff' },
            { date: '25 Oct', fullDate: 'Sun 25 Oct, 8:15', v1: 144, v2: 88, pulse: 72, source: 'Home cuff' },
            { date: '27 Oct', fullDate: 'Tue 27 Oct, 7:58', v1: 148, v2: 90, pulse: 74, source: 'Home cuff' },
            { date: '29 Oct', fullDate: 'Thu 29 Oct, 8:04', v1: 143, v2: 87, pulse: 70, source: 'Home cuff' },
            { date: '30 Oct', fullDate: 'Fri 30 Oct, 8:18', v1: 146, v2: 89, pulse: 73, source: 'Home cuff' },
            { date: '31 Oct', fullDate: 'Sat 31 Oct, 8:09', v1: 142, v2: 86, pulse: 71, source: 'Home cuff' },
            { date: '1 Nov', fullDate: 'Sun 1 Nov, 8:00', v1: 144, v2: 88, pulse: 72, source: 'Home cuff' },
            { date: '2 Nov', fullDate: 'Mon 2 Nov, 8:05', v1: 140, v2: 87, pulse: 71, source: 'Lisinopril started' },
            { date: '3 Nov', fullDate: 'Tue 3 Nov, 8:10', v1: 141, v2: 87, pulse: 70, source: 'Home cuff' },
            { date: '4 Nov', fullDate: 'Wed 4 Nov, 8:02', v1: 143, v2: 88, pulse: 72, source: 'Home cuff' },
            { date: '5 Nov', fullDate: 'Thu 5 Nov, 7:54', v1: 138, v2: 85, pulse: 69, source: 'Home cuff' },
            { date: '6 Nov', fullDate: 'Fri 6 Nov, 8:08', v1: 141, v2: 86, pulse: 71, source: 'Home cuff' },
            { date: '7 Nov', fullDate: 'Sat 7 Nov, 8:14', v1: 139, v2: 85, pulse: 70, source: 'Home cuff' },
            { date: '8 Nov', fullDate: 'Sun 8 Nov, 8:01', v1: 136, v2: 84, pulse: 68, source: 'Home cuff' },
            { date: '9 Nov', fullDate: 'Mon 9 Nov, 7:59', v1: 137, v2: 85, pulse: 71, source: 'Home cuff' },
            { date: '10 Nov', fullDate: 'Tue 10 Nov, 8:06', v1: 135, v2: 83, pulse: 69, source: 'Home cuff' },
            { date: '11 Nov', fullDate: 'Wed 11 Nov, 8:03', v1: 132, v2: 81, pulse: 70, source: 'Home cuff' },
            { date: '12 Nov', fullDate: 'Thu 12 Nov, 7:58', v1: 131, v2: 81, pulse: 68, source: 'Home cuff' },
            { date: 'Today', fullDate: 'Today, 7:56', v1: 134, v2: 84, pulse: 72, source: 'Morning cuff sync' },
        ],
    },
    sugar: {
        id: 'sugar',
        label: 'Blood sugar',
        subtitle: 'Blood sugar · fasting & post-meal glucometer logs',
        unit: 'mg/dL',
        heroValue: '134 mg/dL',
        heroSub: '7-day morning average',
        goalPill: 'Slightly above goal of 130',
        goalTone: 'amber',
        trendPill: 'Down 12 since last week',
        hasSecondSeries: false,
        series1Label: 'Fasting glucose',
        goalLabel: 'Goal 130',
        goal1: 130,
        yMin: 95,
        yMax: 185,
        milestoneIndex: 10,
        milestoneLabel: 'Meal plan updated · 2 Nov',
        deviceTitle: 'Smart glucometer',
        deviceSync: 'Connected · last sync 7:45',
        deviceProgress: 82,
        deviceCaption: '14 of 16 days with morning logs',
        careRule:
            'Your care team checks in when fasting readings stay above 180 mg/dL for 3 days, or immediately if any reading exceeds 300 mg/dL.',
        summaryCards: [
            { title: '30-day average', value: '139 mg/dL', sub: '9 mg/dL above goal' },
            { title: 'Highest', value: '168 mg/dL', sub: 'Thu 22 Oct, 8:05' },
            { title: 'In goal', value: '11 of 30 days', sub: 'under 130 mg/dL' },
        ],
        points: [
            { date: '17 Oct', fullDate: 'Sat 17 Oct, 7:40', v1: 152, source: 'Glucometer' },
            { date: '19 Oct', fullDate: 'Mon 19 Oct, 7:45', v1: 158, source: 'Glucometer' },
            { date: '21 Oct', fullDate: 'Wed 21 Oct, 7:38', v1: 149, source: 'Glucometer' },
            { date: '22 Oct', fullDate: 'Thu 22 Oct, 8:05', v1: 168, source: 'Glucometer' },
            { date: '25 Oct', fullDate: 'Sun 25 Oct, 7:50', v1: 146, source: 'Glucometer' },
            { date: '28 Oct', fullDate: 'Wed 28 Oct, 7:35', v1: 144, source: 'Glucometer' },
            { date: '30 Oct', fullDate: 'Fri 30 Oct, 7:42', v1: 141, source: 'Glucometer' },
            { date: '1 Nov', fullDate: 'Sun 1 Nov, 7:48', v1: 138, source: 'Glucometer' },
            { date: '3 Nov', fullDate: 'Tue 3 Nov, 7:32', v1: 136, source: 'Glucometer' },
            { date: '5 Nov', fullDate: 'Thu 5 Nov, 7:40', v1: 131, source: 'Glucometer' },
            { date: '7 Nov', fullDate: 'Sat 7 Nov, 7:55', v1: 128, source: 'Glucometer' },
            { date: '9 Nov', fullDate: 'Mon 9 Nov, 7:36', v1: 134, source: 'Glucometer' },
            { date: '11 Nov', fullDate: 'Wed 11 Nov, 7:41', v1: 126, source: 'Glucometer' },
            { date: 'Today', fullDate: 'Today, 7:45', v1: 134, source: 'Morning log' },
        ],
    },
    weight: {
        id: 'weight',
        label: 'Weight',
        subtitle: 'Body weight · smart scale & clinic check-ins',
        unit: 'kg',
        heroValue: '70.2 kg',
        heroSub: '7-day average',
        goalPill: 'On target · Goal 70 kg',
        goalTone: 'green',
        trendPill: 'Down 1.4 kg this month',
        hasSecondSeries: false,
        series1Label: 'Morning weight',
        goalLabel: 'Goal 70 kg',
        goal1: 70,
        yMin: 67,
        yMax: 74,
        milestoneIndex: 6,
        milestoneLabel: 'Walk routine started',
        deviceTitle: 'Smart body scale',
        deviceSync: 'Connected · last sync 7:30',
        deviceProgress: 68,
        deviceCaption: '11 of 16 days weighed this month',
        careRule:
            'Your care team flags sudden weight changes greater than 2 kg within 48 hours to check fluid balance.',
        summaryCards: [
            { title: '30-day average', value: '70.8 kg', sub: 'Steady downward trend' },
            { title: 'Highest', value: '71.9 kg', sub: 'Mon 19 Oct' },
            { title: 'In goal', value: '9 of 30 days', sub: 'within ±0.5 kg' },
        ],
        points: [
            { date: '17 Oct', fullDate: 'Sat 17 Oct', v1: 71.6, source: 'Smart scale' },
            { date: '19 Oct', fullDate: 'Mon 19 Oct', v1: 71.9, source: 'Smart scale' },
            { date: '22 Oct', fullDate: 'Thu 22 Oct', v1: 71.4, source: 'Smart scale' },
            { date: '26 Oct', fullDate: 'Mon 26 Oct', v1: 71.2, source: 'Smart scale' },
            { date: '30 Oct', fullDate: 'Fri 30 Oct', v1: 70.9, source: 'Smart scale' },
            { date: '2 Nov', fullDate: 'Mon 2 Nov', v1: 70.7, source: 'Smart scale' },
            { date: '6 Nov', fullDate: 'Fri 6 Nov', v1: 70.5, source: 'Smart scale' },
            { date: '9 Nov', fullDate: 'Mon 9 Nov', v1: 70.3, source: 'Smart scale' },
            { date: 'Today', fullDate: 'Today, 7:30', v1: 70.2, source: 'Smart scale' },
        ],
    },
    steps: {
        id: 'steps',
        label: 'Steps',
        subtitle: 'Daily steps · synced from your phone & watch',
        unit: 'steps',
        heroValue: '7,420',
        heroSub: '7-day average',
        goalPill: 'Near goal of 8,000 steps',
        goalTone: 'amber',
        trendPill: 'Up 1,100 since Oct',
        hasSecondSeries: false,
        series1Label: 'Daily steps',
        goalLabel: 'Goal 8,000',
        goal1: 8000,
        yMin: 3500,
        yMax: 10500,
        milestoneIndex: 5,
        milestoneLabel: 'Evening walk goal set',
        deviceTitle: 'Health watch sync',
        deviceSync: 'Connected · live sync',
        deviceProgress: 88,
        deviceCaption: '14 of 16 days synced this month',
        careRule:
            'Aim for 150 minutes of moderate movement per week to help improve insulin sensitivity and blood pressure.',
        summaryCards: [
            { title: '30-day average', value: '6,980', sub: '1,020 below goal' },
            { title: 'Highest', value: '9,840', sub: 'Sat 7 Nov' },
            { title: 'In goal', value: '8 of 30 days', sub: '8,000+ steps' },
        ],
        points: [
            { date: '17 Oct', fullDate: 'Sat 17 Oct', v1: 5800, source: 'Phone sensor' },
            { date: '20 Oct', fullDate: 'Tue 20 Oct', v1: 6200, source: 'Phone sensor' },
            { date: '24 Oct', fullDate: 'Sat 24 Oct', v1: 7100, source: 'Watch sync' },
            { date: '28 Oct', fullDate: 'Wed 28 Oct', v1: 6500, source: 'Watch sync' },
            { date: '1 Nov', fullDate: 'Sun 1 Nov', v1: 7900, source: 'Watch sync' },
            { date: '4 Nov', fullDate: 'Wed 4 Nov', v1: 8250, source: 'Watch sync' },
            { date: '7 Nov', fullDate: 'Sat 7 Nov', v1: 9840, source: 'Watch sync' },
            { date: '10 Nov', fullDate: 'Tue 10 Nov', v1: 7600, source: 'Watch sync' },
            { date: 'Today', fullDate: 'Today', v1: 7420, source: 'Watch sync' },
        ],
    },
};

export default function PatientReadings() {
    const [activeMetric, setActiveMetric] = useState('bp');
    const [range, setRange] = useState('30d');
    const [viewMode, setViewMode] = useState('chart'); // 'chart' | 'table'
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const [logModalOpen, setLogModalOpen] = useState(false);
    const [manageOpen, setManageOpen] = useState(false);
    const [savedToast, setSavedToast] = useState(false);
    const [eveningDone, setEveningDone] = useState(false);

    // Custom logged readings persisted in localStorage
    const [customEntries, setCustomEntries] = useState(() => {
        try {
            const saved = localStorage.getItem('medisync_readings_v2');
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });

    const [formVal1, setFormVal1] = useState('');
    const [formVal2, setFormVal2] = useState('');
    const [formPulse, setFormPulse] = useState('72');

    // Recent Log + Inline Form state (below reading graph)
    const [readings, setReadings] = useState(() => {
        try {
            const saved = localStorage.getItem('medisync_readings');
            if (saved) return JSON.parse(saved);
        } catch { }
        return INITIAL_LOG_READINGS;
    });
    const [logType, setLogType] = useState('Morning Blood Sugar');
    const [logValue, setLogValue] = useState('');

    const addLogReading = (e) => {
        e.preventDefault();
        if (!logValue.trim()) return;
        const next = [
            {
                id: Date.now().toString(),
                type: logType,
                value: logValue.trim(),
                target: logType.includes('Sugar') ? '80–130 mg/dL' : logType.includes('Pressure') ? 'Under 130/80' : 'Normal range',
                status: 'Logged',
                date: 'Just now',
            },
            ...readings,
        ];
        setReadings(next);
        localStorage.setItem('medisync_readings', JSON.stringify(next));
        setLogValue('');
        setEveningDone(true);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2500);
    };

    const config = METRIC_CONFIGS[activeMetric];

    const chartPoints = useMemo(() => {
        const extra = customEntries[activeMetric] || [];
        const base = [...config.points, ...extra];
        if (range === '7d') return base.slice(-7);
        if (range === '30d') return base;
        return base;
    }, [config, activeMetric, range, customEntries]);

    const handleSaveReading = (e) => {
        e.preventDefault();
        const num1 = parseFloat(formVal1);
        if (isNaN(num1)) return;
        const num2 = config.hasSecondSeries ? parseFloat(formVal2) : undefined;
        if (config.hasSecondSeries && isNaN(num2)) return;

        const newPt = {
            date: 'Just now',
            fullDate: 'Today · Logged manually',
            v1: num1,
            v2: num2,
            pulse: parseInt(formPulse, 10) || 72,
            source: 'Manual entry',
        };
        const next = {
            ...customEntries,
            [activeMetric]: [...(customEntries[activeMetric] || []), newPt],
        };
        setCustomEntries(next);
        localStorage.setItem('medisync_readings_v2', JSON.stringify(next));
        setFormVal1('');
        setFormVal2('');
        setLogModalOpen(false);
        setEveningDone(true);
        setSavedToast(true);
        setTimeout(() => setSavedToast(false), 2600);
    };

    // SVG chart geometry
    const W = 720;
    const H = 220;
    const padL = 8;
    const padR = 14;
    const padT = 26;
    const padB = 18;
    const innerW = W - padL - padR;
    const innerH = H - padT - padB;

    const getX = (idx) => {
        if (chartPoints.length <= 1) return padL + innerW / 2;
        return padL + (idx / (chartPoints.length - 1)) * innerW;
    };

    const getY = (val) => {
        const clamped = Math.max(config.yMin, Math.min(config.yMax, val));
        return padT + ((config.yMax - clamped) / (config.yMax - config.yMin)) * innerH;
    };

    const path1 = chartPoints
        .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.v1).toFixed(1)}`)
        .join(' ');

    const path2 = config.hasSecondSeries
        ? chartPoints
              .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${getX(i).toFixed(1)} ${getY(pt.v2).toFixed(1)}`)
              .join(' ')
        : '';

    const goal1Y = getY(config.goal1);
    const goal2Y = config.hasSecondSeries ? getY(config.goal2) : null;
    const milestoneIdx = Math.min(config.milestoneIndex ?? -1, chartPoints.length - 1);
    const milestoneX = milestoneIdx >= 0 ? getX(milestoneIdx) : null;

    const rangeLabel = range === '7d' ? 'last 7 days' : range === '90d' ? 'last 90 days' : 'last 30 days';
    const hoveredPt = hoveredIndex !== null ? chartPoints[hoveredIndex] : null;

    return (
        <div className="space-y-5">
            {/* Page Header matching 2nd photo */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl lg:text-[28px] font-bold text-slate-900 dark:text-white tracking-tight">
                        Readings
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                        {config.subtitle}
                    </p>
                </div>

                <div className="flex items-center gap-2.5">
                    {savedToast && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-[#1F3526] text-emerald-700 dark:text-[#74D680] text-xs font-semibold border border-emerald-200 dark:border-emerald-500/20">
                            <CheckCircle2 size={13} /> Saved
                        </span>
                    )}
                    <button
                        onClick={() => setLogModalOpen(true)}
                        className="flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#2F7CF6] hover:bg-blue-600 text-white text-xs sm:text-sm font-semibold shadow-md shadow-blue-500/25 transition-all"
                    >
                        <Plus size={15} /> Log a reading
                    </button>
                </div>
            </div>

            {/* Metric Selector & Range Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-white/85 dark:bg-[#222429]/90 rounded-2xl p-2 shadow-sm">
                <div className="flex items-center gap-1 flex-wrap">
                    {Object.values(METRIC_CONFIGS).map((m) => {
                        const active = activeMetric === m.id;
                        return (
                            <button
                                key={m.id}
                                onClick={() => {
                                    setActiveMetric(m.id);
                                    setHoveredIndex(null);
                                }}
                                className={`px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all ${
                                    active
                                        ? 'bg-white dark:bg-[#2D3038] text-slate-900 dark:text-white shadow-sm'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                                }`}
                            >
                                {m.label}
                            </button>
                        );
                    })}
                </div>

                <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-full bg-slate-100/90 dark:bg-[#18191D]">
                        {[
                            { id: '7d', label: '7 days' },
                            { id: '30d', label: '30 days' },
                            { id: '90d', label: '90 days' },
                        ].map((r) => (
                            <button
                                key={r.id}
                                onClick={() => setRange(r.id)}
                                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                    range === r.id
                                        ? 'bg-white dark:bg-[#2D3038] text-slate-900 dark:text-white shadow-sm'
                                        : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                                }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>

                    <button
                        onClick={() => setViewMode((v) => (v === 'chart' ? 'table' : 'chart'))}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white dark:bg-[#2A2C32] text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#32353E] shadow-sm transition-all"
                    >
                        {viewMode === 'chart' ? <List size={13} /> : <LineChartIcon size={13} />}
                        <span>{viewMode === 'chart' ? 'Table view' : 'Chart view'}</span>
                    </button>
                </div>
            </div>

            {/* Main 12-Col Bento Grid */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                {/* Left 8 Cols: Main Trend Chart or Table View */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="xl:col-span-8 card-surface p-6 lg:p-7 flex flex-col justify-between"
                >
                    <div>
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                                {config.label}, {rangeLabel}
                            </span>

                            {/* Legend */}
                            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-[#3B82F6]" />
                                    {config.series1Label}
                                </span>
                                {config.hasSecondSeries && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <span className="w-2 h-2 rounded-full bg-[#D946EF]" />
                                        {config.series2Label}
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
                                    {config.goalLabel}
                                </span>
                            </div>
                        </div>

                        {/* Hero Reading Number */}
                        <div className="flex items-baseline gap-2.5 mt-2">
                            <span className="text-4xl font-bold tracking-tight text-slate-900 dark:text-white">
                                {config.heroValue}
                            </span>
                            <span className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                                {config.heroSub}
                            </span>
                        </div>

                        {/* Status Pills */}
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                            <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                                    config.goalTone === 'green'
                                        ? 'bg-[#E8F8EC] text-[#1D7A3C] dark:bg-[#1F3526] dark:text-[#74D680]'
                                        : 'bg-[#FFF0DF] text-[#C25E12] dark:bg-[#3B2A1A] dark:text-[#F4A259]'
                                }`}
                            >
                                <span
                                    className={`w-1.5 h-1.5 rounded-full ${
                                        config.goalTone === 'green' ? 'bg-[#22C55E]' : 'bg-[#F97316]'
                                    }`}
                                />
                                {config.goalPill}
                            </span>
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#E8F8EC] text-[#1D7A3C] dark:bg-[#1F3526] dark:text-[#74D680]">
                                <TrendingDown size={12} />
                                {config.trendPill}
                            </span>
                        </div>

                        {/* Chart or Table View */}
                        {viewMode === 'chart' ? (
                            <div className="mt-6 relative select-none">
                                {/* Point-anchored Floating Hover Popover */}
                                <AnimatePresence>
                                    {hoveredPt && (() => {
                                        const xPct = (getX(hoveredIndex) / W) * 100;
                                        const yPct = (getY(hoveredPt.v1) / H) * 100;
                                        const tx = xPct < 22 ? '0%' : xPct > 75 ? '-92%' : '-50%';
                                        return (
                                            <motion.div
                                                key={hoveredIndex}
                                                initial={{ opacity: 0, y: 4, scale: 0.97 }}
                                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                                exit={{ opacity: 0, y: 4, scale: 0.97 }}
                                                transition={{ duration: 0.12 }}
                                                style={{
                                                    left: `${xPct}%`,
                                                    bottom: `calc(${100 - yPct}% + 22px)`,
                                                    transform: `translateX(${tx})`,
                                                }}
                                                className="pointer-events-none absolute z-40 min-w-[215px] rounded-2xl bg-white dark:bg-[#2A2C32] border border-slate-200/90 dark:border-white/10 px-4 py-3 text-left shadow-[0_14px_34px_-10px_rgba(15,23,42,0.18)] dark:shadow-[0_16px_36px_-8px_rgba(0,0,0,0.65)]"
                                            >
                                                <div className="text-[13px] font-bold text-slate-900 dark:text-white leading-snug">
                                                    {hoveredPt.fullDate}
                                                </div>
                                                <div className="text-xs font-medium text-slate-600 dark:text-slate-300 mt-1 leading-snug">
                                                    {config.hasSecondSeries
                                                        ? `${hoveredPt.v1}/${hoveredPt.v2} · ${hoveredPt.pulse || 72} bpm`
                                                        : `${hoveredPt.v1} ${config.unit}`}
                                                </div>
                                                <div className="text-xs text-slate-400 dark:text-slate-400 mt-0.5 leading-snug">
                                                    {config.hasSecondSeries
                                                        ? `From ${hoveredPt.source.toLowerCase()} · before medicines`
                                                        : `From ${hoveredPt.source.toLowerCase()} · ${hoveredPt.v1 <= config.goal1 ? 'in goal' : 'above goal'}`}
                                                </div>
                                            </motion.div>
                                        );
                                    })()}
                                </AnimatePresence>

                                <svg
                                    viewBox={`0 0 ${W} ${H}`}
                                    className="w-full h-56 overflow-visible"
                                    onMouseLeave={() => setHoveredIndex(null)}
                                >
                                    {/* Milestone Vertical Dashed Line */}
                                    {milestoneX !== null && (
                                        <>
                                            <line
                                                x1={milestoneX}
                                                y1={10}
                                                x2={milestoneX}
                                                y2={H - padB}
                                                stroke="currentColor"
                                                className="text-slate-300 dark:text-white/15"
                                                strokeDasharray="3 3"
                                                strokeWidth="1.2"
                                            />
                                            <rect
                                                x={milestoneX + 6}
                                                y={10}
                                                width={142}
                                                height={22}
                                                rx={8}
                                                className="fill-slate-100 dark:fill-[#2A2C32]"
                                            />
                                            <text
                                                x={milestoneX + 13}
                                                y={24}
                                                fontSize="10.5"
                                                fontWeight="500"
                                                className="fill-slate-600 dark:fill-slate-300"
                                            >
                                                {config.milestoneLabel}
                                            </text>
                                        </>
                                    )}

                                    {/* Goal Dashed Lines */}
                                    <line
                                        x1={padL}
                                        y1={goal1Y}
                                        x2={W - padR}
                                        y2={goal1Y}
                                        stroke="#22C55E"
                                        strokeOpacity="0.55"
                                        strokeDasharray="4 4"
                                        strokeWidth="1.25"
                                    />
                                    <text
                                        x={padL}
                                        y={goal1Y - 6}
                                        fontSize="10.5"
                                        className="fill-slate-400 dark:fill-slate-500"
                                    >
                                        {config.hasSecondSeries ? `Goal ${config.goal1}` : config.goalLabel}
                                    </text>

                                    {goal2Y !== null && (
                                        <>
                                            <line
                                                x1={padL}
                                                y1={goal2Y}
                                                x2={W - padR}
                                                y2={goal2Y}
                                                stroke="#22C55E"
                                                strokeOpacity="0.55"
                                                strokeDasharray="4 4"
                                                strokeWidth="1.25"
                                            />
                                            <text
                                                x={padL}
                                                y={goal2Y - 6}
                                                fontSize="10.5"
                                                className="fill-slate-400 dark:fill-slate-500"
                                            >
                                                Goal {config.goal2}
                                            </text>
                                        </>
                                    )}

                                    {/* Hover Vertical Guide (subtle) */}
                                    {hoveredIndex !== null && (
                                        <line
                                            x1={getX(hoveredIndex)}
                                            y1={padT}
                                            x2={getX(hoveredIndex)}
                                            y2={H - padB}
                                            stroke="#3B82F6"
                                            strokeOpacity="0.16"
                                            strokeWidth="1"
                                        />
                                    )}

                                    {/* Data Paths */}
                                    <path
                                        d={path1}
                                        fill="none"
                                        stroke="#3B82F6"
                                        strokeWidth="2.3"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                    {config.hasSecondSeries && (
                                        <path
                                            d={path2}
                                            fill="none"
                                            stroke="#D946EF"
                                            strokeWidth="2.2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    )}

                                    {/* End Dots */}
                                    {chartPoints.length > 0 && (
                                        <>
                                            <circle
                                                cx={getX(chartPoints.length - 1)}
                                                cy={getY(chartPoints[chartPoints.length - 1].v1)}
                                                r="4.5"
                                                fill="#3B82F6"
                                                stroke="#FFFFFF"
                                                strokeWidth="1.5"
                                            />
                                            {config.hasSecondSeries && (
                                                <circle
                                                    cx={getX(chartPoints.length - 1)}
                                                    cy={getY(chartPoints[chartPoints.length - 1].v2)}
                                                    r="4.5"
                                                    fill="#D946EF"
                                                    stroke="#FFFFFF"
                                                    strokeWidth="1.5"
                                                />
                                            )}
                                        </>
                                    )}

                                    {/* Hovered Active Dots with Soft Halo */}
                                    {hoveredPt && (
                                        <>
                                            <circle
                                                cx={getX(hoveredIndex)}
                                                cy={getY(hoveredPt.v1)}
                                                r="13"
                                                fill="#3B82F6"
                                                fillOpacity="0.18"
                                            />
                                            <circle
                                                cx={getX(hoveredIndex)}
                                                cy={getY(hoveredPt.v1)}
                                                r="5"
                                                fill="#3B82F6"
                                                stroke="#FFFFFF"
                                                strokeWidth="2"
                                            />
                                            {config.hasSecondSeries && (
                                                <>
                                                    <circle
                                                        cx={getX(hoveredIndex)}
                                                        cy={getY(hoveredPt.v2)}
                                                        r="10"
                                                        fill="#D946EF"
                                                        fillOpacity="0.16"
                                                    />
                                                    <circle
                                                        cx={getX(hoveredIndex)}
                                                        cy={getY(hoveredPt.v2)}
                                                        r="5"
                                                        fill="#D946EF"
                                                        stroke="#FFFFFF"
                                                        strokeWidth="2"
                                                    />
                                                </>
                                            )}
                                        </>
                                    )}

                                    {/* Invisible Hover Hit Targets */}
                                    {chartPoints.map((_, idx) => {
                                        const sliceW = innerW / Math.max(chartPoints.length - 1, 1);
                                        return (
                                            <rect
                                                key={idx}
                                                x={getX(idx) - sliceW / 2}
                                                y={0}
                                                width={sliceW}
                                                height={H}
                                                fill="transparent"
                                                className="cursor-pointer"
                                                onMouseEnter={() => setHoveredIndex(idx)}
                                            />
                                        );
                                    })}
                                </svg>

                                {/* Bottom X-Axis Labels */}
                                <div className="flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500 mt-1 px-1">
                                    <span>{chartPoints[0]?.date}</span>
                                    <span>{chartPoints[Math.floor(chartPoints.length / 2)]?.date}</span>
                                    <span className="font-semibold text-slate-600 dark:text-slate-300">
                                        {chartPoints[chartPoints.length - 1]?.date}
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="mt-6 max-h-64 overflow-y-auto rounded-2xl border border-slate-100 dark:border-white/[0.06]">
                                <table className="w-full text-left text-xs">
                                    <thead className="bg-slate-50 dark:bg-[#2A2C32] text-slate-500 dark:text-slate-400 sticky top-0">
                                        <tr>
                                            <th className="py-2.5 px-4 font-semibold">Date</th>
                                            <th className="py-2.5 px-4 font-semibold">Reading</th>
                                            <th className="py-2.5 px-4 font-semibold">Source</th>
                                            <th className="py-2.5 px-4 font-semibold">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.05]">
                                        {[...chartPoints].reverse().map((pt, i) => (
                                            <tr key={i} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.03]">
                                                <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300">{pt.fullDate}</td>
                                                <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">
                                                    {config.hasSecondSeries ? `${pt.v1}/${pt.v2}` : `${pt.v1} ${config.unit}`}
                                                </td>
                                                <td className="py-2.5 px-4 text-slate-500 dark:text-slate-400">{pt.source}</td>
                                                <td className="py-2.5 px-4">
                                                    <span
                                                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                                                            pt.v1 <= config.goal1
                                                                ? 'bg-emerald-50 text-emerald-700 dark:bg-[#1F3526] dark:text-[#74D680]'
                                                                : 'bg-orange-50 text-orange-700 dark:bg-[#3B2A1A] dark:text-[#F4A259]'
                                                        }`}
                                                    >
                                                        {pt.v1 <= config.goal1 ? 'In goal' : 'Above goal'}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Bottom 3 Summary Cards inside Main Card */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-4 border-t border-slate-100 dark:border-white/[0.06]">
                        {config.summaryCards.map((card) => (
                            <div
                                key={card.title}
                                className="rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] border border-slate-100 dark:border-white/[0.06] p-4"
                            >
                                <div className="text-xs text-slate-500 dark:text-slate-400">{card.title}</div>
                                <div className="text-xl font-bold text-slate-900 dark:text-white mt-1">{card.value}</div>
                                <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">{card.sub}</div>
                            </div>
                        ))}
                    </div>
                </motion.div>

                {/* Right 4 Cols: Today | Your care team's rule | Connected Device */}
                <div className="xl:col-span-4 space-y-5">
                    {/* 1. Today Checklist */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="card-surface p-5 lg:p-6"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">Today</h2>
                            <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                                {eveningDone ? '2 of 2' : '1 of 2'}
                            </span>
                        </div>

                        <div className="space-y-3.5">
                            <div className="flex items-start gap-3">
                                <div className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                                    <Check size={13} strokeWidth={3} />
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Morning reading</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        7:56 · 134/84 · 72 bpm
                                    </div>
                                </div>
                            </div>

                            <button
                                onClick={() => setLogModalOpen(true)}
                                className="w-full text-left flex items-start gap-3 group"
                            >
                                <div
                                    className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                                        eveningDone
                                            ? 'bg-emerald-500 text-white'
                                            : 'border-2 border-slate-200 dark:border-white/20 group-hover:border-[#2F7CF6]'
                                    }`}
                                >
                                    {eveningDone && <Check size={13} strokeWidth={3} />}
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-[#2F7CF6] transition-colors">
                                        Evening reading
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        {eveningDone ? 'Logged today' : 'Due around 20:00 · reminder on'}
                                    </div>
                                </div>
                            </button>
                        </div>
                    </motion.div>

                    {/* 2. Your care team's rule */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="card-surface p-5 lg:p-6"
                    >
                        <div className="flex items-center gap-2 mb-2.5">
                            <ShieldCheck size={16} className="text-slate-600 dark:text-slate-300" />
                            <h2 className="text-base font-bold text-slate-900 dark:text-white">
                                Your care team&apos;s rule
                            </h2>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {config.careRule}
                        </p>
                        <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-3">
                            Set by MediSync&apos;s clinicians, not AI
                        </div>
                    </motion.div>

                    {/* 3. Connected Device Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="card-surface p-5 lg:p-6"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-11 h-11 rounded-2xl bg-[#E6F7F7] dark:bg-teal-500/15 text-[#0EA5A0] dark:text-teal-300 flex items-center justify-center flex-shrink-0">
                                    <Activity size={19} />
                                </div>
                                <div className="min-w-0">
                                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                                        {config.deviceTitle}
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mt-0.5 truncate">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#0EA5A0]" />
                                        <span>{config.deviceSync}</span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setManageOpen(true)}
                                className="px-3.5 py-1.5 rounded-full bg-slate-100 dark:bg-[#2A2C32] hover:bg-slate-200 dark:hover:bg-[#343740] text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors flex-shrink-0"
                            >
                                Manage
                            </button>
                        </div>

                        <div className="mt-4">
                            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-[#2A2C32] overflow-hidden">
                                <div
                                    className="h-full rounded-full bg-[#0EA5A0]"
                                    style={{ width: `${config.deviceProgress}%` }}
                                />
                            </div>
                            <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-2">
                                {config.deviceCaption}
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Log a New Reading + Recent Log Section (below the reading graph) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <form onSubmit={addLogReading} className="card-surface p-6 space-y-4 h-fit">
                    <div className="flex items-center gap-2">
                        <Activity size={17} className="text-[#2F7CF6] dark:text-blue-400" />
                        <h2 className="text-base font-bold text-slate-900 dark:text-white">Log a New Reading</h2>
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">Measurement Type</label>
                        <select
                            value={logType}
                            onChange={(e) => setLogType(e.target.value)}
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
                            value={logValue}
                            onChange={(e) => setLogValue(e.target.value)}
                            placeholder={logType.includes('Sugar') ? 'e.g. 128 mg/dL' : 'e.g. 118/78 mmHg'}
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

            {/* Log a Reading Modal */}
            <AnimatePresence>
                {logModalOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 dark:bg-black/60 backdrop-blur-sm p-4"
                        onClick={() => setLogModalOpen(false)}
                    >
                        <motion.form
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            onClick={(e) => e.stopPropagation()}
                            onSubmit={handleSaveReading}
                            className="w-full max-w-md bg-white dark:bg-[#222429] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl p-6 space-y-4"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                                    Log {config.label}
                                </h3>
                                <button
                                    type="button"
                                    onClick={() => setLogModalOpen(false)}
                                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {config.hasSecondSeries ? (
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                                            Top number (Systolic)
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            value={formVal1}
                                            onChange={(e) => setFormVal1(e.target.value)}
                                            placeholder="132"
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                                            Bottom number (Diastolic)
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            value={formVal2}
                                            onChange={(e) => setFormVal2(e.target.value)}
                                            placeholder="82"
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-400"
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                                            Pulse (bpm)
                                        </label>
                                        <input
                                            type="number"
                                            value={formPulse}
                                            onChange={(e) => setFormPulse(e.target.value)}
                                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-400"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5">
                                        {config.label} ({config.unit})
                                    </label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        required
                                        value={formVal1}
                                        onChange={(e) => setFormVal1(e.target.value)}
                                        placeholder={activeMetric === 'sugar' ? '128' : activeMetric === 'weight' ? '70.0' : '8200'}
                                        className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white outline-none focus:border-blue-400"
                                    />
                                </div>
                            )}

                            <button
                                type="submit"
                                className="w-full py-3 rounded-full bg-[#2F7CF6] hover:bg-blue-600 text-white text-sm font-semibold shadow-sm transition-all"
                            >
                                Save {config.label} Reading
                            </button>
                        </motion.form>
                    </div>
                )}
            </AnimatePresence>

            {/* Manage Device Modal */}
            <AnimatePresence>
                {manageOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 dark:bg-black/60 backdrop-blur-sm p-4"
                        onClick={() => setManageOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.96, y: 12 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.96, y: 12 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-sm bg-white dark:bg-[#222429] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl p-6 space-y-4"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="text-base font-bold text-slate-900 dark:text-white">{config.deviceTitle}</h3>
                                <button onClick={() => setManageOpen(false)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                    <X size={16} />
                                </button>
                            </div>
                            <div className="p-3.5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] border border-slate-100 dark:border-white/[0.06] text-xs space-y-1.5">
                                <div className="flex justify-between">
                                    <span className="text-slate-500 dark:text-slate-400">Status</span>
                                    <span className="font-semibold text-emerald-600 dark:text-[#74D680]">Connected</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 dark:text-slate-400">Auto-sync</span>
                                    <span className="font-semibold text-slate-800 dark:text-white">Enabled</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500 dark:text-slate-400">Last sync</span>
                                    <span className="font-semibold text-slate-800 dark:text-white">Today, 7:58 AM</span>
                                </div>
                            </div>
                            <button
                                onClick={() => {
                                    setManageOpen(false);
                                    setSavedToast(true);
                                    setTimeout(() => setSavedToast(false), 2000);
                                }}
                                className="w-full py-2.5 rounded-full bg-[#2F7CF6] hover:bg-blue-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
                            >
                                <RefreshCw size={13} /> Sync Device Now
                            </button>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
