import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  LayoutDashboard,
  FilePlus2,
  FileText,
  Package,
  Users,
  Briefcase,
  UserCheck,
  Percent,
  Building2,
  ShieldCheck,
  LogOut,
  Menu,
  X,
  KeyRound,
  Eye,
  EyeOff,
} from 'lucide-react';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'staff'] },
  { to: '/quotations/new', label: 'Create Quotation', icon: FilePlus2, roles: ['admin', 'staff'] },
  { to: '/quotations', label: 'All Quotations', icon: FileText, roles: ['admin', 'staff'] },
  { to: '/products', label: 'Products', icon: Package, roles: ['admin', 'staff'] },
  { to: '/customers', label: 'Customers', icon: Users, roles: ['admin', 'staff'] },
  { to: '/salespersons', label: 'Salespersons', icon: Briefcase, roles: ['admin'] },
  { to: '/prepared-by', label: 'Prepared By', icon: UserCheck, roles: ['admin'] },
  { to: '/tax-settings', label: 'Tax Settings', icon: Percent, roles: ['admin'] },
  { to: '/company-settings', label: 'Company Settings', icon: Building2, roles: ['admin'] },
  { to: '/users', label: 'User Management', icon: ShieldCheck, roles: ['admin'] },
];

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pwdModalOpen, setPwdModalOpen] = useState(false);
  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdErr, setPwdErr] = useState('');

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdErr('');
    try {
      const res = await api.put('/auth/change-password', pwdForm);
      setPwdMsg(res.data.message || 'Password updated successfully');
      setPwdForm({ currentPassword: '', newPassword: '' });
    } catch (err) {
      setPwdErr(err.response?.data?.message || 'Failed to change password');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const visibleNav = navItems.filter((item) => item.roles.includes(user?.role));

  return (
    <div className="min-h-screen flex bg-neutral-100 text-neutral-900">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-30 w-64 bg-neutral-950 text-white flex flex-col transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 flex items-center justify-between px-5 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded bg-yellow-400 text-neutral-950 font-black flex items-center justify-center text-sm">
              SS
            </div>
            <div>
              <div className="font-bold text-sm tracking-wide text-white">SSFTW</div>
              <div className="text-[10px] text-neutral-400 uppercase tracking-wider">
                Quotation System
              </div>
            </div>
          </div>
          <button
            className="lg:hidden text-neutral-400 hover:text-white"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/' || item.to === '/quotations'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-yellow-400 text-neutral-950 font-semibold'
                      : 'text-neutral-300 hover:bg-neutral-900 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-neutral-800">
          <div className="flex items-center justify-between">
            <div className="min-w-0">
              <div className="text-sm font-medium text-white truncate">{user?.name}</div>
              <div className="text-xs text-yellow-400 uppercase font-semibold">{user?.role}</div>
            </div>
            <div className="flex items-center gap-1">
              <button
                onClick={() => {
                  setPwdMsg('');
                  setPwdErr('');
                  setPwdModalOpen(true);
                }}
                title="Change Password"
                className="p-2 text-neutral-400 hover:text-yellow-400 rounded-md hover:bg-neutral-900 transition-colors cursor-pointer"
              >
                <KeyRound className="w-4 h-4" />
              </button>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 text-neutral-400 hover:text-yellow-400 rounded-md hover:bg-neutral-900 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-neutral-200 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10">
          <button
            className="lg:hidden p-2 rounded-md text-neutral-600 hover:bg-neutral-100"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="text-xs font-semibold uppercase tracking-wider text-neutral-500 hidden sm:block">
            SRI SAI FUSION TECHNO WORKS
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs px-2.5 py-1 rounded-full bg-neutral-900 text-yellow-400 font-medium">
              GSTIN: 33AEFFS6544E1Z3
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>

      {pwdModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 bg-neutral-950 text-white flex items-center justify-between">
              <h2 className="font-bold text-sm uppercase tracking-wider">Change Password</h2>
              <button onClick={() => setPwdModalOpen(false)} className="text-neutral-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleChangePassword} className="p-6 space-y-4">
              {pwdErr && (
                <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 text-xs rounded">
                  {pwdErr}
                </div>
              )}
              {pwdMsg && (
                <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded">
                  {pwdMsg}
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                  Current Password *
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPwd ? 'text' : 'password'}
                    required
                    value={pwdForm.currentPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                    className="w-full px-3 pr-10 py-2 border border-neutral-300 rounded text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPwd((p) => !p)}
                    className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  >
                    {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase text-neutral-600 mb-1">
                  New Password (min 6 chars) *
                </label>
                <div className="relative">
                  <input
                    type={showNewPwd ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                    className="w-full px-3 pr-10 py-2 border border-neutral-300 rounded text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPwd((p) => !p)}
                    className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-700 cursor-pointer"
                  >
                    {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPwdModalOpen(false)}
                  className="px-4 py-2 border border-neutral-300 rounded text-sm"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-neutral-950 text-yellow-400 rounded text-sm font-semibold cursor-pointer"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
