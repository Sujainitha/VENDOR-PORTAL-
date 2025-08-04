import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface GRItem {
  id: string;
  description: string;
  receiptDate: Date;
  deliveryLocation: string;
  quantity: string;
  status: string;
  referencePO: string;
  vendorId: string;
  vendorName: string;
  materialCode: string;
  unit: string;
  plant: string;
  postingDate: Date;
}

export interface GRApiResponse {
  Envelope: {
    Body: {
      ZFM_VENDOR_DASH_GOODS_RECEIPTResponse: {
        GOODS_RECEIPT_DATA: {
          item: Array<{
            VENDOR_ID: string;
            VENDOR_NAME: string;
            MATERIAL_DOC_NO: string;
            POSTING_DATE: string;
            MATERIAL_CODE: string;
            UNIT: string;
            PLANT: string;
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
export class GRService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getGRData(username: string): Observable<GRItem[]> {
    const requestBody = { username };
    
    return this.http.post<GRApiResponse>(`${this.apiUrl}/vendorgp`, requestBody)
      .pipe(
        map(response => {
          const grDataArray = response.Envelope.Body.ZFM_VENDOR_DASH_GOODS_RECEIPTResponse.GOODS_RECEIPT_DATA.item;
          
          // Transform the API response to match our GRItem interface
          return grDataArray.map(grData => {
            const transformedData: GRItem = {
              id: grData.MATERIAL_DOC_NO,
              description: `Material Code: ${grData.MATERIAL_CODE}`,
              receiptDate: this.parseDate(grData.POSTING_DATE),
              deliveryLocation: `Plant ${grData.PLANT}`,
              quantity: `${grData.UNIT}`, // Using unit as quantity since quantity is not provided
              status: 'Completed', // Default status since not provided in API
              referencePO: grData.MATERIAL_DOC_NO, // Using material doc as reference
              vendorId: grData.VENDOR_ID,
              vendorName: grData.VENDOR_NAME,
              materialCode: grData.MATERIAL_CODE,
              unit: grData.UNIT,
              plant: grData.PLANT,
              postingDate: this.parseDate(grData.POSTING_DATE)
            };
            
            return transformedData;
          });
        })
      );
  }

  private parseDate(dateString: string): Date {
    // Handle the date format from API (e.g., "0001-01-12")
    if (dateString === '0001-01-12' || !dateString || dateString === '0000-00-00') {
      return new Date(); // Return current date for invalid dates
    }
    
    try {
      return new Date(dateString);
    } catch (error) {
      return new Date(); // Fallback to current date
    }
  }
}
