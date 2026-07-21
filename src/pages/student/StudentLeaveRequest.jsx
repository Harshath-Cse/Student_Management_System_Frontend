import { useState, useEffect } from 'react';
import { getMyLeaveRequests, submitLeaveRequest, deleteLeaveRequest } from '../../api/leaveRequests';
import { Plus, Trash2, CheckCircle, XCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentLeaveRequest = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ startDate: '', endDate: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await getMyLeaveRequests();
      setRequests(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load your leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.startDate || !formData.endDate || !formData.reason) return;
    
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      toast.error('End date cannot be before start date');
      return;
    }

    setSubmitting(true);
    try {
      await submitLeaveRequest(formData);
      toast.success('Leave request submitted');
      setIsModalOpen(false);
      setFormData({ startDate: '', endDate: '', reason: '' });
      fetchRequests();
    } catch (error) {
      console.error(error);
      toast.error('Failed to submit leave request');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this request?')) return;
    try {
      await deleteLeaveRequest(id);
      toast.success('Request cancelled');
      fetchRequests();
    } catch (error) {
      console.error(error);
      toast.error('Failed to cancel request');
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold dark:text-slate-100">Leave Requests</h1>
          <p className="text-slate-500 dark:text-slate-400">View and submit leave requests</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          Request Leave
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requests.map((request) => (
          <div key={request.id} className="card p-6 flex flex-col relative overflow-hidden">
            <div className={`absolute top-0 left-0 w-1 h-full 
              ${request.status === 'APPROVED' ? 'bg-green-500' : 
                request.status === 'REJECTED' ? 'bg-red-500' : 'bg-yellow-500'}`} 
            />
            
            <div className="flex justify-between items-start mb-4 ml-2">
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border
                ${request.status === 'APPROVED' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50' : 
                  request.status === 'REJECTED' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50' : 
                  'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800/50'}`}
              >
                {request.status === 'APPROVED' && <CheckCircle className="w-3 h-3 mr-1" />}
                {request.status === 'REJECTED' && <XCircle className="w-3 h-3 mr-1" />}
                {request.status === 'PENDING' && <Clock className="w-3 h-3 mr-1" />}
                {request.status}
              </span>
              
              {request.status === 'PENDING' && (
                <button 
                  onClick={() => handleDelete(request.id)}
                  className="text-red-500 hover:text-red-700 dark:hover:text-red-400 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                  title="Cancel Request"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            
            <div className="ml-2">
              <h3 className="text-sm font-semibold mb-1 text-slate-500 dark:text-slate-400">Date Range</h3>
              <p className="text-base font-medium dark:text-slate-200 mb-4">
                {new Date(request.startDate).toLocaleDateString()} to {new Date(request.endDate).toLocaleDateString()}
              </p>
              
              <h3 className="text-sm font-semibold mb-1 text-slate-500 dark:text-slate-400">Reason</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300">
                {request.reason}
              </p>
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500 ml-2">
              Submitted on {new Date(request.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
        
        {requests.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            You have no leave requests
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md my-8">
            <form onSubmit={handleSubmit} className="p-6">
              <h2 className="text-2xl font-bold mb-6 dark:text-slate-100">Request Leave</h2>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1 dark:text-slate-300">Start Date</label>
                    <input
                      type="date"
                      required
                      className="input-field w-full"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1 dark:text-slate-300">End Date</label>
                    <input
                      type="date"
                      required
                      className="input-field w-full"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-slate-300">Reason for Leave</label>
                  <textarea
                    required
                    rows="4"
                    className="input-field w-full resize-none"
                    placeholder="Please explain why you need leave..."
                    value={formData.reason}
                    onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  />
                </div>
              </div>
              
              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary"
                >
                  {submitting ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
