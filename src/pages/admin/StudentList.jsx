import { useState, useEffect } from 'react';
import { getStudents, searchStudents, deleteStudent, getPendingStudents, approveStudent } from '../../api/adminStudents';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { StudentFormModal } from './StudentForm';
import { ManageMarksModal } from './ManageMarksModal';
import { ManageAttendanceModal } from './ManageAttendanceModal';
import { Search, Plus, Edit2, Trash2, ChevronLeft, ChevronRight, FileText, Calendar, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentList = () => {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination State
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  
  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('All');
  
  const DEPARTMENTS = ['All', 'CSE', 'ECE', 'AIDS', 'CSBS', 'IT', 'MECH', 'Pending Signups'];
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  
  // Marks Modal State
  const [isMarksModalOpen, setIsMarksModalOpen] = useState(false);
  const [selectedStudentForMarks, setSelectedStudentForMarks] = useState(null);
  
  // Attendance Modal State
  const [isAttendanceModalOpen, setIsAttendanceModalOpen] = useState(false);
  const [selectedStudentForAttendance, setSelectedStudentForAttendance] = useState(null);
  
  const fetchStudents = async (currentPage = page) => {
    try {
      setLoading(true);
      const data = await getStudents(currentPage);
      setStudents(data.content);
      setTotalPages(data.totalPages);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const fetchFiltered = async () => {
      try {
        setLoading(true);
        if (selectedDepartment === 'Pending Signups') {
          const data = await getPendingStudents(page);
          setStudents(data.content || []);
          setTotalPages(data.totalPages || 1);
        } else if (searchQuery || selectedDepartment !== 'All') {
          const deptParam = selectedDepartment !== 'All' ? selectedDepartment : '';
          const data = await searchStudents(searchQuery, deptParam);
          setStudents(data.content || []); // data is a Page object
          setTotalPages(data.totalPages || 1);
        } else {
          const data = await getStudents(page);
          setStudents(data.content || []);
          setTotalPages(data.totalPages || 1);
        }
      } catch (error) {
        console.error(error);
        toast.error('Failed to fetch students');
      } finally {
        setLoading(false);
      }
    };

    const delayDebounceFn = setTimeout(() => {
      fetchFiltered();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, page, selectedDepartment]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        await deleteStudent(id);
        toast.success('Student deleted successfully');
        fetchStudents();
      } catch (error) {
        console.error(error);
        toast.error('Failed to delete student');
      }
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveStudent(id);
      toast.success('Student approved successfully');
      // Refresh the current view
      setPage(0);
      const data = await getPendingStudents(0);
      setStudents(data.content || []);
      setTotalPages(data.totalPages || 1);
    } catch (error) {
      console.error(error);
      toast.error('Failed to approve student');
    }
  };

  const handleAdd = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  };

  const handleEdit = (student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleManageMarks = (student) => {
    setSelectedStudentForMarks(student);
    setIsMarksModalOpen(true);
  };

  const handleManageAttendance = (student) => {
    setSelectedStudentForAttendance(student);
    setIsAttendanceModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Students Directory</h1>
        <button onClick={handleAdd} className="btn-primary flex items-center">
          <Plus className="w-4 h-4 mr-2" />
          Add Student
        </button>
      </div>

      {/* Department Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-2 scrollbar-hide">
        {DEPARTMENTS.map(dept => (
          <button
            key={dept}
            onClick={() => {
              setSelectedDepartment(dept);
              setPage(0);
              setSearchQuery('');
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
              selectedDepartment === dept
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700'
            }`}
          >
            {dept} {dept !== 'All' && dept !== 'Pending Signups' ? 'Students' : ''}
          </button>
        ))}
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-5 h-5" />
            <input 
              type="text" 
              placeholder="Search by Reg No or Department..."
              className="input-field pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-700">
                <tr>
                  <th className="px-6 py-4">Reg No</th>
                  <th className="px-6 py-4">Name</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Semester</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-slate-500 dark:text-slate-400">
                      No students found.
                    </td>
                  </tr>
                ) : (
                  students.map(student => (
                    <tr key={student.id} className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50/50 dark:hover:bg-slate-700/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-slate-900 dark:text-slate-200">{student.regNo}</td>
                      <td className="px-6 py-4">{student.name}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-400">
                          {student.department}
                        </span>
                      </td>
                      <td className="px-6 py-4">Sem {student.semester}</td>
                      <td className="px-6 py-4 text-right space-x-2">
                        {selectedDepartment === 'Pending Signups' ? (
                          <>
                            <button onClick={() => handleApprove(student.id)} className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow" title="Approve Student">
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(student.id)} className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow" title="Reject/Delete Student">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => handleManageAttendance(student)} className="p-2 text-slate-400 hover:text-emerald-600 dark:hover:text-emerald-400 transition-colors bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow" title="Manage Attendance">
                              <Calendar className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleManageMarks(student)} className="p-2 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow" title="Manage Marks">
                              <FileText className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleEdit(student)} className="p-2 text-slate-400 hover:text-primary dark:hover:text-indigo-400 transition-colors bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow" title="Edit Student">
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDelete(student.id)} className="p-2 text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow" title="Delete Student">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!searchQuery && totalPages > 1 && (
          <div className="p-4 border-t border-slate-200 dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-800/50">
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Page <span className="font-medium text-slate-900 dark:text-slate-200">{page + 1}</span> of <span className="font-medium text-slate-900 dark:text-slate-200">{totalPages}</span>
            </span>
            <div className="flex space-x-2">
              <button 
                onClick={() => setPage(p => Math.max(0, p - 1))}
                disabled={page === 0}
                className="btn-secondary px-3 py-1.5 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
              </button>
              <button 
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))}
                disabled={page === totalPages - 1}
                className="btn-secondary px-3 py-1.5 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </button>
            </div>
          </div>
        )}
      </div>

      <StudentFormModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        studentData={editingStudent} 
        onSuccess={() => fetchStudents()} 
      />

      <ManageMarksModal
        isOpen={isMarksModalOpen}
        onClose={() => setIsMarksModalOpen(false)}
        student={selectedStudentForMarks}
      />

      <ManageAttendanceModal
        isOpen={isAttendanceModalOpen}
        onClose={() => setIsAttendanceModalOpen(false)}
        student={selectedStudentForAttendance}
      />
    </div>
  );
};
