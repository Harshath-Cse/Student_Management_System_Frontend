import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getMyAssessments, downloadQuestionPdf, submitAnswerPdf } from '../../api/studentAssessments';
import { ClipboardList, Download, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const StudentAssessments = () => {
  const queryClient = useQueryClient();
  const [selectedAssessmentId, setSelectedAssessmentId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const { data: assessments = [], isLoading } = useQuery({
    queryKey: ['studentAssessments'],
    queryFn: getMyAssessments
  });

  const submitMutation = useMutation({
    mutationFn: ({ id, file }) => submitAnswerPdf(id, file),
    onSuccess: () => {
      toast.success('Answer submitted successfully!');
      setSelectedAssessmentId(null);
      setSelectedFile(null);
      queryClient.invalidateQueries({ queryKey: ['studentAssessments'] });
    },
    onError: () => toast.error('Failed to submit answer')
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
      toast.error('Failed to download question PDF');
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmitAnswer = (e) => {
    e.preventDefault();
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }
    submitMutation.mutate({ id: selectedAssessmentId, file: selectedFile });
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100 flex items-center">
          <ClipboardList className="w-6 h-6 mr-2 text-indigo-500" />
          My Assessments
        </h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assessments.map(assessment => (
          <div key={assessment.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-2">{assessment.name}</h3>
            <p className="text-sm text-slate-500 mb-4">
              Duration: {assessment.startDate} to {assessment.endDate}
              <br />
              Total Marks: {assessment.totalMarks}
            </p>
            
            <div className="flex gap-2 mt-4">
              <button 
                onClick={() => handleDownloadQuestion(assessment.id, assessment.name)} 
                className="flex-1 btn-secondary py-2 flex items-center justify-center text-sm"
                title="Download Question PDF"
              >
                <Download className="w-4 h-4 mr-2" /> Question
              </button>
              <button 
                onClick={() => { setSelectedAssessmentId(assessment.id); setSelectedFile(null); }} 
                className="flex-1 btn-primary py-2 flex items-center justify-center text-sm"
              >
                <Upload className="w-4 h-4 mr-2" /> Submit
              </button>
            </div>
          </div>
        ))}
        
        {assessments.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 bg-white dark:bg-slate-800 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700">
            No active assessments available for your department.
          </div>
        )}
      </div>

      {selectedAssessmentId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4 dark:text-slate-100">Submit Assessment Answer</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Please upload your answer in PDF format.</p>
            
            <form onSubmit={handleSubmitAnswer}>
              <div className="mb-4">
                <input 
                  type="file" 
                  accept=".pdf" 
                  onChange={handleFileChange}
                  className="input-field w-full"
                  required
                />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => { setSelectedAssessmentId(null); setSelectedFile(null); }}
                  className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitMutation.isPending || !selectedFile}
                  className="btn-primary"
                >
                  {submitMutation.isPending ? 'Uploading...' : 'Submit Answer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
