import { useState, useEffect } from 'react';
import { getMyAttendance } from '../../api/student';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { Calendar, CheckCircle2, XCircle, Clock, Info } from 'lucide-react';
import { useTheme } from '../../theme/ThemeContext';
import toast from 'react-hot-toast';

export const MyAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const fetchAttendance = async () => {
      try {
        setLoading(true);
        const data = await getMyAttendance();
        setAttendance(data);
      } catch (error) {
      console.error(error);
      toast.error('Failed to load attendance records');
      } finally {
        setLoading(false);
      }
    };
    fetchAttendance();
  }, []);

  if (loading) return <LoadingSpinner />;

  // Calculate statistics
  const totalClasses = attendance.length;
  const presentCount = attendance.filter(a => a.status === 'PRESENT').length;
  const absentCount = attendance.filter(a => a.status === 'ABSENT').length;
  const lateCount = attendance.filter(a => a.status === 'LATE').length;
  const excusedCount = attendance.filter(a => a.status === 'EXCUSED').length;

  // Assuming Late counts as half present or full present? Let's treat present and excused as "attended" for percentage, or just present.
  // Standard usually calculates percentage as (Present + Late) / Total
  const attendedClasses = presentCount + lateCount;
  const attendancePercentage = totalClasses > 0 ? Math.round((attendedClasses / totalClasses) * 100) : 0;

  const pieData = [
    { name: 'Present', value: presentCount, color: '#10b981' },
    { name: 'Absent', value: absentCount, color: '#f43f5e' },
    { name: 'Late/Excused', value: lateCount + excusedCount, color: '#f59e0b' }
  ].filter(item => item.value > 0);

  const getStatusColor = (status) => {
    switch(status) {
      case 'PRESENT': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'ABSENT': return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'LATE': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'EXCUSED': return 'text-blue-700 bg-blue-50 border-blue-200';
      default: return 'text-slate-700 bg-slate-50';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'PRESENT': return <CheckCircle2 className="w-4 h-4 mr-1.5" />;
      case 'ABSENT': return <XCircle className="w-4 h-4 mr-1.5" />;
      case 'LATE': return <Clock className="w-4 h-4 mr-1.5" />;
      case 'EXCUSED': return <Info className="w-4 h-4 mr-1.5" />;
      default: return null;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <div className="w-12 h-12 bg-emerald-50 rounded-xl flex items-center justify-center">
          <Calendar className="w-6 h-6 text-emerald-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Attendance</h1>
          <p className="text-sm text-slate-500">Track your daily class presence and overall percentage.</p>
        </div>
      </div>

      {totalClasses === 0 ? (
        <div className="card text-center py-16">
          <Calendar className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700">No attendance records</h3>
          <p className="text-slate-500 mt-1">Your attendance has not been tracked yet.</p>
        </div>
      ) : (
        <>
          {/* Overview Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card flex flex-col justify-center items-center">
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200 mb-2">Attendance Distribution</h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: isDarkMode ? '#1e293b' : '#fff', borderColor: isDarkMode ? '#334155' : '#e2e8f0', color: isDarkMode ? '#f8fafc' : '#0f172a', borderRadius: '8px' }}
                      itemStyle={{ color: isDarkMode ? '#e2e8f0' : '#475569' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="card p-6 border-t-4 border-t-emerald-500 flex flex-col justify-center">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Overall</p>
                <h3 className={`text-4xl font-bold ${attendancePercentage >= 75 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {attendancePercentage}%
                </h3>
              </div>
              <div className="card p-6 flex flex-col justify-center">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Present</p>
                <h3 className="text-3xl font-bold text-emerald-600">{presentCount}</h3>
              </div>
              <div className="card p-6 flex flex-col justify-center">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Absent</p>
                <h3 className="text-3xl font-bold text-rose-600">{absentCount}</h3>
              </div>
              <div className="card p-6 flex flex-col justify-center">
                <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Late/Excused</p>
                <h3 className="text-3xl font-bold text-amber-600">{lateCount + excusedCount}</h3>
              </div>
            </div>
          </div>

          {/* Detailed History */}
          <div className="card p-0 mt-8 overflow-hidden shadow-sm">
            <div className="bg-slate-50 dark:bg-slate-800/50 px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-200">Attendance History</h2>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="bg-white dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-xs uppercase tracking-wider font-semibold border-b border-slate-100 dark:border-slate-700">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Subject</th>
                    <th className="px-6 py-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.map((record) => (
                    <tr key={record.id} className="border-b border-slate-50 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                        {new Date(record.date).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-6 py-4">{record.subjectName}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-bold border ${getStatusColor(record.status)}`}>
                          {getStatusIcon(record.status)}
                          {record.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
