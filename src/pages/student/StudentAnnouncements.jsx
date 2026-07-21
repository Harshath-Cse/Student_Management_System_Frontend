import { useState, useEffect } from 'react';
import { getStudentAnnouncements, getStaffAnnouncements, createStaffAnnouncement } from '../../api/announcements';
import { Megaphone, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../auth/AuthContext';

export const StudentAnnouncements = () => {
  const { user } = useAuth();
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', targetAudience: 'STUDENT_ONLY' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const data = user?.role === 'STAFF' 
        ? await getStaffAnnouncements() 
        : await getStudentAnnouncements();
      setAnnouncements(data);
    } catch (error) {
      console.error(error);
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.content) return;
    setSubmitting(true);
    try {
      await createStaffAnnouncement(formData);
      toast.success('Announcement sent successfully');
      setIsModalOpen(false);
      setFormData({ title: '', content: '', targetAudience: 'STUDENT_ONLY' });
      fetchAnnouncements();
    } catch (error) {
      console.error(error);
      toast.error('Failed to send announcement');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold dark:text-slate-100">Announcements</h1>
          <p className="text-slate-500 dark:text-slate-400">Important updates and notices</p>
        </div>
        {user?.role === 'STAFF' && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary flex items-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Announcement
          </button>
        )}
      </div>

      <div className="space-y-4">
        {announcements.map((announcement) => (
          <div key={announcement.id} className="card p-6 flex flex-col sm:flex-row gap-4 border-l-4 border-l-primary dark:border-l-indigo-500">
            <div className="flex-shrink-0 mt-1">
              <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-900/30 flex items-center justify-center text-primary dark:text-indigo-400">
                <Megaphone className="h-6 w-6" />
              </div>
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start mb-1">
                <h3 className="text-lg font-bold dark:text-slate-100">{announcement.title}</h3>
                <span className="text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap ml-4">
                  {new Date(announcement.createdAt).toLocaleDateString()}
                </span>
              </div>
              <span className="inline-block text-xs font-semibold px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded mb-3">
                To: {announcement.targetAudience === 'ALL' ? 'Everyone' : announcement.targetAudience}
              </span>
              <p className="text-slate-600 dark:text-slate-300 text-sm whitespace-pre-wrap">
                {announcement.content}
              </p>
            </div>
          </div>
        ))}
        
        {announcements.length === 0 && (
          <div className="py-12 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            No new announcements
          </div>
        )}
      </div>

      {isModalOpen && user?.role === 'STAFF' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm overflow-y-auto">
          <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl w-full max-w-lg my-8">
            <form onSubmit={handleSubmit} className="p-6">
              <h2 className="text-2xl font-bold mb-6 dark:text-slate-100">Create Announcement</h2>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-slate-300">Title</label>
                  <input
                    type="text"
                    required
                    className="input-field w-full"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-slate-300">Target Audience</label>
                  <select
                    className="input-field w-full"
                    value={formData.targetAudience}
                    onChange={(e) => setFormData({ ...formData, targetAudience: e.target.value })}
                  >
                    <option value="STUDENT_ONLY">All Students</option>
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="MECH">MECH</option>
                    <option value="IT">IT</option>
                    <option value="AIDS">AIDS</option>
                    <option value="CSBS">CSBS</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1 dark:text-slate-300">Message Content</label>
                  <textarea
                    required
                    rows="5"
                    className="input-field w-full resize-none"
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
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
                  {submitting ? 'Sending...' : 'Send Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
