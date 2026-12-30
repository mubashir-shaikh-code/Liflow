import React, { useState } from 'react';
import { FiCamera } from 'react-icons/fi';
import axios from 'axios';
import { useSelector, useDispatch } from 'react-redux';
import { useQuery, useMutation } from '@tanstack/react-query';
import { loginSuccess } from '../Redux/Slices/AuthSlice';
import { API_ROOT } from '../config';

const API_BASE = `${API_ROOT}`;

const Profile = () => {
  const { token, user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    profilePic: '',
  });
  const [previewPic, setPreviewPic] = useState('');

  // Fetch profile data
  const { isLoading } = useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await axios.get(`${API_BASE}/api/auth/profile`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setFormData({
        username: data.username,
        email: data.email,
        password: '',
        profilePic: data.profilePic,
      });
      setPreviewPic(data.profilePic);
      return data;
    },
    enabled: !!token,
  });

  // Update profile
  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const { data } = await axios.put(`${API_BASE}/api/auth/profile/update`, formData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return data;
    },
    onSuccess: () => {
      // Keep the navbar name/picture in sync with the saved profile
      dispatch(
        loginSuccess({
          user: { ...user, username: formData.username, email: formData.email, profilePic: formData.profilePic || null },
          token,
        })
      );
      alert('Profile updated successfully!');
    },
    onError: (err) => {
      console.error('Update failed:', err);
      alert('Failed to update profile');
    },
  });

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePicUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewPic(reader.result);
        setFormData((prev) => ({ ...prev, profilePic: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const initials = formData.username ? formData.username.charAt(0).toUpperCase() : '';

  return (
    <div className="min-h-[70vh] px-5 pt-16 md:px-14">
      <div className="mx-auto max-w-lg">
        <p className="eyebrow mb-3 text-center text-neutral-400">Your account</p>
        <h1 className="mb-12 text-center font-serif text-4xl font-semibold md:text-5xl">Profile</h1>

        {isLoading ? (
          <p className="text-center text-neutral-500">Loading...</p>
        ) : (
          <div className="space-y-6">
            <div className="flex justify-center">
              <label className="group relative cursor-pointer">
                {previewPic ? (
                  <img src={previewPic} alt="Profile" className="h-28 w-28 rounded-full object-cover" />
                ) : (
                  <span className="grid h-28 w-28 place-items-center rounded-full bg-cream font-serif text-4xl">
                    {initials}
                  </span>
                )}
                <span className="absolute right-0 bottom-0 grid h-9 w-9 place-items-center rounded-full bg-ink text-white transition group-hover:scale-110">
                  <FiCamera />
                </span>
                <input type="file" hidden accept="image/*" onChange={handlePicUpload} />
              </label>
            </div>

            <div>
              <label className="field-label">Username</label>
              <input name="username" value={formData.username} onChange={handleChange} className="field" />
            </div>
            <div>
              <label className="field-label">Email</label>
              <input name="email" value={formData.email} onChange={handleChange} className="field" />
            </div>

            <button onClick={() => mutate()} disabled={isPending} className="btn-dark w-full">
              {isPending ? 'Updating...' : 'Update profile'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
