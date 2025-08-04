import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface RFQItem {
  id: string;
  description: string;
  requestedDate: Date;
  dueDate: Date;
  status: string;
  priority: string;
  vendorId: string;
  vendorName: string;
  materialNo: string;
  purchaseGroup: string;
  unitOfMeasure: string;
}

export interface RFQApiResponse {
  Envelope: {
    Body: {
      ZFM_VENDOR_DASH_REQ_FOR_QUOTATResponse: {
        MESSAGE: string;
        REQUEST_FOR_QUOTATION: {
          item: {
            VENDOR_ID: string;
            VENDOR_NAME: string;
            REQ_QUOTATION_NUM: string;
            RFQ_CREATION_DATE: string;
            MATERIAL_NO: string;
            MATERIAL_DESCRIPTION: string;
            EXPECTED_DELIVERY_DATE: string;
            PURCHASE_GROUP: string;
            UNIT_OF_MEASURE: string;
          };
        };
      };
    };
  };
}

@Injectable({
  providedIn: 'root'
})
export class RFQService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  getRFQData(username: string): Observable<RFQItem[]> {
    const requestBody = { username };
    
    return this.http.post<RFQApiResponse>(`${this.apiUrl}/vendorrfq`, requestBody)
      .pipe(
        map(response => {
          const rfqData = response.Envelope.Body.ZFM_VENDOR_DASH_REQ_FOR_QUOTATResponse.REQUEST_FOR_QUOTATION.item;
          
          // Transform the API response to match our RFQItem interface
          const transformedData: RFQItem = {
            id: rfqData.REQ_QUOTATION_NUM,
            description: rfqData.MATERIAL_DESCRIPTION,
            requestedDate: new Date(rfqData.RFQ_CREATION_DATE),
            dueDate: rfqData.EXPECTED_DELIVERY_DATE === '00000000' ? 
              new Date() : new Date(rfqData.EXPECTED_DELIVERY_DATE),
            status: 'Active', // Default status since not provided in API
            priority: 'Medium', // Default priority since not provided in API
            vendorId: rfqData.VENDOR_ID,
            vendorName: rfqData.VENDOR_NAME,
            materialNo: rfqData.MATERIAL_NO,
            purchaseGroup: rfqData.PURCHASE_GROUP,
            unitOfMeasure: rfqData.UNIT_OF_MEASURE
          };
          
          // Return as array since the table expects an array
          return [transformedData];
        })
      );
  }
}
