import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { signupApi } from '../api/auth';
import toast from 'react-hot-toast';
import { User, Lock, Mail, Building, GraduationCap, Phone, UserPlus, Users, Briefcase } from 'lucide-react';

const studentSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  email: z.string().email('Invalid email address'),
  regNo: z.string().min(3, 'Registration number is required'),
  name: z.string().min(2, 'Name is required'),
  department: z.string().min(1, 'Department is required'),
  semester: z.string().transform(val => parseInt(val, 10)).pipe(z.number().min(1).max(8)),
  phone: z.string().optional(),
});

const staffSchema = z.object({
  username: z.string().min(3, 'Username must be at least 3 characters'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  email: z.string().email('Invalid email address'),
  employeeId: z.string().min(3, 'Employee ID is required'),
  contact: z.string().min(10, 'Contact number is required'),
  department: z.string().min(1, 'Department is required'),
  bio: z.string().optional(),
});

export const Signup = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [roleMode, setRoleMode] = useState('STUDENT');

  const { register, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: zodResolver(roleMode === 'STUDENT' ? studentSchema : staffSchema)
  });

  const handleRoleChange = (role) => {
    setRoleMode(role);
    reset();
  };

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const res = await signupApi(data, roleMode);
      toast.success(res || 'Registration successful! Please wait for admin approval.');
      navigate('/login');
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || typeof error.response?.data === 'string' ? error.response.data : 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden transition-colors">
      <div className="absolute top-[0%] right-[0%] w-96 h-96 bg-primary/10 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute bottom-[0%] left-[0%] w-96 h-96 bg-indigo-300/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>

      <div className="w-full max-w-2xl relative z-10 my-8">
        <div className="bg-white/90 dark:bg-slate-800/90 backdrop-blur-xl rounded-2xl shadow-xl border border-white dark:border-slate-700 p-8 transition-colors">
          
          <div className="flex justify-center space-x-2 mb-8 bg-slate-100 dark:bg-slate-700/50 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => handleRoleChange('STUDENT')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${roleMode === 'STUDENT' ? 'bg-white dark:bg-slate-800 shadow text-emerald-600 dark:text-emerald-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => handleRoleChange('STAFF')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${roleMode === 'STAFF' ? 'bg-white dark:bg-slate-800 shadow text-orange-500' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
            >
              Staff
            </button>
          </div>

          <div className="flex flex-col items-center mb-8">
            <div className={`w-16 h-16 bg-gradient-to-tr rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg transition-all ${roleMode === 'STUDENT' ? 'from-emerald-500 to-teal-400 shadow-emerald-500/30' : 'from-amber-500 to-orange-600 shadow-orange-500/30'}`}>
              {roleMode === 'STUDENT' ? <UserPlus size={32} /> : <Users size={32} />}
            </div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              {roleMode === 'STUDENT' ? 'Student Registration' : 'Staff Registration'}
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Create an account to access the portal</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Username */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    {...register('username')}
                    type="text"
                    className={`input-field pl-10 ${errors.username ? 'border-red-500 focus:ring-red-500' : ''}`}
                  />
                </div>
                {errors.username && <p className="mt-1 text-xs text-red-500">{errors.username.message}</p>}
              </div>

              {/* Identifier (RegNo or EmployeeId) */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  {roleMode === 'STUDENT' ? 'Registration No' : 'Employee ID'}
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    {roleMode === 'STUDENT' ? <User className="h-4 w-4 text-slate-400" /> : <Briefcase className="h-4 w-4 text-slate-400" />}
                  </div>
                  <input
                    {...register(roleMode === 'STUDENT' ? 'regNo' : 'employeeId')}
                    type="text"
                    className={`input-field pl-10 ${errors.regNo || errors.employeeId ? 'border-red-500 focus:ring-red-500' : ''}`}
                  />
                </div>
                {(errors.regNo || errors.employeeId) && <p className="mt-1 text-xs text-red-500">{errors.regNo?.message || errors.employeeId?.message}</p>}
              </div>
              
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    {...register('email')}
                    type="email"
                    className={`input-field pl-10 ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                  />
                </div>
                {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email.message}</p>}
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-slate-400" />
                  </div>
                  <input
                    {...register('password')}
                    type="password"
                    className={`input-field pl-10 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                  />
                </div>
                {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password.message}</p>}
              </div>

              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Building className="h-4 w-4 text-slate-400" />
                  </div>
                  <select
                    {...register('department')}
                    className={`input-field pl-10 ${errors.department ? 'border-red-500 focus:ring-red-500' : ''}`}
                  >
                    <option value="">Select Department</option>
                    <option value="CSE">CSE</option>
                    <option value="IT">IT</option>
                    <option value="ECE">ECE</option>
                    <option value="AIDS">AIDS</option>
                    <option value="CSBS">CSBS</option>
                    <option value="MECH">MECH</option>
                  </select>
                </div>
                {errors.department && <p className="mt-1 text-xs text-red-500">{errors.department.message}</p>}
              </div>

              {roleMode === 'STUDENT' ? (
                <>
                  {/* Name */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <User className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        {...register('name')}
                        type="text"
                        className={`input-field pl-10 ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                      />
                    </div>
                    {errors.name && <p className="mt-1 text-xs text-red-500">{errors.name.message}</p>}
                  </div>

                  {/* Semester */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Semester</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <GraduationCap className="h-4 w-4 text-slate-400" />
                      </div>
                      <select
                        {...register('semester')}
                        className={`input-field pl-10 ${errors.semester ? 'border-red-500 focus:ring-red-500' : ''}`}
                      >
                        <option value="">Select Semester</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                          <option key={sem} value={sem}>Semester {sem}</option>
                        ))}
                      </select>
                    </div>
                    {errors.semester && <p className="mt-1 text-xs text-red-500">{errors.semester.message}</p>}
                  </div>

                  {/* Phone */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Phone Number (Optional)</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        {...register('phone')}
                        type="text"
                        className={`input-field pl-10 ${errors.phone ? 'border-red-500 focus:ring-red-500' : ''}`}
                      />
                    </div>
                    {errors.phone && <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>}
                  </div>
                </>
              ) : (
                <>
                  {/* Contact */}
                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Contact Number</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-4 w-4 text-slate-400" />
                      </div>
                      <input
                        {...register('contact')}
                        type="text"
                        className={`input-field pl-10 ${errors.contact ? 'border-red-500 focus:ring-red-500' : ''}`}
                      />
                    </div>
                    {errors.contact && <p className="mt-1 text-xs text-red-500">{errors.contact.message}</p>}
                  </div>

                  {/* Bio */}
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bio (Optional)</label>
                    <div className="relative">
                      <textarea
                        {...register('bio')}
                        rows={2}
                        className={`input-field ${errors.bio ? 'border-red-500 focus:ring-red-500' : ''}`}
                      />
                    </div>
                    {errors.bio && <p className="mt-1 text-xs text-red-500">{errors.bio.message}</p>}
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={`w-full btn-primary py-3 mt-6 flex justify-center items-center ${roleMode === 'STUDENT' ? 'bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500' : 'bg-orange-500 hover:bg-orange-600 focus:ring-orange-500'}`}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Register Account'
              )}
            </button>

            <div className="text-center mt-6">
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-primary dark:text-indigo-400 font-semibold hover:underline"
                >
                  Sign in
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
