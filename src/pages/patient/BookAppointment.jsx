import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle, Star, ChevronLeft, Stethoscope } from 'lucide-react';
import apiClient from '@/lib/api';
import { format, addDays } from 'date-fns';

const SPECIALIZATIONS = ['Cardiology', 'Dermatology', 'General', 'Neurology', 'Orthopedics', 'Pediatrics', 'Gynecology', 'Psychiatry', 'Ophthalmology', 'ENT'];
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00'];

export default function BookAppointment() {
    const [step, setStep] = useState(1);
    const [specialization, setSpecialization] = useState('');
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [selectedDate, setSelectedDate] = useState('');
    const [selectedTime, setSelectedTime] = useState('');
    const [bookedSlots, setBookedSlots] = useState([]);
    const [loading, setLoading] = useState(false);
    const [confirmed, setConfirmed] = useState(false);
    const [chiefComplaint, setChiefComplaint] = useState('');

    const today = new Date();
    const dateOptions = Array.from({ length: 14 }, (_, i) => format(addDays(today, i), 'yyyy-MM-dd'));

    useEffect(() => {
        if (specialization) {
            apiClient.get(`/doctors?specialization=${specialization}`).then(res => setDoctors(res.data || []));
        }
    }, [specialization]);

    useEffect(() => {
        if (selectedDoctor && selectedDate) {
            apiClient.get(`/appointments/doctor/${selectedDoctor._id}?date=${selectedDate}`)
                .then(res => setBookedSlots((res.data || []).map(a => a.startTime)));
        }
    }, [selectedDoctor, selectedDate]);

    const handleConfirm = async () => {
        setLoading(true);
        try {
            await apiClient.post('/appointments', {
                doctorId: selectedDoctor._id,
                startTime: `${selectedDate}T${selectedTime}:00Z`,
                endTime: `${selectedDate}T${selectedTime.split(':')[0]}:${selectedTime.split(':')[1] === '00' ? '30' : '00'}:00Z`,
                notes: chiefComplaint,
            });
            setLoading(false);
            setConfirmed(true);
        } catch (err) {
            console.error('Booking failed', err);
            setLoading(false);
        }
    };

    if (confirmed) {
        return (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6 bg-emerald-50 border-2 border-emerald-500">
                    <CheckCircle size={38} className="text-emerald-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Appointment Confirmed!</h2>
                <p className="text-slate-500 dark:text-slate-400 mb-6">Your visit has been scheduled with MediSync.</p>
                <div className="card-surface p-6 text-left w-full max-w-sm space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Doctor</span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                            {selectedDoctor?.full_name || `Dr. ${selectedDoctor?.userId?.firstName || ''} ${selectedDoctor?.userId?.lastName || ''}`}
                        </span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Date</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{selectedDate}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500 dark:text-slate-400">Time</span>
                        <span className="font-semibold text-slate-900 dark:text-white">{selectedTime}</span>
                    </div>
                </div>
                <button
                    onClick={() => { setStep(1); setConfirmed(false); setSpecialization(''); setSelectedDoctor(null); setSelectedDate(''); setSelectedTime(''); }}
                    className="mt-6 px-6 py-3 rounded-full font-semibold text-sm bg-[#2F7CF6] text-white hover:bg-blue-600 shadow-sm"
                >
                    Book Another Visit
                </button>
            </motion.div>
        );
    }

    return (
        <div className="max-w-3xl space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Plan &amp; Book a Visit</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Choose a specialty, doctor, and time slot for your telehealth or clinic visit</p>
            </div>

            <div className="card-surface p-6 lg:p-8">
                <div className="flex items-center gap-2 mb-8">
                    {[1, 2, 3, 4, 5].map(s => (
                        <React.Fragment key={s}>
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                                    s <= step ? 'bg-[#2F7CF6] text-white shadow-sm' : 'bg-slate-100 dark:bg-[#2A2C32] text-slate-400'
                                }`}
                            >
                                {s < step ? <CheckCircle size={14} /> : s}
                            </div>
                            {s < 5 && <div className="flex-1 h-0.5 rounded-full" style={{ background: s < step ? '#2F7CF6' : 'rgba(148,163,184,0.25)' }} />}
                        </React.Fragment>
                    ))}
                </div>

                <AnimatePresence mode="wait">
                    {step === 1 && (
                        <motion.div key="step1" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Select Specialization</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">What type of doctor do you need?</p>
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                                {SPECIALIZATIONS.map(spec => (
                                    <button
                                        key={spec}
                                        onClick={() => { setSpecialization(spec); setStep(2); }}
                                        className={`p-4 rounded-2xl text-sm font-semibold text-left transition-all border ${
                                            specialization === spec
                                                ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-300 dark:border-blue-500/40 text-[#2F7CF6] dark:text-blue-300'
                                                : 'bg-[#F8FAFC] dark:bg-[#2A2C32] border-slate-200/70 dark:border-white/[0.07] text-slate-800 dark:text-slate-200 hover:border-blue-300 dark:hover:border-blue-500/40 hover:bg-blue-50/40 dark:hover:bg-[#31343C]'
                                        }`}
                                    >
                                        <Stethoscope size={16} className="mb-2 text-[#2F7CF6] dark:text-blue-400" />
                                        {spec}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div key="step2" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                            <button onClick={() => setStep(1)} className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4 hover:text-slate-900 dark:hover:text-white">
                                <ChevronLeft size={15} /> Back
                            </button>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Select Doctor</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">{specialization} specialists available</p>
                            {doctors.length === 0 ? (
                                <div className="p-8 rounded-2xl bg-slate-50 dark:bg-[#2A2C32] border border-slate-100 dark:border-white/[0.06] text-center text-sm text-slate-500 dark:text-slate-400">
                                    No doctors found for this specialization. Seed sample data in <code className="font-semibold">server/seed.js</code> or try Cardiology.
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {doctors.map(doc => {
                                        const docName = doc.full_name || `Dr. ${doc.userId?.firstName || ''} ${doc.userId?.lastName || ''}`.trim();
                                        return (
                                            <button
                                                key={doc._id || doc.id}
                                                onClick={() => { setSelectedDoctor(doc); setStep(3); }}
                                                className="w-full p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] border border-slate-200/80 dark:border-white/[0.07] hover:border-blue-300 dark:hover:border-blue-500/40 hover:bg-blue-50/30 dark:hover:bg-[#31343C] flex items-center gap-4 text-left transition-all"
                                            >
                                                <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-500/20 text-[#2F7CF6] dark:text-blue-300 flex items-center justify-center font-bold text-lg">
                                                    {docName.charAt(0) || 'D'}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="font-semibold text-slate-900 dark:text-white">{docName}</div>
                                                    <div className="text-xs text-slate-500 dark:text-slate-400">{doc.specialization} · {doc.experience_years || 5} years exp</div>
                                                    <div className="flex items-center gap-1 mt-1">
                                                        {Array.from({ length: 5 }, (_, i) => (
                                                            <Star key={i} size={11} fill={i < Math.floor(doc.rating || 4.8) ? '#F59E0B' : 'none'} color="#F59E0B" />
                                                        ))}
                                                        <span className="text-xs text-slate-500 dark:text-slate-400 ml-1">{doc.rating || 4.8}</span>
                                                    </div>
                                                </div>
                                                <span className="text-xs px-3 py-1 rounded-full font-semibold bg-emerald-50 dark:bg-[#1F3526] text-emerald-700 dark:text-[#74D680]">
                                                    Available
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div key="step3" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                            <button onClick={() => setStep(2)} className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4 hover:text-slate-900 dark:hover:text-white">
                                <ChevronLeft size={15} /> Back
                            </button>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Select Date</h2>
                            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2 mb-4">
                                {dateOptions.map(date => {
                                    const d = new Date(date);
                                    const active = selectedDate === date;
                                    return (
                                        <button
                                            key={date}
                                            onClick={() => { setSelectedDate(date); setStep(4); }}
                                            className={`p-3 rounded-2xl text-center transition-all border ${
                                                active
                                                    ? 'bg-[#2F7CF6] text-white border-[#2F7CF6] shadow-sm'
                                                    : 'bg-[#F8FAFC] dark:bg-[#2A2C32] text-slate-800 dark:text-slate-200 border-slate-200/80 dark:border-white/[0.07] hover:border-blue-300'
                                            }`}
                                        >
                                            <div className={`text-xs ${active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>{format(d, 'EEE')}</div>
                                            <div className="text-lg font-bold">{format(d, 'd')}</div>
                                            <div className={`text-xs ${active ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>{format(d, 'MMM')}</div>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}

                    {step === 4 && (
                        <motion.div key="step4" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                            <button onClick={() => setStep(3)} className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4 hover:text-slate-900 dark:hover:text-white">
                                <ChevronLeft size={15} /> Back
                            </button>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-1">Select Time</h2>
                            <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">30-minute slots available on {selectedDate}</p>
                            <div className="grid grid-cols-4 gap-2.5">
                                {TIME_SLOTS.map(time => {
                                    const isBooked = bookedSlots.includes(time);
                                    const active = selectedTime === time;
                                    return (
                                        <button
                                            key={time}
                                            onClick={() => { if (!isBooked) { setSelectedTime(time); setStep(5); } }}
                                            disabled={isBooked}
                                            className={`py-3 rounded-xl text-sm font-semibold border transition-all ${
                                                isBooked
                                                    ? 'bg-slate-100 dark:bg-white/[0.03] text-slate-300 dark:text-slate-600 border-slate-100 dark:border-white/[0.04] line-through cursor-not-allowed'
                                                    : active
                                                        ? 'bg-[#2F7CF6] text-white border-[#2F7CF6]'
                                                        : 'bg-[#F8FAFC] dark:bg-[#2A2C32] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-white/[0.08] hover:border-blue-300'
                                            }`}
                                        >
                                            {time}
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}

                    {step === 5 && (
                        <motion.div key="step5" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }}>
                            <button onClick={() => setStep(4)} className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4 hover:text-slate-900 dark:hover:text-white">
                                <ChevronLeft size={15} /> Back
                            </button>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-5">Confirm Booking</h2>
                            <div className="p-5 rounded-2xl bg-[#F8FAFC] dark:bg-[#2A2C32] border border-slate-200/70 dark:border-white/[0.07] space-y-3 mb-5">
                                {[
                                    { label: 'Doctor', value: selectedDoctor?.full_name || `Dr. ${selectedDoctor?.userId?.firstName || ''} ${selectedDoctor?.userId?.lastName || ''}` },
                                    { label: 'Specialization', value: specialization },
                                    { label: 'Date', value: selectedDate },
                                    { label: 'Time', value: selectedTime },
                                    { label: 'Duration', value: '30 minutes' },
                                ].map(item => (
                                    <div key={item.label} className="flex justify-between text-sm">
                                        <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
                                        <span className="font-semibold text-slate-900 dark:text-white">{item.value}</span>
                                    </div>
                                ))}
                                <div className="pt-2">
                                    <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1.5 block">Chief Complaint (optional)</label>
                                    <textarea
                                        value={chiefComplaint}
                                        onChange={e => setChiefComplaint(e.target.value)}
                                        placeholder="Briefly describe your concern or questions..."
                                        rows={3}
                                        className="w-full px-3.5 py-2.5 rounded-xl text-sm text-slate-900 dark:text-white placeholder-slate-400 bg-white dark:bg-[#222429] border border-slate-200 dark:border-white/10 outline-none resize-none focus:border-blue-400"
                                    />
                                </div>
                            </div>
                            <motion.button
                                onClick={handleConfirm}
                                disabled={loading}
                                whileHover={{ scale: 1.01 }}
                                whileTap={{ scale: 0.98 }}
                                className="w-full py-3.5 rounded-full font-semibold text-white bg-[#2F7CF6] hover:bg-blue-600 shadow-sm disabled:opacity-50"
                            >
                                {loading ? 'Confirming...' : 'Confirm Booking'}
                            </motion.button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
