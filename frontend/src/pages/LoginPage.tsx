import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(false);

  if (isAuthenticated) { navigate('/'); return null; }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Authentication failed. Check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async () => {
    setError('');
    setLoading(true);
    try {
      await login('admin@sentinel.local', 'sentinel-demo-2024');
      navigate('/');
    } catch (err: any) {
      setError('Demo login failed. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-custom-gradient flex items-center justify-center p-6 font-body-md">
      {/* Container Card */}
      <div className="w-full max-w-4xl bg-[#082F49]/95 border border-[#0E7490]/60 rounded-sm shadow-2xl backdrop-blur-xl grid grid-cols-1 md:grid-cols-2 overflow-hidden">
        {/* Left — Brand & Photorealistic 3D Security Core Graphic */}
        <div className="relative p-8 md:p-10 flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#0E7490]/40 overflow-hidden group">
          {/* Realistic 3D Security Core Image */}
          <div 
            className="absolute inset-0 w-full h-full bg-cover bg-center opacity-35 transition-transform duration-700 group-hover:scale-105"
            style={{ backgroundImage: `url('/images/realistic_security_core.jpg')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#082F49] via-[#082F49]/70 to-transparent" />

          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-6">
              <span className="material-symbols-outlined text-[#22C55E] text-2xl">shield</span>
              <span className="font-mono text-sm font-bold tracking-widest text-[#F0FDFF]">
                SENTINEL_GATEWAY
              </span>
            </div>

            <h2 className="text-2xl md:text-3xl font-medium text-[#F0FDFF] leading-tight mb-4">
              Autonomous Finance Security
            </h2>
            <p className="text-xs text-[#BAE6FD] leading-relaxed mb-6">
              Continuous 10-factor uncertainty evaluation, dynamic autonomy capacity management, and objective-preserving safe route intervention.
            </p>

            <div className="space-y-2.5 font-mono text-xs text-[#BAE6FD]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>
                <span className="font-bold">NON-BYPASSABLE HARD FREEZE</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>
                <span className="font-bold">ZERO-EXPOSURE REHEARSAL</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#22C55E]"></span>
                <span className="font-bold">INTENT-PRESERVING REROUTING</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-4 border-t border-[#0E7490]/40 font-mono text-[10px] text-[#BAE6FD]/70">
            INSTITUTIONAL ENCRYPTION · AES-256 · ISO 27001
          </div>
        </div>

        {/* Right — Login Form */}
        <div className="p-8 md:p-10 flex flex-col justify-center bg-[#052033]/90">
          <div className="mb-6">
            <h3 className="text-lg font-medium text-[#F0FDFF] mb-1">Operator Authentication</h3>
            <p className="text-xs text-[#BAE6FD]/80 font-mono">Enter your credentials to access security gateway</p>
          </div>

          {error && (
            <div className="p-3 mb-4 rounded bg-[#EF4444]/15 border border-[#EF4444]/30 text-xs text-[#EF4444] font-mono">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[#BAE6FD] mb-1 font-bold" htmlFor="email">
                OPERATOR_EMAIL
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#082F49] border border-[#0E7490]/50 rounded-xs text-xs text-[#F0FDFF] font-mono placeholder-[#BAE6FD]/40 focus:border-[#22C55E] focus:outline-none transition-all"
                placeholder="admin@sentinel.local"
                required
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[#BAE6FD] mb-1 font-bold" htmlFor="password">
                ACCESS_KEY
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 bg-[#082F49] border border-[#0E7490]/50 rounded-xs text-xs text-[#F0FDFF] font-mono placeholder-[#BAE6FD]/40 focus:border-[#22C55E] focus:outline-none transition-all"
                placeholder="••••••••••••"
                required
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="remember"
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="w-3.5 h-3.5 rounded-sm border-[#0E7490] bg-[#082F49] accent-[#22C55E]"
              />
              <label htmlFor="remember" className="text-xs text-[#BAE6FD]/80">
                Remember session
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-[#22C55E] hover:bg-[#16A34A] text-[#082F49] text-xs font-mono font-bold uppercase tracking-wider rounded-xs transition-all disabled:opacity-50 cursor-pointer shadow-lg"
            >
              {loading ? 'AUTHENTICATING...' : 'SIGN IN TO GATEWAY'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-[#0E7490]/30">
            <button
              onClick={demoLogin}
              disabled={loading}
              className="w-full py-2 bg-[#082F49] hover:bg-[#0E7490]/40 text-[#22C55E] text-xs font-mono font-bold rounded-xs border border-[#0E7490]/50 hover:border-[#22C55E]/50 transition-all disabled:opacity-50 cursor-pointer shadow-sm"
            >
              DEMO ACCESS (1-CLICK)
            </button>
            <p className="text-[10px] text-[#BAE6FD]/60 font-mono mt-2.5 text-center">
              Credentials: admin@sentinel.local / sentinel-demo-2024
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
