import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface PaymentItem {
  id: string;
  paymentNumber: string;
  vendorId: string;
  vendorName: string;
  documentNumber: string;
  postingDate: Date;
  dueDate: Date;
  amount: number;
  currency: string;
  paymentTerms: string;
  companyCode: string;
  status: string;
  agingDays: number;
  paymentMethod: string;
}

export interface PaymentApiResponse {
  Envelope: {
    Body: {
      ZFM_VENDOR_FINANCE_PAYAGEResponse: {
        MESSAGE: string;
        PAYING_AGING_DATA: {
          item: Array<{
            VENDOR_ID: string;
            VENDOR_NAME: string;
            DOCUMENT_NUMBER: string;
            POSTING_DATE: string;
            AMOUNT_DOC_CURRENCY: string;
            DUE_DATE: string;
            PAYMENT_TERMS: string;
            COMPANY_CODE: string;
            STATUS: string;
          }>;
        };
      };
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class PaymentsService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getPaymentsData(username: string): Observable<PaymentItem[]> {
    const requestBody = { username };
    
    return this.http.post<PaymentApiResponse>(`${this.apiUrl}/vendorpayage`, requestBody)
      .pipe(
        map(response => {
          const paymentDataArray = response.Envelope.Body.ZFM_VENDOR_FINANCE_PAYAGEResponse.PAYING_AGING_DATA.item;
          
          // Transform the API response to match our PaymentItem interface
          return paymentDataArray.map((paymentData, index) => {
            const postingDate = this.parseDate(paymentData.POSTING_DATE);
            const dueDate = this.parseDate(paymentData.DUE_DATE);
            const agingDays = this.calculateAgingDays(dueDate);
            
            const transformedData: PaymentItem = {
              id: `PAY-${paymentData.VENDOR_ID}-${index + 1}`,
              paymentNumber: `PAY-${paymentData.DOCUMENT_NUMBER}`,
              vendorId: paymentData.VENDOR_ID,
              vendorName: paymentData.VENDOR_NAME || 'Unknown Vendor',
              documentNumber: paymentData.DOCUMENT_NUMBER,
              postingDate: postingDate,
              dueDate: dueDate,
              amount: parseFloat(paymentData.AMOUNT_DOC_CURRENCY) || 0,
              currency: 'INR', // Default currency since not provided in API
              paymentTerms: paymentData.PAYMENT_TERMS || 'Standard Terms',
              companyCode: paymentData.COMPANY_CODE,
              status: this.normalizeStatus(paymentData.STATUS),
              agingDays: agingDays,
              paymentMethod: this.determinePaymentMethod(paymentData.PAYMENT_TERMS)
            };
            
            return transformedData;
          });
        })
      );
  }

  private parseDate(dateString: string): Date {
    if (!dateString || dateString === '0000-00-00' || dateString === '0002-05-16') {
      return new Date(); // Return current date for invalid dates
    }
    
    try {
      // Handle the specific date format from your API
      if (dateString.includes('-')) {
        const parts = dateString.split('-');
        if (parts.length === 3) {
          const year = parseInt(parts[0]);
          const month = parseInt(parts[1]) - 1; // Month is 0-indexed
          const day = parseInt(parts[2]);
          
          // If year is too small (like 0002), use current year
          const actualYear = year < 1900 ? new Date().getFullYear() : year;
          
          return new Date(actualYear, month, day);
        }
      }
      
      return new Date(dateString);
    } catch (error) {
      return new Date(); // Fallback to current date
    }
  }

  private calculateAgingDays(dueDate: Date): number {
    const today = new Date();
    const timeDiff = today.getTime() - dueDate.getTime();
    const daysDiff = Math.floor(timeDiff / (1000 * 60 * 60 * 24));
    
    return Math.max(0, daysDiff); // Return 0 if negative (future due date)
  }

  private normalizeStatus(status: string): string {
    if (!status) return 'Unknown';
    
    switch (status.toUpperCase()) {
      case 'ACTIVE':
        return 'Pending';
      case 'PAID':
        return 'Completed';
      case 'OVERDUE':
        return 'Overdue';
      case 'CANCELLED':
        return 'Cancelled';
      default:
        return status;
    }
  }

  private determinePaymentMethod(paymentTerms: string): string {
    if (!paymentTerms || paymentTerms.trim() === '') {
      return 'Bank Transfer'; // Default payment method
    }
    
    const terms = paymentTerms.toLowerCase();
    if (terms.includes('cash')) return 'Cash';
    if (terms.includes('check') || terms.includes('cheque')) return 'Check';
    if (terms.includes('card') || terms.includes('credit')) return 'Credit Card';
    if (terms.includes('wire') || terms.includes('transfer')) return 'Wire Transfer';
    
    return 'Bank Transfer'; // Default
  }
}
