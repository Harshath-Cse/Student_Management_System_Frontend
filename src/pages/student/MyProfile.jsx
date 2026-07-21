import { useState, useEffect } from 'react';
import { getMyProfile, updateMyProfile } from '../../api/student';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { User, Phone, Mail, GraduationCap, Building2, Calendar, Edit2, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';

export const MyProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [phoneInput, setPhoneInput] = useState('');

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const data = await getMyProfile();
      setProfile(data);
      setPhoneInput(data.phone || '');
    } catch (error) {
      console.error(error);
      toast.error('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleSavePhone = async () => {
    try {
      if (phoneInput.length < 10) {
        toast.error('Please enter a valid phone number');
        return;
      }
      
      // Send the current DTO with only phone changed. (Backend allows full DTO, but UI restricts it)
      await updateMyProfile({
        name: profile.name,
        department: profile.department,
        semester: profile.semester,
        dob: profile.dob,
        phone: phoneInput
      });
      
      toast.success('Phone number updated!');
      setProfile({ ...profile, phone: phoneInput });
      setIsEditing(false);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.error || 'Failed to update phone');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!profile) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">My Profile</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Profile Summary Card */}
        <div className="card text-center space-y-4 md:col-span-1 border-t-4 border-t-primary shadow-lg">
          <div className="w-24 h-24 bg-gradient-to-tr from-indigo-100 to-indigo-50 rounded-full mx-auto flex items-center justify-center border-4 border-white shadow-md">
            <User className="w-10 h-10 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">{profile.name}</h2>
            <p className="text-primary font-medium">{profile.regNo}</p>
          </div>
          <div className="pt-4 border-t border-slate-100">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-50 text-indigo-700">
              Semester {profile.semester}
            </span>
          </div>
        </div>

        {/* Details Card */}
        <div className="card md:col-span-2 space-y-6 shadow-md">
          <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2">Academic Details</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <InfoItem icon={<Building2 />} label="Department" value={profile.department} />
            <InfoItem icon={<GraduationCap />} label="Semester" value={profile.semester} />
            <InfoItem icon={<Mail />} label="Email Address" value={profile.email} />
            <InfoItem icon={<Calendar />} label="Date of Birth" value={profile.dob} />
          </div>

          <h3 className="text-lg font-semibold text-slate-800 border-b border-slate-100 pb-2 mt-8">Contact Information</h3>
          <div className="grid grid-cols-1 gap-6">
            <div className="flex items-start">
              <div className="text-slate-400 mt-1 mr-3"><Phone className="w-5 h-5" /></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-slate-500 mb-1">Phone Number</p>
                {isEditing ? (
                  <div className="flex items-center gap-2 max-w-sm">
                    <input 
                      type="text" 
                      className="input-field"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                    />
                    <button onClick={handleSavePhone} className="p-2 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors">
                      <Check className="w-5 h-5" />
                    </button>
                    <button onClick={() => { setIsEditing(false); setPhoneInput(profile.phone); }} className="p-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <p className="text-slate-800 font-medium">{profile.phone}</p>
                    <button onClick={() => setIsEditing(true)} className="p-1 text-slate-400 hover:text-primary transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start">
    <div className="text-slate-400 mt-1 mr-3">{icon}</div>
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="text-slate-800 font-medium">{value}</p>
    </div>
  </div>
);
