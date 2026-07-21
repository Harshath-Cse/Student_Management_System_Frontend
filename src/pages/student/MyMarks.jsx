import { useQuery } from '@tanstack/react-query';
import { getMyMarks } from '../../api/student';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { FileText, Award, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

export const MyMarks = () => {
  const { data: marks = [], isLoading: loading } = useQuery({
    queryKey: ['myMarks'],
    queryFn: getMyMarks,
    onError: (error) => {
      console.error(error);
      toast.error('Failed to load marks');
    }
  });

  if (loading) return <LoadingSpinner />;

  // Group marks by semester
  const groupedMarks = marks.reduce((acc, mark) => {
    if (!acc[mark.semester]) {
      acc[mark.semester] = [];
    }
    acc[mark.semester].push(mark);
    return acc;
  }, {});

  const semesters = Object.keys(groupedMarks).sort((a, b) => b - a);

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
        <div className="w-12 h-12 bg-indigo-50 rounded-xl flex items-center justify-center">
          <Award className="w-6 h-6 text-primary" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-800">My Academic Record</h1>
          <p className="text-sm text-slate-500">View your grades and performance across all semesters.</p>
        </div>
      </div>

      {marks.length === 0 ? (
        <div className="card text-center py-16">
          <FileText className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-700">No marks found</h3>
          <p className="text-slate-500 mt-1">Your academic records have not been uploaded yet.</p>
        </div>
      ) : (
        semesters.map(semester => (
          <div key={semester} className="card p-0 overflow-hidden border-t-4 border-t-primary shadow-sm hover:shadow-md transition-shadow">
            <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-bold text-slate-800">Semester {semester}</h2>
              </div>
              <span className="text-xs font-medium bg-white px-3 py-1 rounded-full border border-slate-200 text-slate-600 shadow-sm">
                {groupedMarks[semester].length} Subjects
              </span>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-white text-slate-500 text-xs uppercase tracking-wider font-semibold border-b border-slate-100">
                  <tr>
                    <th className="px-6 py-4 w-1/2">Subject</th>
                    <th className="px-6 py-4">Score</th>
                    <th className="px-6 py-4">Total</th>
                    <th className="px-6 py-4 text-right">Grade</th>
                  </tr>
                </thead>
                <tbody>
                  {groupedMarks[semester].map((mark) => (
                    <tr key={mark.id} className="border-b border-slate-50 last:border-0 hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-800">{mark.subjectName || mark.subject_name || mark.subject || 'Unknown Subject'}</td>
                      <td className="px-6 py-4">{mark.marksObtained}</td>
                      <td className="px-6 py-4 text-slate-400">{mark.totalMarks}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-lg text-xs font-bold min-w-[2.5rem]
                          ${['A+', 'A', 'S'].includes(mark.grade.toUpperCase()) ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 
                            ['B+', 'B'].includes(mark.grade.toUpperCase()) ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                            ['C', 'D'].includes(mark.grade.toUpperCase()) ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                            'bg-rose-100 text-rose-800 border border-rose-200'
                          }`}
                        >
                          {mark.grade}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))
      )}
    </div>
  );
};
