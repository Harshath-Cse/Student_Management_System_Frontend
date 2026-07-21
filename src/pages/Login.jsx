import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '../auth/AuthContext';
import { loginApi } from '../api/auth';
import toast from 'react-hot-toast';
import { User, Lock, GraduationCap, Eye, EyeOff, Shield, Users } from 'lucide-react';

const loginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [roleMode, setRoleMode] = useState('STUDENT');

  const getRoleConfig = () => {
    switch (roleMode) {
      case 'ADMIN': return { title: 'Admin Portal', icon: <Shield size={32} />, color: 'from-rose-500 to-red-600', shadow: 'shadow-red-500/30' };
      case 'STAFF': return { title: 'Staff Portal', icon: <Users size={32} />, color: 'from-amber-500 to-orange-600', shadow: 'shadow-orange-500/30' };
      case 'STUDENT': default: return { title: 'Student Portal', icon: <GraduationCap size={32} />, color: 'from-primary to-indigo-500', shadow: 'shadow-indigo-500/30' };
    }
  };
  const config = getRoleConfig();

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    try {
      setIsLoading(true);
      const res = await loginApi(data);
      
      const { token, type: _type, ...userData } = res;
      login(userData, token);
      
      toast.success(`Welcome back, ${userData.username}!`);
      
      if (userData.firstLoginResetRequired) {
        navigate('/student/change-password');
      } else if (userData.role === 'ADMIN') {
        navigate('/admin');
      } else if (userData.role === 'STAFF') {
        navigate('/staff');
      } else {
        navigate('/student/profile');
      }
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-4 relative overflow-hidden transition-colors">
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-primary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob"></div>
      <div className="absolute top-[20%] right-[-10%] w-96 h-96 bg-indigo-300/30 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000"></div>
      <div className="absolute bottom-[-20%] left-[20%] w-96 h-96 bg-emerald-300/20 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl rounded-2xl shadow-xl border border-white dark:border-slate-700 p-8 transition-colors">
          
          <div className="flex justify-center space-x-2 mb-8 bg-slate-100 dark:bg-slate-700/50 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setRoleMode('STUDENT')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${roleMode === 'STUDENT' ? 'bg-white dark:bg-slate-800 shadow text-primary dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
            >
              Student
            </button>
            <button
              type="button"
              onClick={() => setRoleMode('STAFF')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${roleMode === 'STAFF' ? 'bg-white dark:bg-slate-800 shadow text-orange-500' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
            >
              Staff
            </button>
            <button
              type="button"
              onClick={() => setRoleMode('ADMIN')}
              className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all ${roleMode === 'ADMIN' ? 'bg-white dark:bg-slate-800 shadow text-red-500' : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'}`}
            >
              Admin
            </button>
          </div>

          <div className="flex flex-col items-center mb-8">
            <div className={`w-16 h-16 bg-gradient-to-tr ${config.color} rounded-2xl flex items-center justify-center text-white mb-4 shadow-lg ${config.shadow} transition-all`}>
              {config.icon}
            </div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 transition-colors">{config.title}</h1>
            <p className="text-slate-500 dark:text-slate-400 mt-1">Sign in to your account</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  {...register('username')}
                  type="text"
                  placeholder="Registration Number / Username"
                  className={`input-field pl-10 ${errors.username ? 'border-red-500 focus:ring-red-500' : ''}`}
                />
              </div>
              {errors.username && <p className="mt-1 text-sm text-red-500">{errors.username.message}</p>}
            </div>

            <div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-400" />
                </div>
                <input
                  {...register('password')}
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5" />
                  ) : (
                    <Eye className="h-5 w-5" />
                  )}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-3 mt-4 flex justify-center items-center"
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Sign In'
              )}
            </button>

            <div className="text-center mt-6">
              <p className="text-slate-500 dark:text-slate-400 text-sm">
                Don't have an account?{' '}
                <button
                  type="button"
                  onClick={() => navigate('/signup')}
                  className="text-primary dark:text-indigo-400 font-semibold hover:underline"
                >
                  Sign up
                </button>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
