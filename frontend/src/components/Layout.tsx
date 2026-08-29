import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';

const navItems = [
  { to: '/', icon: 'grid_view', label: 'OVERVIEW' },
  { to: '/transactions', icon: 'security_update_good', label: 'INVESTIGATION' },
  { to: '/simulation', icon: 'model_training', label: 'SIMULATION' },
  { to: '/audit', icon: 'history_edu', label: 'AUDIT' },
  { to: '/agents', icon: 'robot_2', label: 'AI AGENTS' },
  { to: '/counterparties', icon: 'groups', label: 'COUNTERPARTIES' },
  { to: '/policies', icon: 'policy', label: 'POLICIES' },
  { to: '/security', icon: 'warning', label: 'SECURITY EVENTS' },
  { to: '/settings', icon: 'tune', label: 'SETTINGS' },
];

export function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="min-h-screen bg-custom-gradient flex flex-col font-body-md text-[#F0FDFF]">
      {/* Top App Bar with High Legibility & User's Uploaded Color Scheme */}
      <header className="bg-[#082F49]/90 backdrop-blur-lg border-b border-[#0E7490]/40 flex justify-between items-center px-6 h-16 w-full z-50 sticky top-0 shadow-md">
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-left group cursor-pointer"
          >
            <span className="font-mono text-xs font-bold tracking-widest text-[#22C55E]">
              SENTINEL_GATEWAY: OPERATIONAL
            </span>
          </button>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse"></span>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#BAE6FD] hidden sm:inline font-semibold">
              SECURE
            </span>
          </div>

          <div className="w-8 h-8 rounded-sm bg-[#0E7490]/40 flex items-center justify-center border border-[#BAE6FD]/30 overflow-hidden shadow-xs">
            <img 
              className="w-full h-full object-cover" 
              alt="Operator"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuB49ELjgUbZnvNep6bD_y7nXwbd1LpjxiUPS-4C0L2bnqSzHvXy3wpjGed_o3ACwb9FTwuUX4NBeTjLr0_fYBLTWzRfExRoGBFVHBH38IoEGgrexzocw2_UUO7MRHVriaG_VsUw4UZg2pHIBhid8XgUw3B_8dRGgQuu7NwlEFc1YFvRWCc-ieevLvxwj44Pz7P2QmCrnwcLjjvD6fvabwJvxiglWqGUa-cOJxFhCseDNoGDSVC78Vrr" 
            />
          </div>

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="material-symbols-outlined text-[#BAE6FD] hover:text-[#EF4444] transition-colors cursor-pointer text-lg"
          >
            logout
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar Navigation */}
        <aside className="hidden md:flex flex-col fixed left-0 top-16 bottom-0 w-[240px] bg-[#052033]/90 backdrop-blur-xl border-r border-[#0E7490]/40 z-40">
          <div className="px-6 py-4 border-b border-[#0E7490]/30">
            <span className="font-mono text-[11px] font-bold tracking-widest text-[#BAE6FD] opacity-80">
              SYSTEM NAVIGATION
            </span>
          </div>
          <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-sm text-xs tracking-wider uppercase font-semibold transition-all ${
                    isActive
                      ? 'bg-[#0E7490]/40 text-[#F0FDFF] border-r-2 border-[#22C55E] shadow-sm font-bold'
                      : 'text-[#BAE6FD]/70 hover:text-[#F0FDFF] hover:bg-[#082F49]/70'
                  }`
                }
              >
                <span className="material-symbols-outlined text-sm">{item.icon}</span>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="p-4 border-t border-[#0E7490]/30 text-[11px] text-[#BAE6FD] font-mono bg-[#082F49]/40">
            <div>OPERATOR: {user?.full_name || 'Arjun Mehta'}</div>
            <div className="text-[10px] text-[#22C55E] mt-0.5 font-bold">ROLE: {user?.role?.toUpperCase() || 'ADMIN'}</div>
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 md:ml-[240px] p-6 lg:p-8 pb-24 md:pb-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 w-full z-50 flex justify-around items-center px-4 pb-safe h-16 bg-[#052033]/95 backdrop-blur-xl border-t border-[#0E7490]/40">
        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] uppercase font-mono tracking-wider transition-all ${
              isActive ? 'text-[#22C55E] border-t-2 border-[#22C55E] pt-1 font-bold' : 'text-[#BAE6FD]/70'
            }`
          }
        >
          <span className="material-symbols-outlined text-lg">grid_view</span>
          <span>OVERVIEW</span>
        </NavLink>
        <NavLink
          to="/transactions"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] uppercase font-mono tracking-wider transition-all ${
              isActive ? 'text-[#22C55E] border-t-2 border-[#22C55E] pt-1 font-bold' : 'text-[#BAE6FD]/70'
            }`
          }
        >
          <span className="material-symbols-outlined text-lg">security_update_good</span>
          <span>INVESTIGATION</span>
        </NavLink>
        <NavLink
          to="/simulation"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] uppercase font-mono tracking-wider transition-all ${
              isActive ? 'text-[#22C55E] border-t-2 border-[#22C55E] pt-1 font-bold' : 'text-[#BAE6FD]/70'
            }`
          }
        >
          <span className="material-symbols-outlined text-lg">model_training</span>
          <span>SIMULATION</span>
        </NavLink>
        <NavLink
          to="/audit"
          className={({ isActive }) =>
            `flex flex-col items-center justify-center text-[10px] uppercase font-mono tracking-wider transition-all ${
              isActive ? 'text-[#22C55E] border-t-2 border-[#22C55E] pt-1 font-bold' : 'text-[#BAE6FD]/70'
            }`
          }
        >
          <span className="material-symbols-outlined text-lg">history_edu</span>
          <span>AUDIT</span>
        </NavLink>
      </nav>
    </div>
  );
}
