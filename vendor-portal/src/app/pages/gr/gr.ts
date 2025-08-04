import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GRService, GRItem } from '../../services/gr.service';

@Component({
  selector: 'app-gr',
  imports: [CommonModule],
  templateUrl: './gr.html',
  styleUrl: './gr.scss'
})
export class GR implements OnInit {
  grData: GRItem[] = [];
  loading: boolean = false;
  error: string = '';

  constructor(private grService: GRService) {}

  ngOnInit(): void {
    this.loadGRData();
  }

  loadGRData(): void {
    this.loading = true;
    this.error = '';
    
    // Using hardcoded username for now - you can get this from auth service or user session
    const username = '0000100000';
    
    this.grService.getGRData(username).subscribe({
      next: (data) => {
        this.grData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading GR data:', error);
        this.error = 'Failed to load GR data. Please try again.';
        this.loading = false;
        
        // Fallback to mock data if API fails
        this.grData = [
          {
            id: 'GR-2024-201',
            description: 'Steel Components Delivery',
            receiptDate: new Date('2024-02-10'),
            deliveryLocation: 'Warehouse A',
            quantity: '500 units',
            status: 'Completed',
            referencePO: 'PO-2024-101',
            vendorId: '0000100000',
            vendorName: 'Vendor for Kaar',
            materialCode: '000000000000000013',
            unit: 'KG',
            plant: '1009',
            postingDate: new Date()
          }
        ];
      }
    });
  }

  viewGR(id: string): void {
    console.log('Viewing GR:', id);
    // Add navigation logic here
  }

  editGR(id: string): void {
    console.log('Editing GR:', id);
    // Add edit logic here
  }

  refreshData(): void {
    this.loadGRData();
  }
}
