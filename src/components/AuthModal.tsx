import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: { displayName: string; username: string; email: string }) => void;
}

export default function AuthModal({ initialMode, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  const [displayName, setDisplayName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (mode === 'forgot') {
      if (!email.includes('@')) {
        setError('Enter a valid email address.');
        return;
      }
      setNotice('In the PHP deployment, an expiring SHA-256 reset token is stored in soul_password_resets (valid 30 min).');
      return;
    }

    if (mode === 'register') {
      if (!/^[a-zA-Z0-9_]{3,32}$/.test(username.trim())) {
        setError('Username must be 3–32 characters (letters, numbers, underscore).');
        return;
      }
      if (!email.includes('@')) {
        setError('Enter a valid email address.');
        return;
      }
      if (password.length < 8) {
        setError('Password must be at least 8 characters long.');
        return;
      }
      onSuccess({
        displayName: displayName.trim() || username.trim(),
        username: username.trim(),
        email: email.trim().toLowerCase(),
      });
      return;
    }

    if (!email.trim() || password.length < 6) {
      setError('Enter your username/email and password.');
      return;
    }
    onSuccess({
      displayName: email.split('@')[0] || 'User',
      username: email.split('@')[0] || 'user',
      email: email.includes('@') ? email.trim().toLowerCase() : `${email.trim()}@shadixsoul.local`,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 dark:border-[#8B5CF6]/30 dark:bg-[#17142B]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <h2 id="auth-modal-title" className="font-display text-xl font-semibold text-slate-900 dark:text-[#F1F5F9]">
            {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Reset Password'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 dark:border-[#8B5CF6]/25 dark:text-slate-300 dark:hover:text-white"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">
          Preview auth flow mirroring <code>login.php</code> &amp; <code>register.php</code>. Production hashing, CSRF, and rate limiting live in <code>shadix-soul/includes/auth.php</code>.
        </p>

        {error && (
          <div className="mb-3 rounded-lg border border-rose-400/50 bg-rose-500/10 px-3 py-2 text-xs text-rose-700 dark:text-rose-200" role="alert">
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-3 rounded-lg border border-[#00E5FF]/40 bg-[#00E5FF]/10 px-3 py-2 text-xs text-slate-800 dark:text-[#F1F5F9]" role="status">
            {notice}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === 'register' && (
            <>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Display Name</span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  required
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
                  placeholder="Alex Verma"
                />
              </label>
              <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
                <span>Username</span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
                  placeholder="alex_verma"
                />
              </label>
            </>
          )}

          <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>{mode === 'login' ? 'Username or Email' : 'Email Address'}</span>
            <input
              type={mode === 'login' ? 'text' : 'email'}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
              placeholder="you@example.com"
            />
          </label>

          {mode !== 'forgot' && (
            <label className="block space-y-1 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-slate-50 px-3 text-sm text-slate-900 dark:border-[#8B5CF6]/25 dark:bg-[#080B14] dark:text-[#F1F5F9]"
                placeholder="Min 8 characters"
              />
            </label>
          )}

          <button
            type="submit"
            className="min-h-[44px] w-full rounded-lg bg-[#8B5CF6] text-sm font-medium text-white transition-colors hover:bg-[#7C3AED]"
          >
            {mode === 'login' ? 'Sign In' : mode === 'register' ? 'Create Account' : 'Send Reset Token'}
          </button>
        </form>

        <div className="mt-4 flex items-center justify-between text-xs text-[#7C3AED] dark:text-[#00E5FF]">
          {mode === 'login' ? (
            <>
              <button type="button" onClick={() => setMode('forgot')}>Forgot password?</button>
              <button type="button" onClick={() => setMode('register')}>Create account</button>
            </>
          ) : (
            <button type="button" onClick={() => setMode('login')}>Back to sign in</button>
          )}
        </div>
      </div>
    </div>
  );
}
