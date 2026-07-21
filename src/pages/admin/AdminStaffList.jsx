import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getStaff, createStaff, deleteStaff, getPendingStaff, approveStaff } from '../../api/adminStaff';
import { useForm } from 'react-hook-form';
import { Plus, X, Trash2, Edit, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export const AdminStaffList = () => {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState('ALL'); // 'ALL' or 'PENDING'
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const { data: rawStaffList = [], isLoading, refetch } = useQuery({
    queryKey: ['adminStaff', viewMode === 'PENDING' ? 'PENDING' : 'ALL'],
    queryFn: () => viewMode === 'PENDING' ? getPendingStaff() : getStaff()
  });

  const staffList = viewMode === 'ALL' || viewMode === 'PENDING' 
    ? rawStaffList 
    : rawStaffList.filter(staff => staff.department === viewMode);

  const createMutation = useMutation({
    mutationFn: createStaff,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStaff'] });
      toast.success('Staff created successfully');
      setShowModal(false);
      reset();
    },
    onError: (err) => {
      toast.error(err?.response?.data?.message || 'Failed to create staff');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: deleteStaff,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStaff'] });
      toast.success('Staff deleted successfully');
    },
    onError: () => toast.error('Failed to delete staff')
  });

  const approveMutation = useMutation({
    mutationFn: approveStaff,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminStaff'] });
      toast.success('Staff approved successfully');
    },
    onError: () => toast.error('Failed to approve staff')
  });

  const onSubmit = (data) => {
    createMutation.mutate(data);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this staff member? This will also remove their login access.')) {
      deleteMutation.mutate(id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Teachers & Staff</h1>
        <button onClick={() => setShowModal(true)} className="btn-primary py-2 px-4 flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          Add Staff
        </button>
      </div>

      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        {['ALL', 'CSE', 'ECE', 'AIDS', 'CSBS', 'IT', 'MECH', 'PENDING'].map((mode) => {
          const isPending = mode === 'PENDING';
          const label = isPending ? 'Pending Signups' : (mode === 'ALL' ? 'All Staff' : `${mode} Staff`);
          return (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                viewMode === mode
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>

      <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        {isLoading ? (
          <div className="p-12"><LoadingSpinner /></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-700 text-sm">
                <tr>
                  <th className="px-6 py-4 font-medium text-slate-500 dark:text-slate-400">Staff ID</th>
                  <th className="px-6 py-4 font-medium text-slate-500 dark:text-slate-400">Username</th>
                  <th className="px-6 py-4 font-medium text-slate-500 dark:text-slate-400">Email</th>
                  <th className="px-6 py-4 font-medium text-slate-500 dark:text-slate-400">Department</th>
                  <th className="px-6 py-4 font-medium text-slate-500 dark:text-slate-400">Contact</th>
                  <th className="px-6 py-4 font-medium text-slate-500 dark:text-slate-400 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700/50 text-sm">
                {staffList.map((staff) => (
                  <tr key={staff.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">{staff.employeeId}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{staff.username}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{staff.email}</td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-400">
                        {staff.department || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-400">{staff.contact}</td>
                    <td className="px-6 py-4 text-right space-x-2">
                      {viewMode === 'PENDING' && (
                        <button onClick={() => approveMutation.mutate(staff.id)} className="p-2 text-slate-400 hover:text-emerald-500 transition-colors rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-500/10" title="Approve">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                      )}
                      <button onClick={() => handleDelete(staff.id)} className="p-2 text-slate-400 hover:text-red-500 transition-colors rounded-lg hover:bg-red-50 dark:hover:bg-red-500/10" title={viewMode === 'PENDING' ? 'Reject' : 'Delete'}>
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {staffList.length === 0 && (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center text-slate-500">
                      {viewMode === 'PENDING' ? 'No pending signups found.' : 'No staff members found. Click "Add Staff" to create one.'}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">Add New Staff</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-300">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Staff ID</label>
                <input type="text" {...register('employeeId', { required: true })} className="input-field w-full" placeholder="e.g. 001" />
                {errors.employeeId && <span className="text-red-500 text-xs">This field is required</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Username</label>
                <input type="text" {...register('username', { required: true })} className="input-field w-full" placeholder="e.g. jdoe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Password</label>
                <input type="password" {...register('password', { required: true })} className="input-field w-full" placeholder="Temporary password" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Email</label>
                <input type="email" {...register('email', { required: true })} className="input-field w-full" placeholder="email@school.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Contact Number</label>
                <input type="text" {...register('contact', { required: true })} className="input-field w-full" placeholder="Phone number" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                <select {...register('department', { required: true })} className="input-field w-full">
                  <option value="">Select Department</option>
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="AIDS">AIDS</option>
                  <option value="CSBS">CSBS</option>
                  <option value="IT">IT</option>
                  <option value="MECH">MECH</option>
                </select>
                {errors.department && <span className="text-red-500 text-xs">This field is required</span>}
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Bio (Optional)</label>
                <textarea {...register('bio')} className="input-field w-full" rows="3" placeholder="Short description..."></textarea>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary py-2 px-6">Cancel</button>
                <button type="submit" disabled={createMutation.isPending} className="btn-primary py-2 px-6">
                  {createMutation.isPending ? 'Saving...' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
