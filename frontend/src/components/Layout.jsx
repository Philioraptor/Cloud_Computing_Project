import { useContext, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  BookOpen,
  FolderOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  SlidersHorizontal,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';

const Sidebar = ({ isMobileOpen, setIsMobileOpen }) => {
  const location = useLocation();
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Upload Notes', icon: UploadCloud, path: '#', action: () => window.dispatchEvent(new CustomEvent('open-upload')) },
    { name: 'My Notes', icon: FolderOpen, path: '/' },
    { name: 'Settings', icon: Settings, path: '/settings' },
  ];

  const sidebarContent = (
    <div className="flex h-full w-72 flex-col border-r border-white/50 bg-white/40 backdrop-blur-3xl">
      <div className="border-b border-white/50 px-6 py-5">
        <Link to="/" className="group flex items-center gap-3 outline-none">
          <div className="rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 p-2.5 text-white shadow-md transition-transform group-hover:scale-105 group-hover:shadow-indigo-500/30">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <span className="block text-[17px] font-black tracking-tight text-slate-900">
              Locker.ai
            </span>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Study OS
            </span>
          </div>
        </Link>

        <div className="mt-5 rounded-[22px] bg-white/60 border border-white/80 p-4 shadow-sm backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-white p-2 text-indigo-600 shadow-sm transition-transform hover:scale-105">
              <Sparkles className="h-4 w-4 animate-pulse-glow" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Sharper AI notes</p>
              <p className="text-xs font-medium text-slate-500">Upload once, revise faster.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-6">
        <div className="mb-3 px-3 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
          Workspace
        </div>
        <div className="space-y-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.path && !item.action;
            const baseClass = `flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-bold tracking-wide outline-none transition-all duration-300 focus-visible:ring-4 focus-visible:ring-indigo-500/20 ${
              isActive
                ? 'bg-white text-indigo-600 border border-white/80 shadow-sm'
                : 'text-slate-500 hover:bg-white/50 hover:text-slate-800 border border-transparent'
            }`;

            return (
              <div key={item.name}>
                {item.action ? (
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      item.action();
                      setIsMobileOpen(false);
                    }}
                    className={baseClass}
                  >
                    <item.icon className={`h-[18px] w-[18px] ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    {item.name}
                  </button>
                ) : (
                  <Link
                    to={item.path}
                    onClick={() => setIsMobileOpen(false)}
                    className={baseClass}
                  >
                    <item.icon className={`h-[18px] w-[18px] ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    {item.name}
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="border-t border-slate-200/70 p-4">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold text-slate-600 transition-colors hover:bg-red-50 hover:text-red-700 outline-none focus-visible:ring-2 focus-visible:ring-red-500"
        >
          <LogOut className="h-[18px] w-[18px] text-slate-400" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-y-6 left-6 z-40 hidden w-72 lg:flex">
        <div className="app-shell h-full w-full overflow-hidden">
          {sidebarContent}
        </div>
      </div>

      {isMobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/35 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileOpen(false)}
          />
          <div className="relative flex w-full max-w-xs flex-col p-3">
            <div className="app-shell h-full overflow-hidden">
              <div className="absolute right-8 top-7 z-10">
                <button
                  type="button"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-900 text-white focus:outline-none focus:ring-2 focus:ring-white"
                  onClick={() => setIsMobileOpen(false)}
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {sidebarContent}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const Topbar = ({ setMobileMenuOpen }) => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const getInitials = (name) => {
    return name?.split(' ').map((n) => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
    window.dispatchEvent(new CustomEvent('global-search', { detail: e.target.value }));
  };

  return (
    <div className="sticky top-0 z-30 px-4 pb-4 pt-4 sm:px-6 lg:px-8 lg:pl-0">
      <div className="app-shell flex min-h-[84px] items-center gap-3 px-4 py-4 sm:px-5 lg:px-6">
        <button
          type="button"
          className="flat-btn-secondary lg:hidden"
          onClick={() => setMobileMenuOpen(true)}
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex min-w-0 flex-1 flex-col gap-3 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <label htmlFor="search-field" className="sr-only">Search notes</label>
            <div className="relative flex items-center rounded-2xl border border-white/60 bg-white/50 px-5 py-3.5 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] backdrop-blur-sm transition-all focus-within:border-indigo-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-indigo-500/20 hover:bg-white/70">
              <Search className="mr-3 h-5 w-5 flex-shrink-0 text-slate-400" />
              <input
                id="search-field"
                className="w-full border-none bg-transparent p-0 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-400"
                placeholder="Search notes, summaries, or keywords"
                type="search"
                name="search"
                value={searchQuery}
                onChange={handleSearch}
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.dispatchEvent(new CustomEvent('open-upload'))}
              className="flat-btn-primary"
            >
              <UploadCloud className="h-4 w-4" />
              Upload
            </button>

            <button
              onClick={() => navigate('/settings')}
              className="flat-btn-secondary hidden sm:inline-flex"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Controls
            </button>

            <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/60 px-3 py-2 shadow-sm backdrop-blur-md transition-colors hover:bg-white">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50/80 text-xs font-black text-indigo-700 shadow-inner">
                {getInitials(user?.name)}
              </div>
              <div className="hidden min-w-0 sm:block">
                <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                <p className="truncate text-xs font-medium text-slate-400">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const Layout = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  if (!user) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-transparent">
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      <div className="flex min-h-screen flex-col lg:pl-[20rem]">
        <Topbar setMobileMenuOpen={setIsMobileOpen} />

        <main className="relative z-0 flex-1 overflow-y-auto focus:outline-none">
          <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
