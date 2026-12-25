import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Sidebar from './Sidebar';
import TopBar from './TopBar';
import HealthAssistantModal from './HealthAssistantModal';

export default function DashboardLayout({
    navItems,
    accentColor,
    role,
    title,
    subtitle,
    counts,
    assistantContext,
    children,
}) {
    const [assistantOpen, setAssistantOpen] = useState(false);
    const [assistantMode, setAssistantMode] = useState('ai');
    const [assistantPrompt, setAssistantPrompt] = useState('');

    const openAssistant = (prompt = '') => {
        setAssistantMode('ai');
        setAssistantPrompt(typeof prompt === 'string' ? prompt : '');
        setAssistantOpen(true);
    };

    const openMessages = () => {
        setAssistantMode('messages');
        setAssistantPrompt('');
        setAssistantOpen(true);
    };

    const sidebarWidth = role === 'patient' ? 276 : 244;

    return (
        <div className="flex min-h-screen bg-[#F3F6FA] dark:bg-[#18191D] text-slate-900 dark:text-slate-100 transition-colors duration-200">
            <Sidebar
                navItems={navItems}
                accentColor={accentColor}
                role={role}
                counts={counts}
                onOpenAssistant={openAssistant}
                onOpenMessages={openMessages}
            />
            <div className="flex-1 flex flex-col min-w-0" style={{ marginLeft: sidebarWidth }}>
                <TopBar
                    title={title}
                    subtitle={subtitle}
                    role={role}
                    navItems={navItems}
                    onOpenAssistant={openAssistant}
                />
                <motion.main
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex-1 px-5 lg:px-7 pt-1.5 pb-6 overflow-x-hidden max-w-[1440px] w-full mx-auto"
                >
                    {typeof children === 'function'
                        ? children({ openAssistant, openMessages })
                        : children}
                </motion.main>
            </div>

            {role === 'patient' && (
                <HealthAssistantModal
                    open={assistantOpen}
                    onClose={() => setAssistantOpen(false)}
                    initialMode={assistantMode}
                    initialPrompt={assistantPrompt}
                    contextData={assistantContext}
                />
            )}
        </div>
    );
}
