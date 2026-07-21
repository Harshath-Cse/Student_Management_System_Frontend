import { useState, useEffect } from 'react';
import { getStudentLeaveRequests, updateLeaveStatus } from '../../api/leaveRequests';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const StaffLeaveApprovals = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const data = await getStudentLeaveRequests();
      setRequests(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load leave requests');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, status) => {
    try {
      await updateLeaveStatus(id, status);
      toast.success(`Request ${status.toLowerCase()}`);
      fetchRequests();
    } catch (error) {
      console.error(error);
      toast.error('Failed to update status');
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold dark:text-slate-100">Leave Approvals</h1>
        <p className="text-slate-500 dark:text-slate-400">Review and manage student leave requests</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800/50 border-b dark:border-slate-700">
                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Student</th>
                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Dates</th>
                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Reason</th>
                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Submitted</th>
                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300">Status</th>
                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-300 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {requests.map((request) => (
                <tr key={request.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <td className="p-4">
                    <div className="font-medium text-slate-900 dark:text-slate-200">{request.userName}</div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">{request.userIdentifier}</div>
                  </td>
                  <td className="p-4">
                    <div className="text-sm text-slate-900 dark:text-slate-300">
                      {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-4">
                    <p className="text-sm text-slate-600 dark:text-slate-400 max-w-xs truncate" title={request.reason}>
                      {request.reason}
                    </p>
                  </td>
                  <td className="p-4 text-sm text-slate-500 dark:text-slate-400">
                    {new Date(request.createdAt).toLocaleDateString()}
                  </td>
                  <td className="p-4">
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
                  </td>
                  <td className="p-4 text-right">
                    {request.status === 'PENDING' && (
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleStatusUpdate(request.id, 'APPROVED')}
                          className="px-3 py-1 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-md transition-colors"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(request.id, 'REJECTED')}
                          className="px-3 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md transition-colors"
                        >
                          Reject
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
              {requests.length === 0 && (
                <tr>
                  <td colSpan="6" className="p-8 text-center text-slate-500 dark:text-slate-400">
                    No leave requests found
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
