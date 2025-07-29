'use client';

import Header from '@/layout/Header';
import Footer from '@/layout/Footer';
import ProfileView from '@/components/profile/ProfileView';

export default function ProfilePage() {
  return (
    <>
      <Header />
      <main className="px-6 py-8">
        <ProfileView />
      </main>
      <Footer />
    </>
  );
}
