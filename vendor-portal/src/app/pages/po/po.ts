import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { POService, POItem } from '../../services/po.service';

@Component({
  selector: 'app-po',
  imports: [CommonModule],
  templateUrl: './po.html',
  styleUrl: './po.scss'
})
export class PO implements OnInit {
  poData: POItem[] = [];
  loading: boolean = false;
  error: string = '';

  constructor(private poService: POService) {}

  ngOnInit(): void {
    this.loadPOData();
  }

  loadPOData(): void {
    this.loading = true;
    this.error = '';
    
    // Using hardcoded username for now - you can get this from auth service or user session
    const username = '0000100000';
    
    this.poService.getPOData(username).subscribe({
      next: (data) => {
        this.poData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading PO data:', error);
        this.error = 'Failed to load PO data. Please try again.';
        this.loading = false;
        
        // Fallback to mock data if API fails
        this.poData = [
          {
            id: 'PO-2024-101',
            description: 'Steel Components',
            orderDate: new Date('2024-01-10'),
            deliveryDate: new Date('2024-02-10'),
            amount: 45000,
            status: 'Processing',
            supplier: 'Steel Corp Ltd',
            vendorId: '0000100000',
            vendorName: 'Vendor for Kaar',
            materialCode: '000000000000000013',
            currency: 'INR',
            netPrice: 45000
          }
        ];
      }
    });
  }

  viewPO(id: string): void {
    console.log('Viewing PO:', id);
    // Add navigation logic here
  }

  editPO(id: string): void {
    console.log('Editing PO:', id);
    // Add edit logic here
  }

  refreshData(): void {
    this.loadPOData();
  }
}
