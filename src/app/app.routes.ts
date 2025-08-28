import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () => import('./components/auth/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./components/auth/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
      }
    ]
  },
  {
    path: 'employees',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin', 'HR'] },
    children: [
      {
        path: '',
        loadComponent: () => import('./components/employees/employees.component').then(m => m.EmployeesComponent)
      }
    ]
  },
  {
    path: 'attendance',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./components/attendance/attendance.component').then(m => m.AttendanceComponent)
      }
    ]
  },
  {
    path: 'leave',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard],
    children: [
      {
        path: '',
        loadComponent: () => import('./components/leave/leave.component').then(m => m.LeaveComponent)
      }
    ]
  },
  {
    path: 'payroll',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin', 'HR'] },
    children: [
      {
        path: '',
        loadComponent: () => import('./components/payroll/payroll.component').then(m => m.PayrollComponent)
      }
    ]
  },
  {
    path: 'audit',
    loadComponent: () => import('./components/layout/layout.component').then(m => m.LayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin', 'HR'] },
    children: [
      {
        path: '',
        loadComponent: () => import('./components/audit/audit.component').then(m => m.AuditComponent)
      }
    ]
  },
  {
    path: '**',
    redirectTo: '/login'
  }
];
