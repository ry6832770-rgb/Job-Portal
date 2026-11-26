import { useEffect, useState } from 'react';
import { Camera, FileText, Lock, Save, Upload, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { userService } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import { getAssetUrl } from '../utils/formatters';

export default function ProfilePage() {
  const { user, updateUserLocal } = useAuth();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    location: '',
    headline: '',
    experience: '',
    skills: '',
    bio: '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [profileImageFile, setProfileImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name || '',
        phone: user.phone || '',
        location: user.location || '',
        headline: user.headline || '',
        experience: user.experience || '',
        skills: Array.isArray(user.skills) ? user.skills.join(', ') : '',
        bio: user.bio || '',
      });
      setImagePreview(user.profileImage ? getAssetUrl(user.profileImage) : '');
    }
  }, [user]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      toast.error('Please select a JPG, PNG, or WEBP image.');
      return;
    }
    setProfileImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleResumeChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      toast.error('Only PDF files are allowed for resumes.');
      return;
    }
    setResumeFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => formData.append(key, val));

    if (profileImageFile) {
      formData.append('profileImage', profileImageFile);
    }
    if (resumeFile) {
      formData.append('resume', resumeFile);
    }
    if (passwords.newPassword) {
      formData.append('currentPassword', passwords.currentPassword);
      formData.append('newPassword', passwords.newPassword);
    }

    setSaving(true);
    try {
      const res = await userService.updateProfile(formData);
      updateUserLocal(res.user);
      setPasswords({ currentPassword: '', newPassword: '' });
      setProfileImageFile(null);
      setResumeFile(null);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
        <p className="text-sm text-slate-500">Manage your personal details, avatar, and PDF resume.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Avatar & Basic Info */}
        <div className="card p-6">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <div className="relative">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt={user?.name}
                  className="h-20 w-20 rounded-full border-2 border-blue-100 object-cover"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                  <User className="h-9 w-9" />
                </div>
              )}
              <label
                title="Upload profile photo"
                className="absolute -bottom-1 -right-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-blue-600 text-white shadow hover:bg-blue-700"
              >
                <Camera className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              <span className="mt-1.5 inline-block rounded-full bg-blue-50 px-3 py-0.5 text-xs font-semibold capitalize text-blue-700">
                {user?.role}
              </span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Phone Number</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Location</label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="City, State or Remote"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Professional Headline</label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm((p) => ({ ...p, headline: e.target.value }))}
                placeholder="e.g. Full Stack MERN Developer"
                className="input-field"
              />
            </div>

            {user?.role === 'jobseeker' && (
              <>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">Experience</label>
                  <input
                    type="text"
                    value={form.experience}
                    onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                    placeholder="e.g. 3-5 Years"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-slate-700">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={form.skills}
                    onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))}
                    placeholder="React, Node.js, MongoDB, Tailwind CSS"
                    className="input-field"
                  />
                </div>
              </>
            )}
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-sm font-medium text-slate-700">Bio / Summary</label>
            <textarea
              rows={4}
              value={form.bio}
              onChange={(e) => setForm((p) => ({ ...p, bio: e.target.value }))}
              placeholder="Tell employers or candidates a bit about yourself..."
              className="input-field"
            />
          </div>
        </div>

        {/* Resume Upload for Job Seekers */}
        {user?.role === 'jobseeker' && (
          <div className="card p-6">
            <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <FileText className="h-5 w-5 text-blue-600" />
              Resume (PDF)
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Your default resume makes applying to jobs effortless.
            </p>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <label className="btn-secondary cursor-pointer">
                <Upload className="h-4 w-4" />
                {resumeFile ? resumeFile.name : 'Choose PDF Resume'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleResumeChange}
                  className="hidden"
                />
              </label>

              {user?.resume && (
                <a
                  href={getAssetUrl(user.resume)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  View Current Resume PDF &rarr;
                </a>
              )}
            </div>
          </div>
        )}

        {/* Password Update */}
        <div className="card p-6">
          <h3 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Lock className="h-5 w-5 text-blue-600" />
            Change Password (Optional)
          </h3>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Current Password</label>
              <input
                type="password"
                value={passwords.currentPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, currentPassword: e.target.value }))}
                placeholder="Enter current password"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">New Password</label>
              <input
                type="password"
                value={passwords.newPassword}
                onChange={(e) => setPasswords((p) => ({ ...p, newPassword: e.target.value }))}
                placeholder="Min 6 characters"
                className="input-field"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="btn-primary px-6">
            <Save className="h-4 w-4" />
            {saving ? 'Saving Changes...' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}
