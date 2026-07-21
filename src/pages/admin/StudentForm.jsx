import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createStudent, updateStudent } from '../../api/adminStudents';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const studentSchema = z.object({
  regNo: z.string().min(3, 'Registration number is required'),
  name: z.string().min(2, 'Name is required'),
  department: z.string().min(2, 'Department is required'),
  semester: z.number({ coerce: true }).min(1).max(8),
  phone: z.string().min(10, 'Valid phone required'),
  dob: z.string().min(1, 'Date of birth is required'),
  email: z.string().email('Invalid email format'),
  password: z.string().optional()
});

export const StudentFormModal = ({ isOpen, onClose, studentData, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const isEditing = !!studentData;

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: zodResolver(studentSchema),
    defaultValues: studentData || {}
  });

  useEffect(() => {
    if (isOpen) {
      if (studentData) {
        reset({ ...studentData, password: '' });
      } else {
        reset({ regNo: '', name: '', department: '', semester: 1, phone: '', dob: '', email: '', password: '' });
      }
    }
  }, [isOpen, studentData, reset]);

  if (!isOpen) return null;

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      if (isEditing) {
        if (!data.password) delete data.password;
        await updateStudent(studentData.id, data);
        toast.success('Student updated successfully');
      } else {
        await createStudent(data);
        toast.success('Student created successfully');
      }
      onSuccess();
      onClose();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden my-8 border dark:border-slate-700">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{isEditing ? 'Edit Student' : 'Add New Student'}</h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit(onSubmit)} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Registration Number</label>
              <input {...register('regNo')} className={`input-field ${errors.regNo ? 'border-red-500' : ''}`} disabled={isEditing} />
              {errors.regNo && <p className="mt-1 text-sm text-red-500">{errors.regNo.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input {...register('name')} className={`input-field ${errors.name ? 'border-red-500' : ''}`} />
              {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
              <input {...register('department')} className={`input-field ${errors.department ? 'border-red-500' : ''}`} />
              {errors.department && <p className="mt-1 text-sm text-red-500">{errors.department.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Semester</label>
              <input type="number" {...register('semester')} className={`input-field ${errors.semester ? 'border-red-500' : ''}`} />
              {errors.semester && <p className="mt-1 text-sm text-red-500">{errors.semester.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
              <input type="email" {...register('email')} className={`input-field ${errors.email ? 'border-red-500' : ''}`} disabled={isEditing} />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone</label>
              <input {...register('phone')} className={`input-field ${errors.phone ? 'border-red-500' : ''}`} />
              {errors.phone && <p className="mt-1 text-sm text-red-500">{errors.phone.message}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Date of Birth</label>
              <input type="date" {...register('dob')} className={`input-field ${errors.dob ? 'border-red-500' : ''}`} />
              {errors.dob && <p className="mt-1 text-sm text-red-500">{errors.dob.message}</p>}
            </div>
            
            {!isEditing && (
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <input type="password" {...register('password')} className={`input-field ${errors.password ? 'border-red-500' : ''}`} />
                {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
              </div>
            )}
          </div>
          
          <div className="mt-8 flex justify-end gap-3">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary min-w-[120px] flex justify-center">
              {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : (isEditing ? 'Save Changes' : 'Add Student')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
