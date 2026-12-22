import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Video, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import apiClient from '@/lib/api';
import StatusBadge from '@/components/medisync/StatusBadge';
import EmptyState from '@/components/medisync/EmptyState';

export default function VideoConsultation() {
    const [appointments, setAppointments] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        apiClient.get('/appointments/patient/me')
            .then(res => {
                setAppointments((res.data || []).filter(a => a.status === 'approved' || a.status === 'confirmed'));
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const joinRoom = (apptId) => navigate(`/consultation/${apptId}`);
    const now = new Date();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Video Consultations</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Encrypted peer-to-peer WebRTC telehealth rooms</p>
            </div>

            {loading ? (
                <div className="space-y-3">{[1, 2].map(i => <div key={i} className="card-surface h-28 shimmer" />)}</div>
            ) : appointments.length === 0 ? (
                <div className="card-surface">
                    <EmptyState
                        icon={Video}
                        title="No Video Appointments"
                        message="Confirmed appointments will appear here with a join button."
                        color="blue"
                        action={() => navigate('/patient/book')}
                        actionLabel="Book Video Visit"
                    />
                </div>
            ) : (
                <div className="space-y-4 max-w-2xl">
                    {appointments.map((appt, i) => {
                        const startTime = new Date(appt.startTime);
                        const diff = (startTime - now) / 60000;
                        const canJoin = diff <= 10 && diff >= -60;

                        return (
                            <motion.div
                                key={appt._id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.08 }}
                                className="card-surface p-6"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <div className="font-bold text-slate-900 dark:text-white">
                                            {appt.doctorId?.userId?.firstName} {appt.doctorId?.userId?.lastName}
                                        </div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{appt.doctorId?.specialization}</div>
                                    </div>
                                    <StatusBadge status={appt.status} />
                                </div>
                                <div className="flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400 mb-4">
                                    <span className="flex items-center gap-1.5">
                                        <Clock size={13} />
                                        {new Date(appt.startTime).toLocaleString()}
                                    </span>
                                </div>
                                {!canJoin && diff > 0 && (
                                    <div className="text-sm text-amber-600 mb-3 flex items-center gap-2 font-medium">
                                        <Clock size={14} />
                                        Starts in {Math.ceil(diff)} minute{Math.ceil(diff) !== 1 ? 's' : ''}
                                    </div>
                                )}
                                <motion.button
                                    whileHover={canJoin ? { scale: 1.01 } : {}}
                                    whileTap={canJoin ? { scale: 0.98 } : {}}
                                    onClick={() => canJoin && joinRoom(appt._id)}
                                    disabled={!canJoin}
                                    className={`w-full py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition-all ${
                                        canJoin
                                            ? 'bg-[#2F7CF6] text-white hover:bg-blue-600 shadow-sm cursor-pointer'
                                            : 'bg-slate-100 dark:bg-[#2A2C32] text-slate-400 dark:text-slate-500 cursor-not-allowed'
                                    }`}
                                >
                                    <Video size={16} />
                                    {canJoin ? 'Join Room Now' : diff > 10 ? 'Opens 10 min before' : 'Session Ended'}
                                </motion.button>
                            </motion.div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
