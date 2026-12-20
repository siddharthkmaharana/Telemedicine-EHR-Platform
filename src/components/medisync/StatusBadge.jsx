import React from 'react';

const config = {
    pending: { label: 'Pending', bg: '#FFEDD5', text: '#C2410C', dot: '#F97316' },
    confirmed: { label: 'Confirmed', bg: '#DCFCE7', text: '#15803D', dot: '#22C55E' },
    approved: { label: 'Approved', bg: '#DCFCE7', text: '#15803D', dot: '#22C55E' },
    completed: { label: 'Completed', bg: '#EFF6FF', text: '#1D4ED8', dot: '#3B82F6' },
    cancelled: { label: 'Cancelled', bg: '#FEE2E2', text: '#B91C1C', dot: '#EF4444' },
    active: { label: 'Active', bg: '#DCFCE7', text: '#15803D', dot: '#22C55E' },
    inactive: { label: 'Inactive', bg: '#F1F5F9', text: '#64748B', dot: '#94A3B8' },
    expired: { label: 'Expired', bg: '#FEE2E2', text: '#B91C1C', dot: '#EF4444' },
};

export default function StatusBadge({ status, size = 'sm' }) {
    const c = config[status] || config.pending;
    return (
        <span
            className={`inline-flex items-center gap-1.5 font-semibold rounded-full ${size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-sm'}`}
            style={{ background: c.bg, color: c.text }}
        >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: c.dot }} />
            {c.label}
        </span>
    );
}
