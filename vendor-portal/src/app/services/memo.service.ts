import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface MemoItem {
  id: string;
  memoNumber: string;
  vendorId: string;
  vendorName: string;
  documentNumber: string;
  documentDate: Date;
  amount: number;
  currency: string;
  companyCode: string;
  memoLine: string;
  type: string;
  status: string;
  reason: string;
  description: string;
  zeile: string;
  ebelp: string;
}

export interface MemoApiResponse {
  Envelope: {
    Body: {
      ZFM_VENDOR_FINANCE_MEMOSResponse: {
        CREDIT_DEBIT_DATA: {
          item: Array<{
            VENDOR_ID: string;
            VENDOR_NAME: string;
            DOCUMENT_NUMBER: {
              ZEILE: string;
              EBELP: string;
            };
            DOCUMENT_DATE: string;
            AMOUNT: string;
            CURRENCY: string;
            COMPANY_CODE: string;
            MEMO_LINE: string;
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
export class MemoService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getMemoData(username: string): Observable<MemoItem[]> {
    const requestBody = { username };
    
    return this.http.post<MemoApiResponse>(`${this.apiUrl}/vendorcd`, requestBody)
      .pipe(
        map(response => {
          const memoDataArray = response.Envelope.Body.ZFM_VENDOR_FINANCE_MEMOSResponse.CREDIT_DEBIT_DATA.item;
          
          // Transform the API response to match our MemoItem interface
          return memoDataArray.map((memoData, index) => {
            const documentDate = this.parseDate(memoData.DOCUMENT_DATE);
            const amount = parseFloat(memoData.AMOUNT) || 0;
            const documentNumber = this.formatDocumentNumber(memoData.DOCUMENT_NUMBER);
            
            const transformedData: MemoItem = {
              id: `MEMO-${memoData.VENDOR_ID}-${index + 1}`,
              memoNumber: `MEMO-${documentNumber}`,
              vendorId: memoData.VENDOR_ID,
              vendorName: memoData.VENDOR_NAME || 'Unknown Vendor',
              documentNumber: documentNumber,
              documentDate: documentDate,
              amount: amount,
              currency: memoData.CURRENCY,
              companyCode: memoData.COMPANY_CODE,
              memoLine: memoData.MEMO_LINE || 'No memo line provided',
              type: this.determineMemoType(amount),
              status: this.determineStatus(documentDate, amount),
              reason: this.determineReason(amount, memoData.MEMO_LINE),
              description: this.generateDescription(amount, memoData.CURRENCY, memoData.MEMO_LINE),
              zeile: memoData.DOCUMENT_NUMBER.ZEILE,
              ebelp: memoData.DOCUMENT_NUMBER.EBELP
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

  private formatDocumentNumber(docNumber: any): string {
    if (typeof docNumber === 'object' && docNumber.ZEILE && docNumber.EBELP) {
      return `${docNumber.ZEILE}-${docNumber.EBELP}`;
    }
    return docNumber?.toString() || 'Unknown';
  }

  private determineMemoType(amount: number): string {
    // Positive amounts are typically credits, negative are debits
    // Since all amounts in your sample are positive, we'll use a simple logic
    return amount > 0 ? 'Credit' : 'Debit';
  }

  private determineStatus(documentDate: Date, amount: number): string {
    const today = new Date();
    const daysDiff = Math.floor((today.getTime() - documentDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff < 0) {
      return 'Draft';
    } else if (daysDiff <= 7) {
      return 'Pending';
    } else if (daysDiff <= 30) {
      return 'Approved';
    } else {
      return 'Processed';
    }
  }

  private determineReason(amount: number, memoLine: string): string {
    if (memoLine && memoLine.trim() !== '') {
      return memoLine;
    }
    
    // Default reasons based on amount type
    if (amount > 0) {
      return 'Credit Adjustment';
    } else {
      return 'Debit Adjustment';
    }
  }

  private generateDescription(amount: number, currency: string, memoLine: string): string {
    const type = amount > 0 ? 'Credit' : 'Debit';
    const formattedAmount = `${currency} ${Math.abs(amount).toFixed(2)}`;
    
    if (memoLine && memoLine.trim() !== '') {
      return `${type} memo for ${formattedAmount} - ${memoLine}`;
    }
    
    return `${type} memo for ${formattedAmount}`;
  }
}
