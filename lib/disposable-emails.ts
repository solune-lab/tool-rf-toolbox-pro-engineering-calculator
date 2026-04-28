const disposableEmailDomains = new Set([
    'mailinator.com', 'temp-mail.org', 'guerrillamail.com', '10minutemail.com',
    'tempmail.com', 'getnada.com', 'throwawaymail.com', 'yopmail.com',
    'fakemail.net', 'dispostable.com', 'emailondeck.com', 'sharklasers.com',
    'mailsac.com', 'mohmal.com', 'mytemp.email', 'tempmailo.com',
    'tmail.ai', 'tmail.ws', 'mail.tm', 'tempr.email',
    // Add more if needed
]);

export function isDisposableEmail(email: string): boolean {
    if (!email || !email.includes('@')) {
        return false;
    }
    const domain = email.split('@')[1].toLowerCase();
    return disposableEmailDomains.has(domain);
}