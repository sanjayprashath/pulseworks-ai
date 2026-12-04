import { Outlet } from 'react-router-dom';
import TopBanner from '../components/TopBanner';

export default function PublicLayout({ children }) {
  return (
    <div className="public-layout">
      <TopBanner />
      <main className="auth-center">{children || <Outlet />}</main>
    </div>
  );
}
