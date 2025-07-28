'use client';

import Header from '@/components/layout/Header';
import InterviewMainContent from '@/components/interview/InterviewMainContent';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function InterviewPage() {
  const navigate = useNavigate();

  useEffect(() => {
    // In a real app, you'd have a more robust auth check.
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    
    if (!isLoggedIn) {
      // For this example, let's assume the user is logged in.
      // If you want to enforce login, uncomment the following line:
      // navigate('/auth/login');
    }
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <InterviewMainContent />
    </div>
  );
}
