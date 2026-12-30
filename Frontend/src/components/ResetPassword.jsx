import React, { useState } from 'react';
import { API_ROOT } from '../config';

const ResetPasswordModal = ({ email, otpToken, onClose }) => {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!newPassword || !confirmPassword) {
      alert('Please fill in both fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API_ROOT}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, newPassword, otpToken }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        alert(data.message || 'Failed to reset password');
        return;
      }

      alert('Password updated successfully!');
      onClose();
    } catch (error) {
      console.error('Reset password error:', error);
      alert('Server error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-white p-8">
        <p className="eyebrow mb-3 text-center text-neutral-400">Almost done</p>
        <h2 className="mb-7 text-center font-serif text-3xl font-semibold">Reset password</h2>

        <label className="field-label">New password</label>
        <input
          type="password"
          placeholder="New password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="field mb-4"
        />
        <label className="field-label">Confirm password</label>
        <input
          type="password"
          placeholder="Confirm password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          className="field"
        />

        <button onClick={handleReset} disabled={loading} className="btn-dark mt-6 w-full">
          {loading ? 'Updating...' : 'Update password'}
        </button>
        <button onClick={onClose} className="mt-4 block w-full text-center text-xs tracking-[0.15em] text-neutral-500 uppercase hover:text-ink">
          Cancel
        </button>
      </div>
    </div>
  );
};

export default ResetPasswordModal;
