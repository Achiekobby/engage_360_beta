import { Outlet } from 'react-router-dom';
import ProfileSideNav from '../components/profile/ProfileSideNav';

export default function ProfileLayout() {
  return (
    <main className="mx-auto w-full max-w-8xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[13.5rem_minmax(0,1fr)] lg:gap-8">
        <ProfileSideNav />
        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
