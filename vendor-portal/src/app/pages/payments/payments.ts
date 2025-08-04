import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PaymentsService, PaymentItem } from '../../services/payments.service';

@Component({
  selector: 'app-payments',
  imports: [CommonModule],
  templateUrl: './payments.html',
  styleUrl: './payments.scss'
})
export class Payments implements OnInit {
  paymentsData: PaymentItem[] = [];
  loading: boolean = false;
  error: string = '';

  constructor(private paymentsService: PaymentsService) {}

  ngOnInit(): void {
    this.loadPaymentsData();
  }

  loadPaymentsData(): void {
    this.loading = true;
    this.error = '';
    
    // Using hardcoded username for now - you can get this from auth service or user session
    const username = '0000100000';
    
    this.paymentsService.getPaymentsData(username).subscribe({
      next: (data) => {
        this.paymentsData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading Payments data:', error);
        this.error = 'Failed to load Payments data. Please try again.';
        this.loading = false;
        
        // Fallback to mock data if API fails
        this.paymentsData = [
          {
            id: 'PAY-2024-001',
            paymentNumber: 'PAY-2024-001',
            vendorId: '0000100000',
            vendorName: 'Vendor for Kaar',
            documentNumber: '5000000000',
            postingDate: new Date('2024-02-15'),
            dueDate: new Date('2024-03-15'),
            amount: 15000,
            currency: 'INR',
            paymentTerms: 'Standard Terms',
            companyCode: '0001',
            status: 'Pending',
            agingDays: 0,
            paymentMethod: 'Bank Transfer'
          }
        ];
      }
    });
  }

  viewPayment(id: string): void {
    console.log('Viewing Payment:', id);
    // Add navigation logic here
  }

  editPayment(id: string): void {
    console.log('Editing Payment:', id);
    // Add edit logic here
  }

  getAgingClass(agingDays: number): string {
    if (agingDays === 0) return 'aging-current';
    if (agingDays <= 30) return 'aging-30';
    if (agingDays <= 60) return 'aging-60';
    return 'aging-over-60';
  }

  refreshData(): void {
    this.loadPaymentsData();
  }
}
