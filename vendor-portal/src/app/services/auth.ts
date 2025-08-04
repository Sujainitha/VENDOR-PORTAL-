import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

export interface LoginResponse {
  Envelope: {
    Header: {
      __prefix: string;
    };
    Body: {
      ZFM_VENDOR_LOGIN_VALIDATIONResponse: {
        MESSAGE: string;
        _xmlns: string;
        __prefix: string;
      };
      __prefix: string;
    };
    _xmlns: string;
    __prefix: string;
  };
}

export interface VendorProfileResponse {
  Envelope: {
    Header: {
      __prefix: string;
    };
    Body: {
      ZFM_VENDOR_PORTAL_PROFILEResponse: {
        MESSAGE: string;
        PROFILE_DATA: {
          VENDOR_ID: string;
          VENDOR_NAME: string;
          CITY: string;
          POSTAL_CODE: string;
          REGION: string;
          STREET: string;
          COUNTRY_KEY: string;
          ACCOUNT_GROUP: string;
        };
        _xmlns: string;
        __prefix: string;
      };
      __prefix: string;
    };
    _xmlns: string;
    __prefix: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isLoggedInSubject = new BehaviorSubject<boolean>(false);
  public isLoggedIn$ = this.isLoggedInSubject.asObservable();
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {
    // Check if user is already logged in
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    this.isLoggedInSubject.next(isLoggedIn);
  }

  login(username: string, password: string): Observable<{ success: boolean; message: string }> {
    const loginData = {
      username: username,
      password: password
    };

    return this.http.post<LoginResponse>(`${this.apiUrl}/vendorlogin`, loginData).pipe(
      map((response: LoginResponse) => {
        // Check if login was successful based on the response message
        const message = response.Envelope.Body.ZFM_VENDOR_LOGIN_VALIDATIONResponse.MESSAGE;
        
        if (message === 'Login successful.') {
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('username', username);
          localStorage.setItem('lastLoginTime', new Date().toISOString());
          this.isLoggedInSubject.next(true);
          return { success: true, message: message };
        } else {
          return { success: false, message: message };
        }
      }),
      catchError((error) => {
        console.error('Login error:', error);
        let errorMessage = 'Login failed. Please try again.';
        
        if (error.status === 0) {
          errorMessage = 'Unable to connect to server. Please check if the backend is running.';
        } else if (error.status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (error.error && error.error.message) {
          errorMessage = error.error.message;
        }
        
        return of({ success: false, message: errorMessage });
      })
    );
  }

  logout(): void {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    this.isLoggedInSubject.next(false);
  }

  isAuthenticated(): boolean {
    return this.isLoggedInSubject.value;
  }

  getUsername(): string {
    return localStorage.getItem('username') || '';
  }

  getVendorProfile(username: string): Observable<VendorProfileResponse> {
    const profileData = {
      username: username
    };

    return this.http.post<VendorProfileResponse>(`${this.apiUrl}/vendorprofile`, profileData).pipe(
      catchError((error) => {
        console.error('Vendor profile error:', error);
        throw error;
      })
    );
  }

  getLastLoginTime(): string {
    return localStorage.getItem('lastLoginTime') || '';
  }
}
