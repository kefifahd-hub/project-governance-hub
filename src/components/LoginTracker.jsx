import { useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useSession } from '@/lib/SessionContext';

/**
 * Logs one sign-in per browser session (who, when, IP and approximate location)
 * into the audit trail shown under User Access -> Audit Log.
 */
export default function LoginTracker() {
  const { user } = useSession();
  const email = user?.email;

  useEffect(() => {
    if (!email) return;
    const key = `pmo_login_logged:${email}`;
    try {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, '1');
    } catch {
      // storage blocked: log anyway
    }
    base44.functions.invoke('logUserLogin', {}).catch(() => {});
  }, [email]);

  return null;
}