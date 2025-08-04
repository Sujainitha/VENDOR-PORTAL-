import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MemoService, MemoItem } from '../../services/memo.service';

@Component({
  selector: 'app-memo',
  imports: [CommonModule],
  templateUrl: './memo.html',
  styleUrl: './memo.scss'
})
export class Memo implements OnInit {
  memoData: MemoItem[] = [];
  loading: boolean = false;
  error: string = '';

  constructor(private memoService: MemoService) {}

  ngOnInit(): void {
    this.loadMemoData();
  }

  loadMemoData(): void {
    this.loading = true;
    this.error = '';
    
    // Using hardcoded username for now - you can get this from auth service or user session
    const username = '0000100000';
    
    this.memoService.getMemoData(username).subscribe({
      next: (data) => {
        this.memoData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading Memo data:', error);
        this.error = 'Failed to load Credit/Debit Memo data. Please try again.';
        this.loading = false;
        
        // Fallback to mock data if API fails
        this.memoData = [
          {
            id: 'CM-2024-001',
            memoNumber: 'CM-2024-001',
            vendorId: '0000100000',
            vendorName: 'Vendor for Kaar',
            documentNumber: '510-00000',
            documentDate: new Date('2024-02-10'),
            amount: 2500,
            currency: 'INR',
            companyCode: '0001',
            memoLine: 'Credit adjustment',
            type: 'Credit',
            status: 'Approved',
            reason: 'Product Return',
            description: 'Credit memo for INR 2500.00 - Credit adjustment',
            zeile: '510',
            ebelp: '00000'
          }
        ];
      }
    });
  }

  viewMemo(id: string): void {
    console.log('Viewing Memo:', id);
    // Add navigation logic here
  }

  editMemo(id: string): void {
    console.log('Editing Memo:', id);
    // Add edit logic here
  }

  refreshData(): void {
    this.loadMemoData();
  }
}
