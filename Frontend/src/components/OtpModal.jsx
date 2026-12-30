// src/components/OtpModal.jsx
import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import axios from 'axios';
import { API_ROOT } from '../config';

const VerifyOtpModal = ({ email, onSuccess, onClose }) => {
  const [otp, setOtp] = useState('');

  const { mutate, isPending } = useMutation({
    mutationFn: async () => {
      const { data } = await axios.post(`${API_ROOT}/api/auth/verify-otp`, { email, otp });
      return data;
    },
    onSuccess: (data) => {
      if (!data.success) {
        alert(data.message || 'Invalid OTP');
        return;
      }
      onClose();
      onSuccess(data.otpToken);
    },
    onError: (error) => {
      console.error('OTP verification error:', error);
      alert(error.response?.data?.message || 'Server error during OTP verification');
    },
  });

  const handleVerifyOtp = () => {
    if (!otp.trim()) {
      alert('Please enter the OTP');
      return;
    }
    mutate();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-sm bg-white p-8 text-center">
        <p className="eyebrow mb-3 text-neutral-400">Check your email</p>
        <h2 className="font-serif text-3xl font-semibold">Verify OTP</h2>
        {email && <p className="mt-3 text-sm text-neutral-500">Code sent to {email}</p>}
        <input
          type="text"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          placeholder="Enter OTP"
          className="field mt-7 text-center text-lg tracking-[0.4em]"
        />
        <button onClick={handleVerifyOtp} disabled={isPending} className="btn-dark mt-4 w-full">
          {isPending ? 'Verifying...' : 'Verify OTP'}
        </button>
        <button onClick={onClose} className="mt-4 text-xs tracking-[0.15em] text-neutral-500 uppercase hover:text-ink">
          Cancel
        </button>
      </div>
    </div>
  );
};

export default VerifyOtpModal;
