import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { InvoiceService } from '../../services/invoice.service';
import { PaymentsService } from '../../services/payments.service';
import { MemoService } from '../../services/memo.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-financials',
  imports: [CommonModule],
  templateUrl: './financials.html',
  styleUrl: './financials.scss'
})
export class Financials implements OnInit {
  showModal: boolean = false;
  selectedTile: string = '';
  
  // Real counts from APIs
  invoiceCount: number = 0;
  paymentsCount: number = 0;
  memoCount: number = 0;
  loading: boolean = false;

  // Real financial data
  totalRevenue: number = 0;
  outstandingReceivables: number = 0;
  overdueAmount: number = 0;
  averagePaymentDays: number = 0;
  recentActivities: any[] = [];

  constructor(
    private router: Router,
    private invoiceService: InvoiceService,
    private paymentsService: PaymentsService,
    private memoService: MemoService
  ) {}

  ngOnInit(): void {
    this.loadCounts();
  }

  loadCounts(): void {
    this.loading = true;
    const username = '0000100000'; // Using hardcoded username for now

    // Fetch all counts simultaneously
    forkJoin({
      invoice: this.invoiceService.getInvoiceData(username),
      payments: this.paymentsService.getPaymentsData(username),
      memo: this.memoService.getMemoData(username)
    }).subscribe({
      next: (results) => {
        this.invoiceCount = results.invoice.length;
        this.paymentsCount = results.payments.length;
        this.memoCount = results.memo.length;
        
        // Calculate real financial overview data
        this.calculateFinancialOverview(results);
        
        // Generate real recent activities
        this.generateRecentActivities(results);
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading financial counts:', error);
        // Set default counts if API fails
        this.invoiceCount = 0;
        this.paymentsCount = 0;
        this.memoCount = 0;
        this.totalRevenue = 0;
        this.outstandingReceivables = 0;
        this.overdueAmount = 0;
        this.averagePaymentDays = 0;
        this.recentActivities = [];
        this.loading = false;
      }
    });
  }

  navigateToPage(pageType: string): void {
    switch (pageType) {
      case 'invoice':
        this.router.navigate(['/main/invoice']);
        break;
      case 'payments':
        this.router.navigate(['/main/payments']);
        break;
      case 'memo':
        this.router.navigate(['/main/memo']);
        break;
    }
  }

  refreshCounts(): void {
    this.loadCounts();
  }

  openModal(tileType: string): void {
    this.selectedTile = tileType;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedTile = '';
  }

  getModalTitle(): string {
    switch (this.selectedTile) {
      case 'invoice':
        return 'Invoice Management';
      case 'payments':
        return 'Payments & Aging';
      case 'memos':
        return 'Credit/Debit Memos';
      default:
        return '';
    }
  }

  private calculateFinancialOverview(results: any): void {
    // Calculate total revenue from invoices
    this.totalRevenue = results.invoice.reduce((total: number, invoice: any) => {
      return total + (invoice.amount || 0);
    }, 0);

    // Calculate outstanding receivables from payments (pending/overdue)
    this.outstandingReceivables = results.payments
      .filter((payment: any) => payment.status === 'Pending' || payment.status === 'Overdue')
      .reduce((total: number, payment: any) => {
        return total + (payment.amount || 0);
      }, 0);

    // Calculate overdue amount from payments
    this.overdueAmount = results.payments
      .filter((payment: any) => payment.status === 'Overdue')
      .reduce((total: number, payment: any) => {
        return total + (payment.amount || 0);
      }, 0);

    // Calculate average payment days from payments
    const completedPayments = results.payments.filter((payment: any) => payment.agingDays > 0);
    if (completedPayments.length > 0) {
      this.averagePaymentDays = Math.round(
        completedPayments.reduce((total: number, payment: any) => {
          return total + payment.agingDays;
        }, 0) / completedPayments.length
      );
    } else {
      this.averagePaymentDays = 0;
    }
  }

  private generateRecentActivities(results: any): void {
    this.recentActivities = [];

    // Add recent invoice activities
    results.invoice.slice(0, 2).forEach((invoice: any) => {
      this.recentActivities.push({
        type: 'invoice',
        icon: 'fas fa-file-invoice',
        title: 'Invoice Generated',
        description: `${invoice.invoiceNumber} - ${invoice.currency} ${invoice.amount.toFixed(2)}`,
        time: this.getRelativeTime(invoice.invoiceDate),
        status: invoice.status
      });
    });

    // Add recent payment activities
    results.payments.slice(0, 2).forEach((payment: any) => {
      const activityType = payment.status === 'Completed' ? 'Payment Received' : 
                          payment.status === 'Overdue' ? 'Payment Overdue' : 'Payment Processing';
      const icon = payment.status === 'Completed' ? 'fas fa-arrow-up' : 
                   payment.status === 'Overdue' ? 'fas fa-exclamation-triangle' : 'fas fa-clock';
      
      this.recentActivities.push({
        type: 'payment',
        icon: icon,
        title: activityType,
        description: `${payment.paymentNumber} - ${payment.currency} ${payment.amount.toFixed(2)}`,
        time: this.getRelativeTime(payment.postingDate),
        status: payment.status
      });
    });

    // Add recent memo activities
    results.memo.slice(0, 1).forEach((memo: any) => {
      this.recentActivities.push({
        type: 'memo',
        icon: 'fas fa-receipt',
        title: `${memo.type} Memo`,
        description: `${memo.memoNumber} - ${memo.currency} ${memo.amount.toFixed(2)}`,
        time: this.getRelativeTime(memo.documentDate),
        status: memo.status
      });
    });

    // Sort by most recent first (assuming newer dates)
    this.recentActivities.sort((a, b) => {
      // Simple sorting by title for now since we don't have exact timestamps
      return b.time.localeCompare(a.time);
    });

    // Keep only the 3 most recent
    this.recentActivities = this.recentActivities.slice(0, 3);
  }

  private getRelativeTime(date: Date): string {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return '1 day ago';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else if (diffDays < 30) {
      const weeks = Math.floor(diffDays / 7);
      return weeks === 1 ? '1 week ago' : `${weeks} weeks ago`;
    } else {
      const months = Math.floor(diffDays / 30);
      return months === 1 ? '1 month ago' : `${months} months ago`;
    }
  }
}
