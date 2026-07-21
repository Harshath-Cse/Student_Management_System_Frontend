import { useState, useEffect, useCallback } from 'react';
import { getStudentAttendance, addStudentAttendance, deleteStudentAttendance } from '../../api/adminStudents';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import toast from 'react-hot-toast';
import { X, Trash2, Plus, Calendar } from 'lucide-react';
import { LoadingSpinner } from '../../components/LoadingSpinner';

const attendanceSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  subjectName: z.string().min(2, 'Subject name is required'),
  status: z.enum(['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'])
});

export const ManageAttendanceModal = ({ isOpen, onClose, student }) => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(attendanceSchema),
    defaultValues: { 
      date: new Date().toISOString().split('T')[0], 
      subjectName: '', 
      status: 'PRESENT' 
    }
  });

  const fetchAttendance = useCallback(async () => {
    if (!student) return;
    try {
      setLoading(true);
      const data = await getStudentAttendance(student.id);
      setAttendance(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load attendance');
    } finally {
      setLoading(false);
    }
  }, [student]);

  useEffect(() => {
    if (isOpen) {
      fetchAttendance();
      setShowAddForm(false);
      reset({ date: new Date().toISOString().split('T')[0], subjectName: '', status: 'PRESENT' });
    }
  }, [isOpen, student, fetchAttendance, reset]);

  if (!isOpen || !student) return null;

  const onSubmit = async (data) => {
    try {
      setAdding(true);
      await addStudentAttendance(student.id, data);
      toast.success('Attendance recorded');
      reset({ date: new Date().toISOString().split('T')[0], subjectName: '', status: 'PRESENT' });
      setShowAddForm(false);
      fetchAttendance();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || 'Failed to record attendance');
    } finally {
      setAdding(false);
    }
  };

  const handleDelete = async (attendanceId) => {
    if (window.confirm('Are you sure you want to delete this attendance record?')) {
      try {
        await deleteStudentAttendance(attendanceId);
        toast.success('Attendance record deleted');
        fetchAttendance();
      } catch (error) {
        console.error(error);
        toast.error('Failed to delete attendance record');
      }
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'PRESENT': return 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-900';
      case 'ABSENT': return 'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-900/30 dark:text-rose-400 dark:border-rose-900';
      case 'LATE': return 'bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-900';
      case 'EXCUSED': return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-900';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-400';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-3xl overflow-hidden my-8 flex flex-col max-h-[90vh] border dark:border-slate-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Manage Attendance</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">{student.name} ({student.regNo})</p>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto flex-1">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-semibold text-slate-700 dark:text-slate-200">Attendance Records</h3>
            {!showAddForm && (
              <button onClick={() => setShowAddForm(true)} className="btn-secondary text-sm py-1.5 px-3 flex items-center">
                <Plus className="w-4 h-4 mr-1" /> Add Record
              </button>
            )}
          </div>

          {showAddForm && (
            <div className="mb-6 bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
              <h4 className="text-sm font-semibold mb-3 text-slate-700 dark:text-slate-200">New Attendance Entry</h4>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Date</label>
                    <input type="date" {...register('date')} className={`input-field py-1.5 text-sm ${errors.date ? 'border-red-500' : ''}`} />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Subject</label>
                    <input type="text" {...register('subjectName')} className={`input-field py-1.5 text-sm ${errors.subjectName ? 'border-red-500' : ''}`} placeholder="e.g. Mathematics" />
                  </div>
                  <div className="sm:col-span-1">
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Status</label>
                    <select {...register('status')} className={`input-field py-1.5 text-sm ${errors.status ? 'border-red-500' : ''}`}>
                      <option value="PRESENT">Present</option>
                      <option value="ABSENT">Absent</option>
                      <option value="LATE">Late</option>
                      <option value="EXCUSED">Excused</option>
                    </select>
                  </div>
                </div>
                
                <div className="flex space-x-2 justify-end">
                  <button type="button" onClick={() => setShowAddForm(false)} className="btn-secondary py-1.5 px-3 text-sm">Cancel</button>
                  <button type="submit" disabled={adding} className="btn-primary py-1.5 px-4 text-sm flex items-center justify-center min-w-[80px]">
                    {adding ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 'Save'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {loading ? (
            <LoadingSpinner />
          ) : attendance.length === 0 ? (
            <div className="text-center py-10 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700 border-dashed">
              <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
              <p className="text-slate-500 dark:text-slate-400">No attendance records for this student.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 dark:border-slate-700 rounded-xl">
              <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                <thead className="bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Subject</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {attendance.sort((a, b) => new Date(b.date) - new Date(a.date)).map((record) => (
                    <tr key={record.id} className="border-b border-slate-100 dark:border-slate-700/50 last:border-0 hover:bg-slate-50/50 dark:hover:bg-slate-700/50">
                      <td className="px-4 py-3 whitespace-nowrap">
                        {new Date(record.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{record.subjectName}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-bold border ${getStatusColor(record.status)}`}>
                          {record.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button onClick={() => handleDelete(record.id)} className="p-1.5 text-slate-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
