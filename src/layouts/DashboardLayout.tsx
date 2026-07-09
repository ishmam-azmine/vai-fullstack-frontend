import type { ReactNode } from "react";
import { ClipboardList, Image, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";

import { useAuth } from "../contexts/AuthContext";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default function DashboardLayout({
  children,
}: DashboardLayoutProps) {
  const { logout } = useAuth();

  return (
    <div className="flex min-h-screen bg-slate-100">

      {/* Sidebar */}

      <aside className="flex w-64 flex-col border-r border-slate-200 bg-white shadow-lg">

        <div className="border-b border-slate-200 p-8">

          <h1 className="text-3xl font-bold tracking-tight text-blue-600">
            VAI
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Task Manager
          </p>

        </div>

        <nav className="flex-1 space-y-3 p-4">

          <NavLink
            to="/tasks"
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-2xl px-4 py-3 font-medium transition-all duration-200 ease-out active:scale-95 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg ring-2 ring-blue-200"
                  : "text-slate-700 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg"
              }`
            }
          >
            <ClipboardList
              size={20}
              className="transition-transform duration-200 group-hover:scale-110"
            />
            Tasks
          </NavLink>

          <NavLink
            to="/annotate"
            className={({ isActive }) =>
              `group flex items-center gap-3 rounded-2xl px-4 py-3 font-medium transition-all duration-200 ease-out active:scale-95 ${
                isActive
                  ? "bg-blue-600 text-white shadow-lg ring-2 ring-blue-200"
                  : "text-slate-700 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-lg"
              }`
            }
          >
            <Image
              size={20}
              className="transition-transform duration-200 group-hover:scale-110"
            />
            Annotate
          </NavLink>

        </nav>

        <div className="border-t border-slate-200 p-4">

          <button
            onClick={logout}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-500 py-3 font-medium text-white shadow-md transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-red-600 hover:shadow-lg active:scale-95"
          >
            <LogOut
              size={18}
              className="transition-transform duration-200 group-hover:scale-110"
            />
            Logout
          </button>

        </div>

      </aside>

      {/* Main */}

      <main className="flex-1 p-8">
        {children}
      </main>

    </div>
  );
}