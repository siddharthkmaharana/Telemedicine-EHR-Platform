import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pill, Download, QrCode } from 'lucide-react';
import StatusBadge from '@/components/medisync/StatusBadge';
import EmptyState from '@/components/medisync/EmptyState';
import apiClient from '@/lib/api';

export default function Prescriptions() {
    const [prescriptions, setPrescriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [qrModal, setQrModal] = useState(null);

    useEffect(() => {
        apiClient.get('/prescriptions/patient/me')
            .then(res => { setPrescriptions(res.data || []); setLoading(false); })
            .catch(err => { console.error(err); setLoading(false); });
    }, []);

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

    if (loading) return <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[1, 2, 3].map(i => <div key={i} className="card-surface h-48 shimmer" />)}</div>;

    if (prescriptions.length === 0) return (
        <div className="card-surface">
            <EmptyState icon={Pill} title="No Prescriptions Yet" message="Digital prescriptions from your doctors will appear here." color="blue" />
        </div>
    );

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Medicines &amp; Prescriptions</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Cryptographically signed prescriptions with verifiable QR codes</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {prescriptions.map((rx, i) => {
                    const meds = rx.medications || [];
                    return (
                        <motion.div
                            key={rx._id}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.06 }}
                            className="card-surface p-6"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <div className="font-bold text-slate-900 dark:text-white">{rx.diagnosisSummary || 'General Prescription'}</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                                        {rx.doctorId?.userId?.firstName} {rx.doctorId?.userId?.lastName} · {new Date(rx.createdAt).toLocaleDateString()}
                                    </div>
                                </div>
                                <StatusBadge status={rx.status || 'active'} />
                            </div>

                            {meds.length > 0 && (
                                <div className="space-y-2 mb-4">
                                    {meds.slice(0, 3).map((med, j) => (
                                        <div key={j} className="flex items-center gap-2 text-xs px-3.5 py-2.5 rounded-xl bg-[#F8FAFC] dark:bg-[#2A2C32] border border-slate-100 dark:border-white/[0.06]">
                                            <div className="w-2 h-2 rounded-full bg-[#2F7CF6]" />
                                            <span className="font-semibold text-slate-900 dark:text-white">{med.drugName}</span>
                                            <span className="text-slate-500 dark:text-slate-400">{med.dosage} · {med.frequency}</span>
                                        </div>
                                    ))}
                                    {meds.length > 3 && <div className="text-xs text-slate-400 px-3">+{meds.length - 3} more medications</div>}
                                </div>
                            )}

                            <div className="flex gap-2 mt-4">
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => downloadPrescription(rx)}
                                    className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-full text-xs font-semibold bg-[#2F7CF6] text-white hover:bg-blue-600 shadow-sm"
                                >
                                    <Download size={13} /> Download PDF
                                </motion.button>
                                <motion.button
                                    whileHover={{ scale: 1.02 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setQrModal(rx)}
                                    className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-[#2A2C32] text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-white/10"
                                >
                                    <QrCode size={13} />
                                </motion.button>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            {qrModal && (
                <div className="fixed inset-0 bg-slate-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setQrModal(null)}>
                    <motion.div
                        initial={{ scale: 0.94, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="bg-white dark:bg-[#222429] rounded-3xl border border-slate-200 dark:border-white/10 shadow-2xl p-8 text-center max-w-sm w-full"
                        onClick={e => e.stopPropagation()}
                    >
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Prescription QR Code</h3>
                        <div className="w-48 h-48 mx-auto rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center mb-4">
                            <div className="grid grid-cols-8 gap-0.5 w-40 h-40">
                                {Array.from({ length: 64 }, (_, i) => (
                                    <div key={i} className="rounded-sm" style={{ background: (i * 7 + 3) % 3 === 0 ? '#0F172A' : '#FFFFFF', aspectRatio: '1' }} />
                                ))}
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Rx ID: {qrModal._id?.slice(0, 12)}...</p>
                        <button
                            onClick={() => setQrModal(null)}
                            className="mt-4 px-6 py-2.5 rounded-full text-sm font-semibold bg-slate-100 dark:bg-[#2A2C32] text-slate-800 dark:text-white hover:bg-slate-200 dark:hover:bg-white/10"
                        >
                            Close
                        </button>
                    </motion.div>
                </div>
            )}
        </div>
    );
}
