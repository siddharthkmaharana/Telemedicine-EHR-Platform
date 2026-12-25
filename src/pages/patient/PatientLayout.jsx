import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { FlaskConical, Activity, Pill, Calendar, FileText, Video, User } from 'lucide-react';
import DashboardLayout from '@/components/medisync/DashboardLayout';
import { useCurrentUser } from '@/lib/useCurrentUser';
import { getPatientDisplayName } from '@/lib/userDisplay';
import apiClient from '@/lib/api';

const NAV_ITEMS = [
    { path: '/patient', label: 'Results', shortLabel: 'Results', icon: FlaskConical },
    { path: '/patient/readings', label: 'Readings', shortLabel: 'Readings', icon: Activity },
    { path: '/patient/prescriptions', label: 'Medicines', shortLabel: 'Medicines', icon: Pill },
    { path: '/patient/book', label: 'Plan and visits', shortLabel: 'Plan and visits', icon: Calendar },
    { path: '/patient/records', label: 'Record', shortLabel: 'Record', icon: FileText },
    { path: '/patient/video', label: 'Video Care', shortLabel: 'Video', icon: Video },
    { path: '/patient/profile', label: 'My Profile', shortLabel: 'Profile', icon: User },
];

export default function PatientLayout() {
    const user = useCurrentUser('patient');
    const location = useLocation();
    const [counts, setCounts] = useState({ '/patient': 2 });
    const [assistantContext, setAssistantContext] = useState({});

    useEffect(() => {
        if (!user) return;
        Promise.allSettled([
            apiClient.get('/appointments/patient/me'),
            apiClient.get('/prescriptions/patient/me'),
            apiClient.get(`/patients/${user.userId || ''}`),
        ]).then(([apptsRes, rxsRes, ptRes]) => {
            const appts = apptsRes.status === 'fulfilled' ? apptsRes.value.data || [] : [];
            const rxs = rxsRes.status === 'fulfilled' ? rxsRes.value.data || [] : [];
            const pt = ptRes.status === 'fulfilled' ? ptRes.value.data : null;

            const upcomingCount = appts.filter(a => ['confirmed', 'approved', 'pending'].includes(a.status)).length;
            setCounts({
                '/patient': 2,
                '/patient/prescriptions': rxs.length,
                '/patient/book': upcomingCount,
            });
            setAssistantContext({
                bp: pt?.last_vitals_bp || '120/80',
                pulse: pt?.last_vitals_pulse || '72 bpm',
                prescriptionsCount: rxs.length,
                nextAppointmentLabel: upcomingCount > 0 ? 'your upcoming visit' : 'your 4 Dec visit',
            });
        });
    }, [user]);

    if (!user) return null;

    const hours = new Date().getHours();
    const greeting = hours < 12 ? 'Good morning' : hours < 17 ? 'Good afternoon' : 'Good evening';
    const patientFirst = getPatientDisplayName(user).split(' ')[0];
    const todayFormatted = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

    const routeHeaders = {
        '/patient': {
            title: `${greeting}, ${patientFirst}`,
            subtitle: `${todayFormatted} · MediSync Primary Care`,
        },
        '/patient/readings': {
            title: 'Readings',
            subtitle: 'From your cuff, glucometer, and manual logs',
        },
        '/patient/prescriptions': {
            title: 'Medicines & Prescriptions',
            subtitle: 'Cryptographically signed prescriptions with verifiable QR codes',
        },
        '/patient/book': {
            title: 'Plan & Book a Visit',
            subtitle: 'Choose a specialty, doctor, and time slot for your telehealth or clinic visit',
        },
        '/patient/records': {
            title: 'Clinical Record',
            subtitle: 'AES-256 encrypted visit summaries, labs, and diagnostic reports',
        },
        '/patient/video': {
            title: 'Video Consultations',
            subtitle: 'Encrypted peer-to-peer WebRTC telehealth rooms',
        },
        '/patient/profile': {
            title: 'My Profile',
            subtitle: 'Personal health details, allergies, and emergency contacts',
        },
    };

    const activeHeader = routeHeaders[location.pathname] || routeHeaders['/patient'];

    return (
        <DashboardLayout
            navItems={NAV_ITEMS}
            accentColor="#2F7CF6"
            role="patient"
            title={activeHeader.title}
            subtitle={activeHeader.subtitle}
            counts={counts}
            assistantContext={assistantContext}
        >
            {({ openAssistant, openMessages }) => (
                <Outlet context={{ openAssistant, openMessages }} />
            )}
        </DashboardLayout>
    );
}
