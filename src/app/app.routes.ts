import { Routes } from '@angular/router';
import { PERMISSIONS } from './core/constants/permission.constant';
import { authGuard } from './core/guards/auth-guard';
import { guestGuard } from './core/guards/guest-guard';
import { permissionGuard } from './core/guards/permission-guard';
import { MainLayout } from './shared/layout/main-layout/main-layout';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Sign In | NexusOS',
    loadComponent: () => import('./features/auth/auth').then((m) => m.Auth),
    canActivate: [guestGuard],
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full',
      },
      {
        path: 'dashboard',
        title: 'Dashboard | NexusOS',
        loadComponent: () => import('./features/dashboard/ui/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'country',
        title: 'Countries | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.country.view },
        loadComponent: () =>
          import('./features/categories/country/ui/country').then((m) => m.Country),
      },
      {
        path: 'province',
        title: 'Provinces & Cities | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.province.view },
        loadComponent: () =>
          import('./features/categories/province/ui/province').then((m) => m.Province),
      },
      {
        path: 'ward',
        title: 'Wards & Communes | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.ward.view },
        loadComponent: () => import('./features/categories/ward/ui/ward').then((m) => m.Ward),
      },
      {
        path: 'department',
        title: 'Departments | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.department.view },
        loadComponent: () =>
          import('./features/categories/department/ui/department').then((m) => m.Department),
      },
      {
        path: 'job-title',
        title: 'Job Titles | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.jobTitle.view },
        loadComponent: () =>
          import('./features/categories/job-title/ui/job-title').then((m) => m.JobTitle),
      },
      {
        path: 'leave-type',
        title: 'Leave Types | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.leaveType.view },
        loadComponent: () =>
          import('./features/categories/leave-type/ui/leave-type').then((m) => m.LeaveType),
      },
      {
        path: 'contract-type',
        title: 'Contract Types | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.contractType.view },
        loadComponent: () =>
          import('./features/categories/contract-type/ui/contract-type').then(
            (m) => m.ContractType,
          ),
      },
      {
        path: 'employee',
        title: 'Employees | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.employee.view },
        loadComponent: () => import('./features/employee/ui/employee').then((m) => m.Employee),
      },
      {
        path: 'candidate',
        title: 'Recruitment | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.candidate.view },
        loadComponent: () => import('./features/candidate/ui/candidate').then((m) => m.Candidate),
      },
      {
        path: 'contract',
        title: 'Contracts | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.contract.view },
        loadComponent: () => import('./features/contract/ui/contract').then((m) => m.Contract),
      },
      {
        path: 'leave-request',
        title: 'Leave Requests | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.leaveRequest.view },
        loadComponent: () =>
          import('./features/leave-request/ui/leave-request').then((m) => m.LeaveRequest),
      },
      {
        path: 'role',
        title: 'Roles & Permissions | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.role.view },
        loadComponent: () => import('./features/system/roles/ui/role').then((m) => m.Role),
      },
      {
        path: 'user',
        title: 'Users | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.user.view },
        loadComponent: () => import('./features/system/users/ui/user').then((m) => m.User),
      },
      {
        path: 'settings',
        title: 'Settings | NexusOS',
        canActivate: [permissionGuard],
        data: { permission: PERMISSIONS.systemSetting.view },
        loadComponent: () =>
          import('./features/system/settings/ui/settings').then((m) => m.Settings),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
