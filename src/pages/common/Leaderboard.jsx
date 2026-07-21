import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getLeaderboard } from '../../api/leaderboard';
import { Trophy, Medal, Award, TrendingUp } from 'lucide-react';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const Leaderboard = () => {
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  const DEPARTMENTS = ['All', 'CSE', 'ECE', 'AIDS', 'CSBS', 'IT', 'MECH'];

  const { data: leaderboard = [], isLoading } = useQuery({
    queryKey: ['leaderboard', selectedDepartment],
    queryFn: () => getLeaderboard(selectedDepartment === 'All' ? '' : selectedDepartment),
  });

  if (isLoading) return <div className="p-12"><LoadingSpinner /></div>;

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="text-center space-y-4">
        <div className="inline-flex items-center justify-center p-3 bg-amber-100 dark:bg-amber-500/20 rounded-full mb-2">
          <Trophy className="w-8 h-8 text-amber-600 dark:text-amber-400" />
        </div>
        <h1 className="text-4xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">Leaderboard</h1>
        <p className="text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          Ranking the brightest minds based on their total academic performance and assessments.
        </p>
      </div>

      {/* Department Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-2 justify-center scrollbar-hide">
        {DEPARTMENTS.map(dept => (
          <button
            key={dept}
            onClick={() => setSelectedDepartment(dept)}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedDepartment === dept
                ? 'bg-amber-500 text-white shadow-sm'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {dept}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-sm uppercase tracking-wider">
              <tr>
                <th className="px-8 py-5 font-semibold text-slate-500 dark:text-slate-400 text-center w-24">Rank</th>
                <th className="px-8 py-5 font-semibold text-slate-500 dark:text-slate-400">Student Name</th>
                <th className="px-8 py-5 font-semibold text-slate-500 dark:text-slate-400 hidden sm:table-cell">Reg No</th>
                <th className="px-8 py-5 font-semibold text-slate-500 dark:text-slate-400 hidden md:table-cell">Department</th>
                <th className="px-8 py-5 font-semibold text-slate-500 dark:text-slate-400 text-right">Total Marks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
              {leaderboard.map((student, index) => {
                const rank = index + 1;
                let RankBadge;
                let rowStyle = "hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors";
                let textStyle = "text-slate-700 dark:text-slate-300";

                if (rank === 1) {
                  RankBadge = <Medal className="w-7 h-7 text-yellow-500 mx-auto drop-shadow-md" />;
                  rowStyle = "bg-yellow-50/50 dark:bg-yellow-500/5 hover:bg-yellow-50 dark:hover:bg-yellow-500/10 transition-colors";
                  textStyle = "font-bold text-yellow-700 dark:text-yellow-500";
                } else if (rank === 2) {
                  RankBadge = <Medal className="w-7 h-7 text-slate-400 mx-auto drop-shadow-md" />;
                  rowStyle = "bg-slate-50/50 dark:bg-slate-500/5 hover:bg-slate-100 dark:hover:bg-slate-500/10 transition-colors";
                  textStyle = "font-bold text-slate-700 dark:text-slate-400";
                } else if (rank === 3) {
                  RankBadge = <Medal className="w-7 h-7 text-amber-700 dark:text-amber-600 mx-auto drop-shadow-md" />;
                  rowStyle = "bg-amber-50/30 dark:bg-amber-500/5 hover:bg-amber-50 dark:hover:bg-amber-500/10 transition-colors";
                  textStyle = "font-bold text-amber-800 dark:text-amber-500";
                } else {
                  RankBadge = <span className="font-semibold text-slate-400 dark:text-slate-500">#{rank}</span>;
                }

                return (
                  <tr key={student.id} className={rowStyle}>
                    <td className="px-8 py-6 text-center">
                      <div className="flex justify-center items-center h-full">
                        {RankBadge}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className={`text-base ${textStyle}`}>{student.name}</div>
                    </td>
                    <td className="px-8 py-6 text-slate-500 dark:text-slate-400 hidden sm:table-cell font-mono text-sm">
                      {student.regNo}
                    </td>
                    <td className="px-8 py-6 hidden md:table-cell">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-300">
                        {student.department}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <div className={`text-lg font-bold flex justify-end items-center ${textStyle}`}>
                        {student.totalMarks || 0} <span className="text-xs ml-1 font-normal text-slate-400">pts</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {leaderboard.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-8 py-16 text-center text-slate-500">
                    <Award className="w-12 h-12 mx-auto text-slate-300 mb-4" />
                    No students found. Marks must be entered to appear on the leaderboard!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
