import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/AdminSidebar';

export default function AdminLayout() {
  return (
    <div className="min-h-screen bg-slate-100 p-4 lg:p-6">
      <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl gap-6 lg:grid-cols-[280px_1fr]">
        <AdminSidebar />
        <div className="rounded-[2rem] bg-white p-6 shadow-card lg:p-8">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
