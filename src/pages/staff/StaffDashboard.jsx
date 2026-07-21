import React from 'react';
import { useAuth } from '../../auth/AuthContext';
import { BookOpen, Users, ClipboardList, TrendingUp, Trophy, ArrowRight, Clock, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { getAssessments } from '../../api/staffAssessments';
import { getStudents } from '../../api/adminStudents';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const StaffDashboard = () => {
  const { user } = useAuth();

  const { data: assessments = [], isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: getAssessments
  });

  const { data: studentsData, isLoading: loadingStudents } = useQuery({
    queryKey: ['students'],
    queryFn: () => getStudents(0, 1) // Just need totalElements
  });

  if (loadingAssessments || loadingStudents) return <LoadingSpinner />;

  const totalStudents = studentsData?.totalElements || 0;
  const activeAssessments = assessments.filter(a => new Date(a.endDate) >= new Date()).length;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center bg-gradient-to-r from-indigo-600 to-indigo-800 p-8 rounded-3xl text-white shadow-lg shadow-indigo-500/30">
        <div>
          <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.username}! 👋</h1>
          <p className="text-indigo-100 opacity-90">Here is what's happening in your classes today.</p>
        </div>
        <div className="hidden md:flex gap-4">
          <Link to="/staff/assessments" className="bg-white/20 hover:bg-white/30 backdrop-blur-md transition-colors px-6 py-2.5 rounded-xl font-medium flex items-center">
            <PlusCircle className="w-5 h-5 mr-2" /> New Test
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Assessments" 
          value={assessments.length} 
          icon={<ClipboardList className="w-6 h-6 text-indigo-500" />} 
          trend="All time"
        />
        <StatCard 
          title="Active Assessments" 
          value={activeAssessments} 
          icon={<Clock className="w-6 h-6 text-emerald-500" />} 
          trend="Currently ongoing"
        />
        <StatCard 
          title="Total Students" 
          value={totalStudents} 
          icon={<Users className="w-6 h-6 text-blue-500" />} 
          trend="Enrolled in system"
        />
        <StatCard 
          title="Leaderboard" 
          value="View" 
          icon={<Trophy className="w-6 h-6 text-amber-500" />} 
          link="/leaderboard"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Recent Assessments</h3>
            <Link to="/staff/assessments" className="text-indigo-600 dark:text-indigo-400 text-sm font-medium hover:underline flex items-center">
              View All <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          
          <div className="space-y-4">
            {assessments.slice(0, 4).map(assessment => (
              <div key={assessment.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-700/50 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 dark:text-slate-200">{assessment.name}</h4>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{assessment.startDate} to {assessment.endDate}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                    {assessment.totalMarks} Marks
                  </span>
                </div>
              </div>
            ))}
            {assessments.length === 0 && (
              <div className="text-center py-8 text-slate-500">No assessments created yet.</div>
            )}
          </div>
        </div>

        <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-6 shadow-sm border border-slate-700 text-white flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-2xl group-hover:bg-indigo-500/30 transition-colors"></div>
          <div>
            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center mb-6 backdrop-blur-sm border border-white/10">
              <Trophy className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-2xl font-bold mb-2">Check the Leaderboard</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              See how your students are performing across all departments. The leaderboard dynamically updates as you enter marks!
            </p>
          </div>
          <Link to="/leaderboard" className="w-full py-3 bg-white text-slate-900 font-bold rounded-xl text-center hover:bg-slate-100 transition-colors">
            Go to Leaderboard
          </Link>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, trend, link }) => {
  const content = (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 hover:shadow-md transition-shadow relative overflow-hidden group">
      <div className="absolute top-0 right-0 p-4 opacity-5 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-500">
        {icon}
      </div>
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-700/50 flex items-center justify-center">
          {icon}
        </div>
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">{title}</p>
        <h3 className="text-3xl font-bold text-slate-800 dark:text-slate-100">{value}</h3>
        {trend && <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium mt-2">{trend}</p>}
      </div>
    </div>
  );

  return link ? <Link to={link}>{content}</Link> : content;
};
