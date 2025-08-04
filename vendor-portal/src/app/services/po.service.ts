import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface POItem {
  id: string;
  description: string;
  orderDate: Date;
  deliveryDate: Date;
  amount: number;
  status: string;
  supplier: string;
  vendorId: string;
  vendorName: string;
  materialCode: string;
  currency: string;
  netPrice: number;
}

export interface POApiResponse {
  Envelope: {
    Body: {
      ZFM_VENDOR_DASH_PURCHASE_ORDERResponse: {
        MESSAGE: string;
        PURCHASE_ORDER_DATA: {
          item: Array<{
            VENDOR_ID: string;
            VENDOR_NAME: string;
            PURCHASE_ORDER_NO: string;
            MATERIAL_CODE: string;
            DELIVERY_DATE: string;
            NET_PRICE: string;
            CURRENCY: string;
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
export class POService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getPOData(username: string): Observable<POItem[]> {
    const requestBody = { username };
    
    return this.http.post<POApiResponse>(`${this.apiUrl}/vendorpo`, requestBody)
      .pipe(
        map(response => {
          const poDataArray = response.Envelope.Body.ZFM_VENDOR_DASH_PURCHASE_ORDERResponse.PURCHASE_ORDER_DATA.item;
          
          // Transform the API response to match our POItem interface
          return poDataArray.map(poData => {
            const transformedData: POItem = {
              id: poData.PURCHASE_ORDER_NO,
              description: `Material Code: ${poData.MATERIAL_CODE}`,
              orderDate: new Date(), // Default to current date since not provided
              deliveryDate: poData.DELIVERY_DATE === '0000-00-00' ? 
                new Date() : new Date(poData.DELIVERY_DATE),
              amount: parseFloat(poData.NET_PRICE),
              status: this.mapStatus(poData.STATUS),
              supplier: poData.VENDOR_NAME,
              vendorId: poData.VENDOR_ID,
              vendorName: poData.VENDOR_NAME,
              materialCode: poData.MATERIAL_CODE,
              currency: poData.CURRENCY,
              netPrice: parseFloat(poData.NET_PRICE)
            };
            
            return transformedData;
          });
        })
      );
  }

  private mapStatus(status: string): string {
    switch (status) {
      case 'F':
        return 'Finalized';
      case 'A':
        return 'Active';
      case 'P':
        return 'Pending';
      case 'C':
        return 'Cancelled';
      default:
        return 'Unknown';
    }
  }
}
