import { useState, useEffect } from 'react';
import { Users, GraduationCap, Building2, TrendingUp, AlertCircle } from 'lucide-react';
import { getAnalytics } from '../../api/adminStudents';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area, Cell
} from 'recharts';
import { useTheme } from '../../theme/ThemeContext';

export const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getAnalytics();
        setStats(data);
      } catch (err) {
        setError('Failed to load dashboard analytics');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="p-8 text-center text-red-500 font-medium flex items-center justify-center gap-2"><AlertCircle /> {error}</div>;

  // Format data for Recharts
  const departmentData = Object.entries(stats?.studentsByDepartment || {}).map(([name, count]) => ({
    name,
    count
  }));

  const semesterData = Object.entries(stats?.averageMarksBySemester || {}).map(([name, avg]) => ({
    name,
    avg: Number(avg.toFixed(1))
  })).sort((a, b) => a.name.localeCompare(b.name));

  const chartColors = {
    text: isDarkMode ? '#e2e8f0' : '#475569',
    grid: isDarkMode ? '#334155' : '#e2e8f0',
    primary: '#4f46e5',
    secondary: '#10b981'
  };

  const BAR_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#0ea5e9', '#8b5cf6', '#06b6d4', '#ef4444'];

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Admin Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Students" 
          value={stats?.totalStudents || 0} 
          icon={<Users className="w-6 h-6 text-primary" />} 
          trend="Active enrollment"
        />
        <StatCard 
          title="Departments" 
          value={stats?.departmentsCount || 0} 
          icon={<Building2 className="w-6 h-6 text-indigo-500" />} 
        />
        <StatCard 
          title="Active Semesters" 
          value={stats?.activeSemesters || 0} 
          icon={<GraduationCap className="w-6 h-6 text-emerald-500" />} 
        />
        <StatCard 
          title="Avg Performance" 
          value={`${stats?.performanceMetric || 0}%`} 
          icon={<TrendingUp className="w-6 h-6 text-rose-500" />} 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="card">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-6">Students by Department</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={departmentData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="name" stroke={chartColors.text} tick={{fill: chartColors.text}} />
                <YAxis stroke={chartColors.text} tick={{fill: chartColors.text}} allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: isDarkMode ? '#1e293b' : '#fff', borderColor: isDarkMode ? '#334155' : '#e2e8f0', color: isDarkMode ? '#f8fafc' : '#0f172a' }}
                  cursor={{fill: isDarkMode ? '#334155' : '#f1f5f9'}}
                />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {departmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-6">Average Marks by Semester</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={semesterData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={chartColors.secondary} stopOpacity={0.8}/>
                    <stop offset="95%" stopColor={chartColors.secondary} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={chartColors.grid} vertical={false} />
                <XAxis dataKey="name" stroke={chartColors.text} tick={{fill: chartColors.text}} />
                <YAxis stroke={chartColors.text} tick={{fill: chartColors.text}} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ backgroundColor: isDarkMode ? '#1e293b' : '#fff', borderColor: isDarkMode ? '#334155' : '#e2e8f0', color: isDarkMode ? '#f8fafc' : '#0f172a' }}
                />
                <Area type="monotone" dataKey="avg" stroke={chartColors.secondary} fillOpacity={1} fill="url(#colorAvg)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, trend }) => (
  <div className="card border-none shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group">
    <div className="absolute top-0 right-0 p-4 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-500">
      {icon}
    </div>
    <div className="flex items-center justify-between mb-4">
      <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-700 flex items-center justify-center">
        {icon}
      </div>
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</h3>
      {trend && <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-2">{trend}</p>}
    </div>
  </div>
);
