import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { MainDashboard } from './components/main-dashboard/main-dashboard';
import { VendorProfile } from './pages/vendor-profile/vendor-profile';
import { Dashboard } from './pages/dashboard/dashboard';
import { Financials } from './pages/financials/financials';
import { RFQ } from './pages/rfq/rfq';
import { PO } from './pages/po/po';
import { GR } from './pages/gr/gr';

export const routes: Routes = [
  { path: '', redirectTo: '/login', pathMatch: 'full' },
  { path: 'login', component: Login },
  { 
    path: 'main', 
    component: MainDashboard,
    children: [
      { path: '', redirectTo: 'vendor-profile', pathMatch: 'full' },
      { path: 'vendor-profile', component: VendorProfile },
      { path: 'dashboard', component: Dashboard },
      { path: 'financials', component: Financials },
      { path: 'rfq', component: RFQ },
      { path: 'po', component: PO },
      { path: 'gr', component: GR },
      { path: 'invoice', loadComponent: () => import('./pages/invoice/invoice').then(m => m.Invoice) },
      { path: 'payments', loadComponent: () => import('./pages/payments/payments').then(m => m.Payments) },
      { path: 'memo', loadComponent: () => import('./pages/memo/memo').then(m => m.Memo) }
    ]
  },
  { path: '**', redirectTo: '/login' }
];
