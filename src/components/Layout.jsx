import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { 
  Users, LayoutDashboard, Calendar, ClipboardList, Megaphone, 
  Menu, X, LogOut, FileText, UserCircle, Trophy, KeyRound
} from 'lucide-react';

export const Layout = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isStaff = user?.role === 'STAFF';

  const navItems = isAdmin ? [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Teachers / Staff', path: '/admin/staff', icon: Users },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: 'Announcements', path: '/admin/announcements', icon: Megaphone },
    { name: 'Leave Approvals', path: '/admin/leave', icon: Calendar },
  ] : isStaff ? [
    { name: 'Dashboard', path: '/staff', icon: LayoutDashboard },
    { name: 'Students', path: '/admin/students', icon: Users },
    { name: 'Assessments', path: '/staff/assessments', icon: ClipboardList },
    { name: 'Student Leaves', path: '/staff/leave-approvals', icon: Users },
    { name: 'My Leave', path: '/staff/leave', icon: Calendar },
    { name: 'Announcements', path: '/staff/announcements', icon: Megaphone },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
  ] : [
    { name: 'My Profile', path: '/student/profile', icon: UserCircle },
    { name: 'Assessments', path: '/student/assessments', icon: ClipboardList },
    { name: 'Announcements', path: '/student/announcements', icon: Megaphone },
    { name: 'My Attendance', path: '/student/attendance', icon: Calendar },
    { name: 'My Marks', path: '/student/marks', icon: FileText },
    { name: 'Leaderboard', path: '/leaderboard', icon: Trophy },
    { name: 'Leave Request', path: '/student/leave', icon: Calendar },
    { name: 'Change Password', path: '/student/change-password', icon: KeyRound },
  ];

  return (
    <div className={`flex h-screen font-sans transition-colors ${isDarkMode ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Sidebar */}
      <aside className={`w-64 border-r shadow-sm flex flex-col hidden md:flex transition-colors ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-slate-200'}`}>
        <div className={`h-16 flex items-center px-6 border-b ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <div className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-indigo-500">
            Student Management
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto py-4">
          <nav className="space-y-1 px-3">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
              return (
                <Link
                  key={item.name}
                  to={item.path}
                  className={`flex items-center px-3 py-2.5 rounded-lg font-medium transition-colors ${
                    isActive 
                      ? (isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-50 text-primary')
                      : (isDarkMode ? 'text-slate-400 hover:bg-slate-700 hover:text-slate-200' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900')
                  }`}
                >
                  <Icon className={`mr-3 h-5 w-5 ${isActive ? (isDarkMode ? 'text-indigo-400' : 'text-primary') : (isDarkMode ? 'text-slate-500' : 'text-slate-400')}`} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
        
        <div className={`p-4 border-t ${isDarkMode ? 'border-slate-700' : 'border-slate-200'}`}>
          <div className="flex items-center mb-4 px-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold mr-3 ${isDarkMode ? 'bg-indigo-500/20 text-indigo-400' : 'bg-indigo-100 text-primary'}`}>
              {user?.username?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 truncate">
              <div className={`text-sm font-medium truncate ${isDarkMode ? 'text-slate-200' : 'text-slate-900'}`}>{user?.username}</div>
              <div className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-slate-500'}`}>{user?.role}</div>
            </div>
          </div>
          

          
          <button
            onClick={handleLogout}
            className={`flex items-center w-full px-3 py-2 text-sm font-medium rounded-lg transition-colors ${isDarkMode ? 'text-red-400 hover:bg-red-500/10' : 'text-red-600 hover:bg-red-50'}`}
          >
            <LogOut className="mr-3 h-4 w-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={`flex-1 flex flex-col min-w-0 overflow-hidden ${isDarkMode ? 'bg-slate-900' : 'bg-slate-50'}`}>
        {/* Top Header */}
        <header className={`h-16 flex items-center justify-between px-4 md:px-8 border-b md:border-transparent shadow-sm md:shadow-none transition-colors ${isDarkMode ? 'bg-slate-800 md:bg-slate-900 border-slate-700' : 'bg-white md:bg-slate-50 border-slate-200'}`}>
          <div className={`text-lg font-bold md:hidden ${isDarkMode ? 'text-indigo-400' : 'text-primary'}`}>SMS</div>
          <div className="hidden md:block"></div> {/* Spacer to push toggle to right on desktop */}
          
          <div className="flex items-center gap-4">
            <div className="flex items-center">
              <span className={`text-sm font-medium mr-3 hidden sm:block ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                {isDarkMode ? 'Light Mode' : 'Dark Mode'}
              </span>
              <button
                onClick={toggleTheme}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${isDarkMode ? 'bg-indigo-500' : 'bg-slate-300'}`}
              >
                <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${isDarkMode ? 'translate-x-6' : 'translate-x-1'}`} />
              </button>
            </div>
            
            <button onClick={handleLogout} className={`p-2 md:hidden ${isDarkMode ? 'text-slate-400 hover:text-slate-200' : 'text-slate-500 hover:text-slate-700'}`}>
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
