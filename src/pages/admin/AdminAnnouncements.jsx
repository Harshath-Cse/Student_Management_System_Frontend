import { useState, useEffect } from 'react';
import { getAllAnnouncements, createAnnouncement, deleteAnnouncement } from '../../api/announcements';
import { Plus, Trash2, Megaphone } from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminAnnouncements = () => {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', content: '', targetAudience: 'ALL' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const fetchAnnouncements = async () => {
    try {
      const data = await getAllAnnouncements();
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
      await createAnnouncement(formData);
      toast.success('Announcement created');
      setIsModalOpen(false);
      setFormData({ title: '', content: '', targetAudience: 'ALL' });
      fetchAnnouncements();
    } catch (error) {
      console.error(error);
      toast.error('Failed to create announcement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this announcement?')) return;
    try {
      await deleteAnnouncement(id);
      toast.success('Announcement deleted');
      fetchAnnouncements();
    } catch (error) {
      console.error(error);
      toast.error('Failed to delete announcement');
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
          <p className="text-slate-500 dark:text-slate-400">Manage global and departmental announcements</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="btn-primary flex items-center"
        >
          <Plus className="h-5 w-5 mr-2" />
          New Announcement
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {announcements.map((announcement) => (
          <div key={announcement.id} className="card p-6 flex flex-col">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center text-primary dark:text-indigo-400">
                <Megaphone className="h-5 w-5 mr-2" />
                <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 dark:bg-indigo-900/50 rounded-full">
                  {announcement.targetAudience}
                </span>
              </div>
              <button 
                onClick={() => handleDelete(announcement.id)}
                className="text-red-500 hover:text-red-700 dark:hover:text-red-400 p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            <h3 className="text-lg font-bold mb-2 dark:text-slate-100">{announcement.title}</h3>
            <p className="text-slate-600 dark:text-slate-400 text-sm whitespace-pre-wrap flex-1">
              {announcement.content}
            </p>
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 text-xs text-slate-400 dark:text-slate-500">
              {new Date(announcement.createdAt).toLocaleString()}
            </div>
          </div>
        ))}
        
        {announcements.length === 0 && (
          <div className="col-span-full py-12 text-center text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-800 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            No announcements found
          </div>
        )}
      </div>

      {isModalOpen && (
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
                    <option value="ALL">All Users</option>
                    <option value="STAFF_ONLY">All Staff</option>
                    <option value="STUDENT_ONLY">All Students</option>
                    <option value="CSE">CSE</option>
                    <option value="ECE">ECE</option>
                    <option value="MECH">MECH</option>
                    <option value="IT">IT</option>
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
                  {submitting ? 'Posting...' : 'Post Announcement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
