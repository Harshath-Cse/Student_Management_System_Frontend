import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAssessments, createAssessment, addMarksToAssessment, deleteAssessment, downloadQuestionPdf, downloadStudentAnswerPdf } from '../../api/staffAssessments';
import { getStudents } from '../../api/adminStudents';
import { useForm } from 'react-hook-form';
import { Plus, ClipboardList, X, Trash2, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const StaffAssessments = () => {
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedAssessment, setSelectedAssessment] = useState(null);
  
  const { register, handleSubmit, reset } = useForm();
  const { register: registerMarks, handleSubmit: handleMarksSubmit, reset: resetMarks } = useForm();

  const { data: assessments = [], isLoading: loadingAssessments } = useQuery({
    queryKey: ['assessments'],
    queryFn: getAssessments
  });

  const { data: studentsData, isLoading: loadingStudents } = useQuery({
    queryKey: ['students'],
    queryFn: () => getStudents(0, 100), // Get up to 100 students for simplicity
    enabled: !!selectedAssessment
  });

  const students = studentsData?.content || [];

  const createMutation = useMutation({
    mutationFn: createAssessment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      toast.success('Assessment created successfully');
      setShowCreateForm(false);
      reset();
    },
    onError: (error) => toast.error(`Failed to create assessment: ${error.response?.data?.message || error.response?.data || error.message}`)
  });

  const marksMutation = useMutation({
    mutationFn: (data) => addMarksToAssessment(selectedAssessment.id, data),
    onSuccess: () => {
      toast.success('Marks saved successfully!');
      setSelectedAssessment(null);
      resetMarks();
    },
    onError: () => toast.error('Failed to save marks')
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAssessment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assessments'] });
      toast.success('Assessment deleted successfully');
    },
    onError: () => toast.error('Failed to delete assessment')
  });

  const handleDownloadQuestion = async (assessmentId, assessmentName) => {
    try {
      const data = await downloadQuestionPdf(assessmentId);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${assessmentName}_question.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      toast.error('Failed to download question PDF (might not exist)');
    }
  };

  const handleDownloadAnswer = async (assessmentId, studentId, studentName) => {
    try {
      const data = await downloadStudentAnswerPdf(assessmentId, studentId);
      const url = window.URL.createObjectURL(new Blob([data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${studentName}_answer.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
    } catch (error) {
      toast.error('Student has not submitted a PDF');
    }
  };

  const onSubmit = (data) => createMutation.mutate(data);

  const onMarksSubmit = (data) => {
    // data.marks is an object like { studentId: "score" }
    const marksPayload = Object.entries(data.marks)
      .filter(([_, score]) => score !== '' && score !== null)
      .map(([studentId, score]) => ({
        studentId: parseInt(studentId),
        marksScored: parseFloat(score)
      }));
    
    if (marksPayload.length === 0) {
      toast.error('Please enter at least one mark');
      return;
    }
    
    marksMutation.mutate(marksPayload);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <ClipboardList className="w-6 h-6 mr-2 text-indigo-500" />
          Assessments
        </h1>
        <button onClick={() => setShowCreateForm(!showCreateForm)} className="btn-primary py-2 px-4 flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          Create Test
        </button>
      </div>

      {showCreateForm && (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
          <h2 className="text-lg font-semibold mb-4 text-slate-800 dark:text-slate-100">Create New Assessment</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-2xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Test Name</label>
                <input type="text" {...register('name', { required: true })} className="input-field w-full" placeholder="e.g. Midterm Physics" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Start Date</label>
                <input type="date" {...register('startDate', { required: true })} className="input-field w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">End Date</label>
                <input type="date" {...register('endDate', { required: true })} className="input-field w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Total Marks</label>
                <input type="number" {...register('totalMarks', { required: true })} className="input-field w-full" placeholder="100" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Question PDF (Optional)</label>
                <input type="file" accept=".pdf" {...register('file')} className="input-field w-full" />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-4">
              <button type="button" onClick={() => setShowCreateForm(false)} className="btn-secondary py-2 px-4">Cancel</button>
              <button type="submit" disabled={createMutation.isPending} className="btn-primary py-2 px-4 min-w-[100px]">
                {createMutation.isPending ? 'Saving...' : 'Create'}
              </button>
            </div>
          </form>
        </div>
      )}

      {loadingAssessments ? (
        <LoadingSpinner />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {assessments.map(assessment => (
            <div key={assessment.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 relative">
              <button
                onClick={() => {
                  if (window.confirm('Are you sure you want to delete this assessment? All marks tied to this assessment will also be deleted.')) {
                    deleteMutation.mutate(assessment.id);
                  }
                }}
                className="absolute top-4 right-4 text-slate-400 hover:text-red-500 transition-colors"
                title="Delete Assessment"
              >
                <Trash2 className="w-5 h-5" />
              </button>
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 pr-8">{assessment.name}</h3>
              <p className="text-sm text-slate-500 mb-4">{assessment.startDate} to {assessment.endDate} • {assessment.totalMarks} Marks</p>
              
              <div className="flex gap-2">
                <button onClick={() => setSelectedAssessment(assessment)} className="flex-1 btn-secondary py-2">
                  Enter Marks
                </button>
                <button onClick={() => handleDownloadQuestion(assessment.id, assessment.name)} className="btn-secondary py-2 px-3" title="Download Question PDF">
                  <Download className="w-5 h-5 text-indigo-500" />
                </button>
              </div>
            </div>
          ))}
          
          {assessments.length === 0 && !showCreateForm && (
            <div className="col-span-full py-12 text-center text-slate-500">
              No assessments found. Create one to get started!
            </div>
          )}
        </div>
      )}

      {/* Marks Modal */}
      {selectedAssessment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
              <div>
                <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Enter Marks for {selectedAssessment.name}</h2>
                <p className="text-sm text-slate-500">Out of {selectedAssessment.totalMarks} marks</p>
              </div>
              <button onClick={() => setSelectedAssessment(null)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 overflow-y-auto flex-1">
              {loadingStudents ? (
                <LoadingSpinner />
              ) : (
                <form id="marksForm" onSubmit={handleMarksSubmit(onMarksSubmit)}>
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-slate-500 border-b border-slate-200 dark:border-slate-700">
                        <th className="pb-3 font-medium">Reg No</th>
                        <th className="pb-3 font-medium">Student Name</th>
                        <th className="pb-3 font-medium text-right">Marks Scored</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50">
                      {students.map(student => (
                        <tr key={student.id}>
                          <td className="py-3 text-slate-600 dark:text-slate-400">{student.regNo}</td>
                          <td className="py-3 font-medium text-slate-800 dark:text-slate-200">
                            <div className="flex items-center gap-2">
                              {student.name}
                              <button type="button" onClick={() => handleDownloadAnswer(selectedAssessment.id, student.id, student.name)} className="text-indigo-500 hover:text-indigo-600 transition-colors" title="Download Answer PDF">
                                <Download className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                          <td className="py-3 text-right">
                            <input 
                              type="number" 
                              step="0.01"
                              max={selectedAssessment.totalMarks}
                              className="input-field w-24 text-right" 
                              {...registerMarks(`marks.${student.id}`)}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </form>
              )}
            </div>
            
            <div className="p-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3 bg-slate-50 dark:bg-slate-800/50">
              <button onClick={() => setSelectedAssessment(null)} className="btn-secondary py-2 px-6">Cancel</button>
              <button type="submit" form="marksForm" disabled={marksMutation.isPending} className="btn-primary py-2 px-6">
                {marksMutation.isPending ? 'Saving...' : 'Save All Marks'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
