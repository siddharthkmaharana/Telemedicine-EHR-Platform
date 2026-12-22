import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, Video } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { format, parseISO } from 'date-fns';

export default function AppointmentCard({ appointment, onJoin, perspective = 'patient', index = 0 }) {
    const now = new Date();
    const startTime = appointment.startTime
        ? new Date(appointment.startTime)
        : new Date(`${appointment.date}T${appointment.start_time}`);
    const diff = (startTime - now) / 60000;
    const canJoin = (appointment.status === 'confirmed' || appointment.status === 'approved') && diff <= 10 && diff >= -60;

    const displayName = perspective === 'patient'
        ? (appointment.doctor_name || `${appointment.doctorId?.userId?.firstName || 'Dr.'} ${appointment.doctorId?.userId?.lastName || ''}`.trim())
        : (appointment.patient_name || `${appointment.patientId?.userId?.firstName || 'Patient'} ${appointment.patientId?.userId?.lastName || ''}`.trim());

    const subtitle = perspective === 'patient'
        ? (appointment.doctor_specialization || appointment.doctorId?.specialization || 'Consultation')
        : 'Patient';

    const dateLabel = appointment.startTime
        ? format(parseISO(appointment.startTime), 'MMM d, yyyy')
        : appointment.date
            ? format(parseISO(appointment.date), 'MMM d, yyyy')
            : '-';

    const timeLabel = appointment.startTime
        ? format(parseISO(appointment.startTime), 'HH:mm')
        : appointment.start_time || '-';

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="card-surface p-5 flex flex-col gap-3 hover:border-blue-200 dark:hover:border-blue-500/40 transition-all"
        >
            <div className="flex items-start justify-between">
                <div>
                    <div className="font-semibold text-slate-900 dark:text-white">{displayName}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</div>
                </div>
                <StatusBadge status={appointment.status} />
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1.5">
                    <Calendar size={13} />
                    {dateLabel}
                </span>
                <span className="flex items-center gap-1.5">
                    <Clock size={13} />
                    {timeLabel}
                </span>
            </div>
            {(appointment.chief_complaint || appointment.notes) && (
                <div className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-[#2A2C32] border border-slate-100 dark:border-white/[0.06] rounded-xl px-3 py-2">
                    {appointment.chief_complaint || appointment.notes}
                </div>
            )}
            {onJoin && (
                <button
                    onClick={() => onJoin(appointment)}
                    disabled={!canJoin}
                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                        canJoin
                            ? 'bg-[#2F7CF6] text-white hover:bg-blue-600 shadow-sm'
                            : 'bg-slate-100 dark:bg-[#2A2C32] text-slate-400 dark:text-slate-500 cursor-not-allowed'
                    }`}
                >
                    <Video size={14} />
                    {canJoin ? 'Join Video Room' : diff > 10 ? `Starts in ${Math.ceil(diff)} min` : 'Scheduled Visit'}
                </button>
            )}
        </motion.div>
    );
}
