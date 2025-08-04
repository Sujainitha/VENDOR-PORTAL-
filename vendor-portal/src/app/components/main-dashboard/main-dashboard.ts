import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Sidebar } from '../sidebar/sidebar';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-main-dashboard',
  imports: [CommonModule, Sidebar, RouterOutlet],
  templateUrl: './main-dashboard.html',
  styleUrl: './main-dashboard.scss'
})
export class MainDashboard implements OnInit {
  currentRoute: string = '';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentRoute = event.url;
      });
    
    // Set initial route
    this.currentRoute = this.router.url;
  }

  getPageTitle(): string {
    if (this.currentRoute.includes('vendor-profile')) {
      return 'Vendor Profile';
    } else if (this.currentRoute.includes('dashboard')) {
      return 'Dashboard';
    } else if (this.currentRoute.includes('financials')) {
      return 'Financials';
    } else if (this.currentRoute.includes('rfq')) {
      return 'Request for Quotation (RFQ)';
    } else if (this.currentRoute.includes('po')) {
      return 'Purchase Orders (PO)';
    } else if (this.currentRoute.includes('gr')) {
      return 'Goods Receipt (GR)';
    } else if (this.currentRoute.includes('invoice')) {
      return 'Invoice Management';
    } else if (this.currentRoute.includes('payments')) {
      return 'Payments & Aging';
    } else if (this.currentRoute.includes('memo')) {
      return 'Credit/Debit Memo';
    }
    return 'Vendor Profile';
  }

  getBreadcrumb(): string {
    if (this.currentRoute.includes('vendor-profile')) {
      return 'Home / Vendor Profile';
    } else if (this.currentRoute.includes('dashboard')) {
      return 'Home / Dashboard';
    } else if (this.currentRoute.includes('financials')) {
      return 'Home / Financials';
    } else if (this.currentRoute.includes('rfq')) {
      return 'Home / Dashboard / RFQ';
    } else if (this.currentRoute.includes('po')) {
      return 'Home / Dashboard / Purchase Orders';
    } else if (this.currentRoute.includes('gr')) {
      return 'Home / Dashboard / Goods Receipt';
    } else if (this.currentRoute.includes('invoice')) {
      return 'Home / Financials / Invoice';
    } else if (this.currentRoute.includes('payments')) {
      return 'Home / Financials / Payments';
    } else if (this.currentRoute.includes('memo')) {
      return 'Home / Financials / Credit/Debit Memo';
    }
    return 'Home / Vendor Profile';
  }
}
