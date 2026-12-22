import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileText, Lock, ChevronRight, Upload, X } from 'lucide-react';
import apiClient from '@/lib/api';
import EmptyState from '@/components/medisync/EmptyState';

export default function HealthRecords() {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState(null);
    const user = JSON.parse(localStorage.getItem('medisync_user') || '{}');

    useEffect(() => {
        apiClient.get(`/records/${user.userId || ''}`)
            .then(res => { setRecords(res.data || []); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Clinical Record</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">AES-256 encrypted visit summaries, labs, and diagnostic reports</p>
                </div>
                <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-[#2F7CF6] text-white shadow-sm hover:bg-blue-600"
                >
                    <Upload size={14} /> Upload Report
                </motion.button>
            </div>

            {loading ? (
                <div className="space-y-3">
                    {[1, 2, 3].map(i => <div key={i} className="card-surface p-5 h-20 shimmer" />)}
                </div>
            ) : records.length === 0 ? (
                <div className="card-surface">
                    <EmptyState icon={FileText} title="No Health Records Yet" message="Your medical records from consultations and labs will appear here." color="blue" />
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-3">
                        {records.map((record, i) => (
                            <motion.button
                                key={record._id || record.id || i}
                                onClick={() => setSelected(record)}
                                initial={{ opacity: 0, x: -12 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className={`w-full card-surface p-5 flex items-start gap-4 text-left transition-all hover:border-blue-300 ${
                                    (selected?._id || selected?.id) === (record._id || record.id) ? 'border-blue-400 ring-2 ring-blue-100' : ''
                                }`}
                            >
                                <div className="flex flex-col items-center gap-1.5 mt-1">
                                    <div className="w-3 h-3 rounded-full bg-[#2F7CF6]" />
                                    {i < records.length - 1 && <div className="w-px h-10 bg-slate-200" />}
                                </div>
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="text-sm font-semibold text-slate-900 dark:text-white">{record.diagnosis || 'General Checkup'}</span>
                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-[#1F3526] text-emerald-700 dark:text-[#74D680]">
                                            <Lock size={10} /> PHI Encrypted
                                        </span>
                                    </div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">{record.doctor_name} · {record.doctor_specialization}</div>
                                    <div className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">{record.visit_date}</div>
                                </div>
                                <ChevronRight size={16} className="text-slate-400" />
                            </motion.button>
                        ))}
                    </div>

                    <AnimatePresence>
                        {selected && (
                            <motion.div
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 16 }}
                                className="card-surface p-6 h-fit"
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Details</h3>
                                    <button onClick={() => setSelected(null)} className="text-slate-400 hover:text-slate-700 dark:hover:text-white">
                                        <X size={16} />
                                    </button>
                                </div>
                                <div className="space-y-4 text-sm">
                                    <div>
                                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Chief Complaint</div>
                                        <div className="text-slate-800 dark:text-slate-200">{selected.chief_complaint || 'General consultation'}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Diagnosis</div>
                                        <div className="text-slate-800 dark:text-slate-200">{selected.diagnosis || 'See notes'}</div>
                                    </div>
                                    {selected.treatment_plan && (
                                        <div>
                                            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Treatment Plan</div>
                                            <div className="text-slate-800 dark:text-slate-200">{selected.treatment_plan}</div>
                                        </div>
                                    )}
                                    {selected.notes && (
                                        <div>
                                            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Doctor Notes</div>
                                            <div className="text-slate-800 dark:text-slate-200">{selected.notes}</div>
                                        </div>
                                    )}
                                    <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-[#1F3526] border border-emerald-100 dark:border-emerald-500/20">
                                        <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-[#74D680]">
                                            <Lock size={12} />
                                            This record is AES-256 encrypted and HIPAA compliant
                                        </div>
                                    </div>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
}
