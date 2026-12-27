import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useSession } from '@/lib/SessionContext';

/**
 * Logs a sign-in for every user (who, when, IP and approximate location) into
 * the audit trail shown under User Access -> Audit Log.
 *
 * One entry per user per calendar day per browser: that records anyone signing
 * in, and also picks up people who were already signed in (or keep the app open
 * across days) the next time they load a page.
 */
export default function LoginTracker() {
  const { user } = useSession();
  const email = user?.email;

  useEffect(() => {
    if (!email) return;
    const day = new Date().toISOString().slice(0, 10);
    const key = `pmo_login_logged:${email}:${day}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
    } catch {
      // storage blocked: log anyway
    }
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    base44.functions.invoke('logUserLogin', { timezone }).catch(() => {});
  }, [email]);

  return null;
}