import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, X, Send, MessageSquare, Stethoscope, ShieldCheck, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const SUGGESTED_PROMPTS = [
    'Why did my A1c go up from 7.6% to 8.4%?',
    'What should I ask my doctor at my next visit?',
    'Summarize my current vitals and medications',
    'When should I call the 24-hour nurse line?',
];

export default function HealthAssistantModal({
    open,
    onClose,
    initialMode = 'ai', // 'ai' | 'messages'
    initialPrompt = '',
    contextData = {},
}) {
    const [mode, setMode] = useState(initialMode);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState([]);
    const [careMessages, setCareMessages] = useState(() => {
        try {
            const saved = localStorage.getItem('medisync_care_messages');
            if (saved) {
                const parsed = JSON.parse(saved);
                return parsed.map((m) =>
                    m.sender === 'Dr. Siddharth Maharana'
                        ? { ...m, sender: 'Dr. Mahendra Prasad Tripathy' }
                        : m
                );
            }
        } catch { }
        return [
            {
                id: '1',
                sender: 'Dr. Mahendra Prasad Tripathy',
                role: 'Cardiology & Primary Care',
                time: 'Mon 8:10 AM',
                text: 'Your A1c went up from 7.6% to 8.4%, so your blood sugar has been higher on average since May. Keep taking your prescribed medication twice a day, and at your next visit we will review your morning readings and meals together.',
                fromDoctor: true,
            },
        ];
    });
    const [careInput, setCareInput] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        setMode(initialMode);
    }, [initialMode, open]);

    const buildAssistantReply = (question) => {
        const q = question.toLowerCase();
        const bp = contextData?.bp || '120/80';
        const pulse = contextData?.pulse || '72 bpm';
        const rxCount = contextData?.prescriptionsCount ?? 0;
        const nextAppt = contextData?.nextAppointmentLabel || 'your upcoming visit';

        if (q.includes('a1c') || q.includes('sugar') || q.includes('7.6') || q.includes('8.4')) {
            return `A1c reflects your average blood sugar over roughly 3 months. Moving from 7.6% to 8.4% suggests higher average glucose recently—often influenced by meal timing, stress, sleep, or missed doses. Keep taking your current medication as directed and bring a 7-day morning glucose log to ${nextAppt}.`;
        }
        if (q.includes('ask') || q.includes('question') || q.includes('visit')) {
            return `Here are 3 helpful questions to save for your doctor:\n1. Should we adjust my dose or timing based on my 8.4% A1c?\n2. What morning fasting target should I aim for before ${nextAppt}?\n3. Are there specific meal or activity swaps that fit my current plan?`;
        }
        if (q.includes('vital') || q.includes('medication') || q.includes('prescription') || q.includes('summar')) {
            return `Your latest recorded vitals show Blood Pressure ${bp} and Pulse ${pulse}. You currently have ${rxCount} active prescription${rxCount === 1 ? '' : 's'} on file, and your care team notes advise continuing your daily regimen consistently.`;
        }
        if (q.includes('call') || q.includes('urgent') || q.includes('nurse')) {
            return `Call the 24-hour nurse line at (614) 555-0142 today if your home blood sugar stays above 300 mg/dL, or if you feel unusually thirsty, nauseous, dizzy, or are passing a lot of urine.`;
        }
        return `Based on your MediSync record (BP ${bp}, Pulse ${pulse}, latest A1c 8.4%), your care team recommends continuing your prescribed plan and logging morning readings before your next visit. You can also message Dr. Tripathy directly in the Messages tab or book a video follow-up.`;
    };

    const sendAiQuery = (text) => {
        const trimmed = (text ?? input).trim();
        if (!trimmed) return;
        const userMsg = { id: Date.now().toString(), fromUser: true, text: trimmed };
        const replyMsg = {
            id: (Date.now() + 1).toString(),
            fromUser: false,
            text: buildAssistantReply(trimmed),
        };
        setMessages((prev) => [...prev, userMsg, replyMsg]);
        setInput('');
    };

    useEffect(() => {
        if (open && initialMode === 'ai' && initialPrompt) {
            sendAiQuery(initialPrompt);
        }
    }, [open, initialPrompt]);

    const sendCareMessage = () => {
        const trimmed = careInput.trim();
        if (!trimmed) return;
        const next = [
            ...careMessages,
            {
                id: Date.now().toString(),
                sender: 'You',
                role: 'Patient',
                time: 'Just now',
                text: trimmed,
                fromDoctor: false,
            },
        ];
        setCareMessages(next);
        localStorage.setItem('medisync_care_messages', JSON.stringify(next));
        setCareInput('');
    };

    return (
        <AnimatePresence>
            {open && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/35 backdrop-blur-sm p-4" onClick={onClose}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.96, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.96, y: 16 }}
                        transition={{ duration: 0.2 }}
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-2xl bg-white dark:bg-[#222429] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]"
                    >
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-slate-100 dark:border-white/[0.08] flex items-center justify-between bg-[#F8FAFC] dark:bg-[#1B1C20]">
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => setMode('ai')}
                                    className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                                        mode === 'ai'
                                            ? 'bg-[#2F7CF6] text-white shadow-sm'
                                            : 'bg-white dark:bg-[#2A2C32] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10'
                                    }`}
                                >
                                    <Sparkles size={14} />
                                    Ask Health AI
                                </button>
                                <button
                                    onClick={() => setMode('messages')}
                                    className={`flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
                                        mode === 'messages'
                                            ? 'bg-[#2F7CF6] text-white shadow-sm'
                                            : 'bg-white dark:bg-[#2A2C32] text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/10'
                                    }`}
                                >
                                    <MessageSquare size={14} />
                                    Care Team Messages
                                </button>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {mode === 'ai' ? (
                            <>
                                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAFCFF] dark:bg-[#18191D]">
                                    {messages.length === 0 ? (
                                        <div className="space-y-4">
                                            <div className="p-4 rounded-2xl bg-blue-50/70 dark:bg-blue-500/15 border border-blue-100 dark:border-blue-500/25 flex items-start gap-3">
                                                <div className="w-9 h-9 rounded-xl bg-[#2F7CF6] text-white flex items-center justify-center flex-shrink-0">
                                                    <Sparkles size={16} />
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-slate-900 dark:text-white">Ask about your health or a result</div>
                                                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed">
                                                        Get plain-language explanations drafted from your clinical record, vitals, and prescriptions. Always confirm treatment changes with your doctor.
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">Suggested questions</div>
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {SUGGESTED_PROMPTS.map((prompt) => (
                                                    <button
                                                        key={prompt}
                                                        onClick={() => sendAiQuery(prompt)}
                                                        className="text-left p-3.5 rounded-2xl bg-white dark:bg-[#222429] border border-slate-200/80 dark:border-white/[0.08] hover:border-blue-300 dark:hover:border-blue-500/40 hover:bg-blue-50/40 dark:hover:bg-[#2A2C32] transition-all text-xs font-medium text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2"
                                                    >
                                                        <span>{prompt}</span>
                                                        <ArrowRight size={13} className="text-blue-500 flex-shrink-0" />
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        messages.map((m) => (
                                            <div key={m.id} className={`flex ${m.fromUser ? 'justify-end' : 'justify-start'}`}>
                                                <div
                                                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                                                        m.fromUser
                                                            ? 'bg-[#2F7CF6] text-white'
                                                            : 'bg-white dark:bg-[#222429] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 shadow-sm'
                                                    }`}
                                                >
                                                    {m.text}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                                <div className="p-4 border-t border-slate-100 dark:border-white/[0.08] bg-white dark:bg-[#222429] flex items-center gap-2">
                                    <input
                                        value={input}
                                        onChange={(e) => setInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && sendAiQuery()}
                                        placeholder="Ask about your A1c, vitals, or medications..."
                                        className="flex-1 px-4 py-2.5 rounded-full bg-slate-100/80 dark:bg-[#2A2C32] text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/30"
                                    />
                                    <button
                                        onClick={() => sendAiQuery()}
                                        className="px-4 py-2.5 rounded-full bg-[#2F7CF6] text-white text-sm font-semibold hover:bg-blue-600 transition-colors flex items-center gap-1.5"
                                    >
                                        <Send size={14} /> Ask
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#FAFCFF] dark:bg-[#18191D]">
                                    {careMessages.map((msg) => (
                                        <div key={msg.id} className={`flex ${msg.fromDoctor ? 'justify-start' : 'justify-end'}`}>
                                            <div
                                                className={`max-w-[85%] rounded-2xl p-4 ${
                                                    msg.fromDoctor
                                                        ? 'bg-white dark:bg-[#222429] border border-slate-200 dark:border-white/10 text-slate-800 dark:text-slate-100 shadow-sm'
                                                        : 'bg-[#2F7CF6] text-white'
                                                }`}
                                            >
                                                <div className="flex items-center gap-2 mb-1.5">
                                                    {msg.fromDoctor && <Stethoscope size={13} className="text-blue-600 dark:text-blue-400" />}
                                                    <span className={`text-xs font-semibold ${msg.fromDoctor ? 'text-slate-900 dark:text-white' : 'text-blue-100'}`}>
                                                        {msg.sender}
                                                    </span>
                                                    <span className={`text-[11px] ${msg.fromDoctor ? 'text-slate-400' : 'text-blue-100/80'}`}>
                                                        · {msg.time}
                                                    </span>
                                                </div>
                                                <p className="text-sm leading-relaxed">{msg.text}</p>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/80 dark:bg-[#1F3526] border border-emerald-100 dark:border-emerald-500/20 text-xs text-emerald-800 dark:text-[#74D680]">
                                        <span className="flex items-center gap-2">
                                            <ShieldCheck size={14} className="text-emerald-600 dark:text-[#74D680]" />
                                            HIPAA-encrypted care thread · Need a live visit?
                                        </span>
                                        <button
                                            onClick={() => {
                                                onClose();
                                                navigate('/patient/book');
                                            }}
                                            className="font-semibold text-emerald-700 dark:text-emerald-300 hover:underline"
                                        >
                                            Book appointment →
                                        </button>
                                    </div>
                                </div>
                                <div className="p-4 border-t border-slate-100 dark:border-white/[0.08] bg-white dark:bg-[#222429] flex items-center gap-2">
                                    <input
                                        value={careInput}
                                        onChange={(e) => setCareInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && sendCareMessage()}
                                        placeholder="Write a message to your care team..."
                                        className="flex-1 px-4 py-2.5 rounded-full bg-slate-100/80 dark:bg-[#2A2C32] text-sm text-slate-900 dark:text-white placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-500/30"
                                    />
                                    <button
                                        onClick={sendCareMessage}
                                        className="px-4 py-2.5 rounded-full bg-[#2F7CF6] text-white text-sm font-semibold hover:bg-blue-600 transition-colors flex items-center gap-1.5"
                                    >
                                        <Send size={14} /> Send
                                    </button>
                                </div>
                            </>
                        )}
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
}
