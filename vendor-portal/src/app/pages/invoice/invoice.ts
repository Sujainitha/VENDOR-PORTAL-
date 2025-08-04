import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InvoiceService, InvoiceItem } from '../../services/invoice.service';

@Component({
  selector: 'app-invoice',
  imports: [CommonModule],
  templateUrl: './invoice.html',
  styleUrl: './invoice.scss'
})
export class Invoice implements OnInit {
  invoiceData: InvoiceItem[] = [];
  loading: boolean = false;
  error: string = '';
  loadingPDF: { [key: string]: boolean } = {};

  constructor(private invoiceService: InvoiceService) {}

  ngOnInit(): void {
    this.loadInvoiceData();
  }

  loadInvoiceData(): void {
    this.loading = true;
    this.error = '';
    
    // Using hardcoded username for now - you can get this from auth service or user session
    const username = '0000100000';
    
    this.invoiceService.getInvoiceData(username).subscribe({
      next: (data) => {
        this.invoiceData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading Invoice data:', error);
        this.error = 'Failed to load Invoice data. Please try again.';
        this.loading = false;
        
        // Fallback to mock data if API fails
        this.invoiceData = [
          {
            id: 'INV-2024-001',
            invoiceNumber: 'INV-2024-001',
            invoiceDate: new Date('2024-02-01'),
            dueDate: new Date('2024-03-01'),
            amount: 15000,
            currency: 'USD',
            status: 'Pending',
            customerName: 'ABC Corporation',
            description: 'Software Development Services',
            vendorId: '0000100000'
          }
        ];
      }
    });
  }

  viewInvoice(id: string): void {
    console.log('Viewing Invoice:', id);
    // Add navigation logic here
  }

  editInvoice(id: string): void {
    console.log('Editing Invoice:', id);
    // Add edit logic here
  }

  refreshData(): void {
    this.loadInvoiceData();
  }

  previewPDF(invoice: InvoiceItem): void {
    console.log('Previewing PDF for invoice:', invoice.invoiceNumber);
    
    // Set loading state
    this.loadingPDF[invoice.invoiceNumber] = true;
    
    // Get the username from the invoice or use hardcoded value
    const username = invoice.vendorId || '0000100000';
    
    // Use the specific invoice number as per your requirement
    const invoiceNumber = '5105600751';
    
    this.invoiceService.getInvoicePDF(username, invoiceNumber).subscribe({
      next: (base64PDF) => {
        try {
          // Convert base64 to blob
          const binaryString = atob(base64PDF);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: 'application/pdf' });
          
          // Create URL and open in new window for preview
          const pdfUrl = URL.createObjectURL(blob);
          const newWindow = window.open(pdfUrl, '_blank');
          
          if (!newWindow) {
            alert('Please allow popups to preview the PDF');
          }
          
          // Clean up the URL after a delay
          setTimeout(() => {
            URL.revokeObjectURL(pdfUrl);
          }, 10000);
          
        } catch (error) {
          console.error('Error processing PDF data:', error);
          alert('Error processing PDF data. Please try again.');
        } finally {
          this.loadingPDF[invoice.invoiceNumber] = false;
        }
      },
      error: (error) => {
        console.error('Error fetching PDF:', error);
        console.error('Error details:', error.error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        
        let errorMessage = 'Error fetching PDF. Please try again.';
        if (error.status === 0) {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else if (error.status === 404) {
          errorMessage = 'PDF endpoint not found. Please check the backend configuration.';
        } else if (error.error && error.error.message) {
          errorMessage = `Server error: ${error.error.message}`;
        }
        
        alert(errorMessage);
        this.loadingPDF[invoice.invoiceNumber] = false;
      }
    });
  }

  downloadPDF(invoice: InvoiceItem): void {
    console.log('Downloading PDF for invoice:', invoice.invoiceNumber);
    
    // Set loading state
    this.loadingPDF[invoice.invoiceNumber] = true;
    
    // Get the username from the invoice or use hardcoded value
    const username = invoice.vendorId || '0000100000';
    
    // Use the specific invoice number as per your requirement
    const invoiceNumber = '5105600751';
    
    this.invoiceService.getInvoicePDF(username, invoiceNumber).subscribe({
      next: (base64PDF) => {
        try {
          // Convert base64 to blob
          const binaryString = atob(base64PDF);
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          const blob = new Blob([bytes], { type: 'application/pdf' });
          
          // Create download link
          const downloadUrl = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = downloadUrl;
          link.download = `Invoice_${invoice.invoiceNumber}.pdf`;
          
          // Trigger download
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          
          // Clean up the URL
          URL.revokeObjectURL(downloadUrl);
          
        } catch (error) {
          console.error('Error processing PDF data:', error);
          alert('Error processing PDF data. Please try again.');
        } finally {
          this.loadingPDF[invoice.invoiceNumber] = false;
        }
      },
      error: (error) => {
        console.error('Error fetching PDF:', error);
        console.error('Error details:', error.error);
        console.error('Error status:', error.status);
        console.error('Error message:', error.message);
        
        let errorMessage = 'Error fetching PDF. Please try again.';
        if (error.status === 0) {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else if (error.status === 404) {
          errorMessage = 'PDF endpoint not found. Please check the backend configuration.';
        } else if (error.error && error.error.message) {
          errorMessage = `Server error: ${error.error.message}`;
        }
        
        alert(errorMessage);
        this.loadingPDF[invoice.invoiceNumber] = false;
      }
    });
  }
}
