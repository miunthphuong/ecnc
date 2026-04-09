import {
  Briefcase,
  Building2,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Mail,
  Phone,
  Settings,
  Shield,
  SquareStack,
  Tags,
  Users,
  Wrench,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { adminNavigation } from '../utils/adminSchemas';

const navigationIcons = {
  pages: FileText,
  services: Wrench,
  categories: Tags,
  'blog-posts': SquareStack,
  'portfolio-items': Briefcase,
  clients: Building2,
  customers: Users,
  'contact-types': FolderKanban,
  qa: FileText,
  'contact-submissions': Mail,
  contacts: Phone,
  'system-settings': Settings,
  users: Shield,
};

function SidebarNavItem({ item, to }) {
  const Icon = navigationIcons[item.key] || FileText;

  return (
    <NavLink
      to={to}
      className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-white text-ink' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}
    >
      <Icon size={18} />
      <span>{item.label}</span>
    </NavLink>
  );
}

export default function AdminSidebar() {
  const navigate = useNavigate();
  const { logout, username, role } = useAuth();
  const mainNavigation = adminNavigation.filter((item) => !item.adminOnly);
  const restrictedNavigation = adminNavigation.filter((item) => item.adminOnly);
  const isAdmin = role === 'ADMIN';

  return (
    <aside className="flex h-full flex-col justify-between rounded-[2rem] bg-ink p-6 text-white">
      <div>
        <p className="font-display text-xl tracking-[0.18em] text-sand">E-CNC</p>
        <div className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          <p className="font-semibold text-white">{username}</p>
          <p className="mt-1 uppercase tracking-[0.12em] text-sand">{role}</p>
        </div>
        <nav className="mt-8 space-y-2">
          <NavLink to="/admin" end className={({ isActive }) => `flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold ${isActive ? 'bg-white text-ink' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          {mainNavigation.map((item) => (
            <SidebarNavItem key={item.key} item={item} to={`/admin/${item.key}`} />
          ))}

          {isAdmin && restrictedNavigation.length > 0 && (
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="px-4 text-[10px] font-bold uppercase tracking-[0.22em] text-slate-400">
                Admin Only
              </p>
              <div className="mt-2 space-y-2">
                {restrictedNavigation.map((item) => (
                  <SidebarNavItem key={item.key} item={item} to={`/admin/${item.key}`} />
                ))}
              </div>
            </div>
          )}
        </nav>
      </div>
      <button
        onClick={() => {
          logout();
          navigate('/admin/login');
        }}
        className="flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 text-sm font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
      >
        <LogOut size={18} /> Sign Out
      </button>
    </aside>
  );
}
