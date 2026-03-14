import { useContext, useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, LogOut, User as UserIcon, Settings, ChevronDown } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (!user) return null;

  // Fallback initial generator for avatar
  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'U';
  };

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-xl border-b border-slate-200/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2.5 group outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg pr-2">
              <div className="bg-indigo-600 p-1.5 rounded-lg text-white shadow-md shadow-indigo-500/20 group-hover:bg-indigo-700 transition-colors">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-xl font-bold text-slate-900 tracking-tight">
                Locker.ai
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-4 relative" ref={dropdownRef}>
            
            {/* User Profile Dropdown Button */}
            <button
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2.5 p-1 pr-3 rounded-full hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-100 to-indigo-50 flex items-center justify-center border border-indigo-200 text-indigo-700 font-semibold text-sm shadow-inner">
                {getInitials(user.name)}
              </div>
              <div className="hidden sm:flex flex-col items-start leading-none">
                <span className="text-sm font-semibold text-slate-700">{user.name}</span>
              </div>
              <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isDropdownOpen && (
              <div className="absolute right-0 top-[calc(100%+8px)] w-56 rounded-2xl bg-white py-2 shadow-[0_8px_30px_rgb(0,0,0,0.08)] border border-slate-100 z-50 origin-top-right animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="px-4 py-2 border-b border-slate-100 mb-1 sm:hidden">
                  <p className="text-sm font-semibold text-slate-900 truncate">{user.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user.email}</p>
                </div>
                
                <div className="px-2 space-y-1">
                  <Link to="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors">
                    <UserIcon className="h-4 w-4 text-slate-400" />
                    Profile Settings
                  </Link>
                  <Link to="/" className="flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-600 rounded-xl hover:bg-slate-50 hover:text-slate-900 transition-colors">
                    <Settings className="h-4 w-4 text-slate-400" />
                    Preferences
                  </Link>
                </div>
                
                <div className="h-px bg-slate-100 my-2 mx-4"></div>
                
                <div className="px-2">
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2 text-sm font-semibold text-red-600 rounded-xl hover:bg-red-50 transition-colors text-left"
                  >
                    <LogOut className="h-4 w-4" />
                    Log out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
