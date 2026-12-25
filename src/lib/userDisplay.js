export function getFirstNameFromEmail(email = '') {
    if (!email || typeof email !== 'string') return '';
    const local = email.split('@')[0] || '';
    const token = local.split(/[._+-]+/)[0]?.replace(/\d+$/g, '') || '';
    if (!token) return '';
    return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
}

export function getPatientDisplayName(user = {}, patient = null) {
    const email = patient?.userId?.email || user?.email || '';
    const isDemo = Boolean(user?.isDemo) || email.toLowerCase() === 'patient@medisync.com';
    const rawFirst = patient?.userId?.firstName || user?.firstName || '';
    const rawLast = patient?.userId?.lastName || user?.lastName || '';
    const isPlaceholder =
        (rawFirst.toLowerCase() === 'john' && (!rawLast || rawLast.toLowerCase() === 'doe')) ||
        (rawFirst.toLowerCase() === 'rohan' && rawLast.toLowerCase() === 'verma');

    if (isDemo) {
        if (rawFirst && !isPlaceholder) {
            return `${rawFirst}${rawLast ? ` ${rawLast}` : ''}`.trim();
        }
        return 'Siddharth';
    }

    const emailFirst = getFirstNameFromEmail(email);
    if (emailFirst) return emailFirst;

    if (rawFirst && !isPlaceholder) {
        return `${rawFirst}${rawLast ? ` ${rawLast}` : ''}`.trim();
    }
    return 'Siddharth';
}
