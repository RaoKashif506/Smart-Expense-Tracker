'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  BarChart2,
  LayoutGrid,
  List,
  LogOut,
  PlusCircle,
  Target,
} from 'lucide-react';

const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutGrid,
  },
  {
    label: 'Add Transaction',
    href: '/transactions/add',
    icon: PlusCircle,
  },
  {
    label: 'Transactions',
    href: '/transactions',
    icon: List,
  },
  {
    label: 'Budgets',
    href: '/budgets',
    icon: Target,
  },
  {
    label: 'Analytics',
    href: '/analytics',
    icon: BarChart2,
  },
];

export function DashboardNav() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="flex w-full flex-col border-b border-slate-200 bg-white md:sticky md:top-0 md:h-screen md:w-[280px] md:border-b-0 md:border-r">
      <div className="px-6 py-8">
        <div className="max-w-[220px]">
          <h1 className="text-2xl font-bold leading-tight tracking-tight text-slate-900">
            Smart Expense Tracker
          </h1>
          <p className="mt-2 text-sm font-medium text-slate-500">
            Manage your finances smartly
          </p>
        </div>
      </div>

      <nav className="flex-1 px-4 py-4">
        <div className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Button
                key={item.label}
                asChild
                variant="ghost"
                className={cn(
                  'h-11 w-full justify-start rounded-xl px-4 text-sm font-semibold transition-all duration-200',
                  isActive
                    ? 'bg-slate-950 text-white hover:bg-slate-900 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
                )}
              >
                <Link href={item.href} className="flex items-center gap-3">
                  <Icon className={cn("h-5 w-5 shrink-0", isActive ? "text-white" : "text-slate-500")} />
                  <span>{item.label}</span>
                </Link>
              </Button>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-slate-100 p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-700 font-bold">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold text-slate-900">{user?.fullName}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="h-10 w-full justify-start rounded-xl px-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 hover:text-red-600"
            onClick={logout}
          >
            <LogOut className="mr-3 h-5 w-5" />
            <span>Logout</span>
          </Button>
        </div>
      </div>
    </aside>
  );
}
