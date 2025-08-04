import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RFQService, RFQItem } from '../../services/rfq.service';

@Component({
  selector: 'app-rfq',
  imports: [CommonModule],
  templateUrl: './rfq.html',
  styleUrl: './rfq.scss'
})
export class RFQ implements OnInit {
  rfqData: RFQItem[] = [];
  loading: boolean = false;
  error: string = '';

  constructor(private rfqService: RFQService) {}

  ngOnInit(): void {
    this.loadRFQData();
  }

  loadRFQData(): void {
    this.loading = true;
    this.error = '';
    
    // Using hardcoded username for now - you can get this from auth service or user session
    const username = '0000100000';
    
    this.rfqService.getRFQData(username).subscribe({
      next: (data) => {
        this.rfqData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading RFQ data:', error);
        this.error = 'Failed to load RFQ data. Please try again.';
        this.loading = false;
        
        // Fallback to mock data if API fails
        this.rfqData = [
          {
            id: 'RFQ-2024-001',
            description: 'Industrial Equipment Parts',
            requestedDate: new Date('2024-01-15'),
            dueDate: new Date('2024-02-15'),
            status: 'Pending',
            priority: 'High',
            vendorId: '0000100000',
            vendorName: 'Vendor for Kaar',
            materialNo: '000000000000000013',
            purchaseGroup: 'PGN',
            unitOfMeasure: 'KG'
          }
        ];
      }
    });
  }

  viewRFQ(id: string): void {
    console.log('Viewing RFQ:', id);
    // Add navigation logic here
  }

  editRFQ(id: string): void {
    console.log('Editing RFQ:', id);
    // Add edit logic here
  }

  refreshData(): void {
    this.loadRFQData();
  }
}
