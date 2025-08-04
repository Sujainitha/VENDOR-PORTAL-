import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { RFQService } from '../../services/rfq.service';
import { POService } from '../../services/po.service';
import { GRService } from '../../services/gr.service';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  rfqCount: number = 0;
  poCount: number = 0;
  grCount: number = 0;
  loading: boolean = false;
  
  // Performance metrics
  totalEntries: number = 0;
  completedEntries: number = 0;
  completionRate: string = '0%';
  totalValue: string = '$0';

  constructor(
    private router: Router,
    private rfqService: RFQService,
    private poService: POService,
    private grService: GRService
  ) {}

  ngOnInit(): void {
    this.loadCounts();
  }

  loadCounts(): void {
    this.loading = true;
    const username = '0000100000'; // Using hardcoded username for now

    // Fetch all counts simultaneously
    forkJoin({
      rfq: this.rfqService.getRFQData(username),
      po: this.poService.getPOData(username),
      gr: this.grService.getGRData(username)
    }).subscribe({
      next: (results) => {
        this.rfqCount = results.rfq.length;
        this.poCount = results.po.length;
        this.grCount = results.gr.length;
        
        // Calculate performance metrics from real data
        this.calculatePerformanceMetrics(results);
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading dashboard counts:', error);
        // Set default counts if API fails
        this.rfqCount = 0;
        this.poCount = 0;
        this.grCount = 0;
        this.totalEntries = 0;
        this.completedEntries = 0;
        this.completionRate = '0%';
        this.totalValue = '$0';
        this.loading = false;
      }
    });
  }

  navigateToPage(pageType: string): void {
    switch (pageType) {
      case 'rfq':
        this.router.navigate(['/main/rfq']);
        break;
      case 'po':
        this.router.navigate(['/main/po']);
        break;
      case 'gr':
        this.router.navigate(['/main/gr']);
        break;
    }
  }

  refreshCounts(): void {
    this.loadCounts();
  }

  private calculatePerformanceMetrics(results: any): void {
    // Calculate total entries
    this.totalEntries = this.rfqCount + this.poCount + this.grCount;
    
    // Calculate completed entries (GR entries are considered completed)
    // RFQ completed = those with 'Completed' status
    // PO completed = those with 'Finalized' or 'Delivered' status
    // GR completed = all GR entries (they represent completed deliveries)
    
    const completedRFQs = results.rfq.filter((rfq: any) => 
      rfq.status?.toLowerCase() === 'completed'
    ).length;
    
    const completedPOs = results.po.filter((po: any) => 
      po.status?.toLowerCase() === 'finalized' || 
      po.status?.toLowerCase() === 'delivered'
    ).length;
    
    const completedGRs = results.gr.length; // All GR entries are completed deliveries
    
    this.completedEntries = completedRFQs + completedPOs + completedGRs;
    
    // Calculate completion rate
    if (this.totalEntries > 0) {
      const rate = (this.completedEntries / this.totalEntries) * 100;
      this.completionRate = rate.toFixed(1) + '%';
    } else {
      this.completionRate = '0%';
    }
    
    // Calculate total value from PO entries (they have netPrice)
    let totalValue = 0;
    results.po.forEach((po: any) => {
      if (po.netPrice && !isNaN(po.netPrice)) {
        totalValue += parseFloat(po.netPrice);
      }
    });
    
    // Format total value
    if (totalValue > 1000000) {
      this.totalValue = '$' + (totalValue / 1000000).toFixed(1) + 'M';
    } else if (totalValue > 1000) {
      this.totalValue = '$' + (totalValue / 1000).toFixed(1) + 'K';
    } else {
      this.totalValue = '$' + totalValue.toFixed(0);
    }
  }
}
