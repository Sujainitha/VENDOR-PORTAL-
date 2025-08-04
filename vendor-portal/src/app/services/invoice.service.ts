import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  amount: number;
  currency: string;
  status: string;
  customerName: string;
  description: string;
  vendorId: string;
}

export interface InvoiceApiResponse {
  Envelope: {
    Body: {
      ZFM_VENDOR_FINANCE_INVOICEResponse: {
        INVOICE_DATA: {
          item: Array<{
            VENDOR_ID: string;
            INVOICE_NUMBER: string;
            INVOICE_DATE: string;
            INVOICE_AMOUNT: string;
            CURRENCY: string;
          }>;
        };
        MESSAGE: string;
      };
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class InvoiceService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getInvoiceData(username: string): Observable<InvoiceItem[]> {
    const requestBody = { username };
    
    return this.http.post<InvoiceApiResponse>(`${this.apiUrl}/vendorinvoice`, requestBody)
      .pipe(
        map(response => {
          const invoiceDataArray = response.Envelope.Body.ZFM_VENDOR_FINANCE_INVOICEResponse.INVOICE_DATA.item;
          
          // Transform the API response to match our InvoiceItem interface
          return invoiceDataArray.map((invoiceData, index) => {
            const transformedData: InvoiceItem = {
              id: `INV-${invoiceData.VENDOR_ID}-${index + 1}`,
              invoiceNumber: invoiceData.INVOICE_NUMBER || `INV-2024-${String(index + 1).padStart(3, '0')}`,
              invoiceDate: this.parseDate(invoiceData.INVOICE_DATE),
              dueDate: this.calculateDueDate(invoiceData.INVOICE_DATE),
              amount: parseFloat(invoiceData.INVOICE_AMOUNT) || 0,
              currency: invoiceData.CURRENCY,
              status: this.determineStatus(invoiceData.INVOICE_DATE),
              customerName: 'Vendor for Kaar', // Default customer name since not provided in API
              description: `Invoice for services - ${invoiceData.CURRENCY} ${invoiceData.INVOICE_AMOUNT}`,
              vendorId: invoiceData.VENDOR_ID
            };
            
            return transformedData;
          });
        })
      );
  }

  private parseDate(dateString: string): Date {
    if (!dateString || dateString === '0000-00-00') {
      return new Date(); // Return current date for invalid dates
    }
    
    try {
      return new Date(dateString);
    } catch (error) {
      return new Date(); // Fallback to current date
    }
  }

  private calculateDueDate(invoiceDateString: string): Date {
    const invoiceDate = this.parseDate(invoiceDateString);
    const dueDate = new Date(invoiceDate);
    dueDate.setDate(dueDate.getDate() + 30); // Add 30 days for due date
    return dueDate;
  }

  private determineStatus(invoiceDateString: string): string {
    const invoiceDate = this.parseDate(invoiceDateString);
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - invoiceDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) {
      return 'Draft';
    } else if (daysDiff <= 30) {
      return 'Pending';
    } else if (daysDiff <= 60) {
      return 'Overdue';
    } else {
      return 'Paid';
    }
  }

  getInvoicePDF(username: string, invoiceNumber: string): Observable<string> {
    const requestBody = { username, invoice: invoiceNumber };
    
    console.log('PDF Request:', requestBody);
    
    return this.http.post<any>(`${this.apiUrl}/vendorinvoicepdf`, requestBody)
      .pipe(
        map(response => {
          console.log('PDF Response:', response);
          
          // Check for SOAP Fault first
          if (response?.Envelope?.Body?.Fault) {
            const fault = response.Envelope.Body.Fault;
            console.error('SOAP Fault detected:', fault);
            
            let errorMessage = 'SAP Web Service Error';
            if (fault.faultstring && fault.faultstring.__text) {
              errorMessage = fault.faultstring.__text;
            } else if (fault.faultstring) {
              errorMessage = fault.faultstring;
            }
            
            throw new Error(`SAP Error: ${errorMessage}`);
          }
          
          // Extract the base64 PDF data from the SOAP response
          const pdfData = response?.Envelope?.Body?.ZFM_VENDOR_FINANCE_INVOICE_PDFResponse?.P_PDF;
          
          console.log('Extracted PDF Data:', pdfData ? 'Found' : 'Not Found');
          
          if (!pdfData) {
            console.error('Full response structure:', JSON.stringify(response, null, 2));
            throw new Error('PDF data not found in response - the invoice may not exist or you may not have access to it');
          }
          return pdfData;
        })
      );
  }
}
