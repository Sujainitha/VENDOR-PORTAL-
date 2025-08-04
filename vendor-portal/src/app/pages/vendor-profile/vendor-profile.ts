import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, VendorProfileResponse } from '../../services/auth';

@Component({
  selector: 'app-vendor-profile',
  imports: [CommonModule],
  templateUrl: './vendor-profile.html',
  styleUrl: './vendor-profile.scss'
})
export class VendorProfile implements OnInit {
  vendorId: string = '';
  vendorName: string = '';
  city: string = '';
  postalCode: string = '';
  region: string = '';
  street: string = '';
  countryKey: string = '';
  accountGroup: string = '';
  loading: boolean = true;
  error: string = '';
  registrationDate: string = '';
  lastActivityDate: string = '';

  constructor(private authService: AuthService) {}

  ngOnInit() {
    // Get the logged-in username as vendor ID
    this.vendorId = this.authService.getUsername();
    
    // Set registration date to today's date
    this.registrationDate = this.formatDate(new Date());
    
    // Set last activity date to last login time
    const lastLoginTime = this.authService.getLastLoginTime();
    if (lastLoginTime) {
      this.lastActivityDate = this.formatDate(new Date(lastLoginTime));
    } else {
      this.lastActivityDate = this.formatDate(new Date());
    }
    
    // Fetch vendor profile data from API
    this.loadVendorProfile();
  }

  private loadVendorProfile() {
    if (!this.vendorId) {
      this.error = 'No vendor ID found. Please login again.';
      this.loading = false;
      return;
    }

    this.authService.getVendorProfile(this.vendorId).subscribe({
      next: (response: VendorProfileResponse) => {
        const profileData = response.Envelope.Body.ZFM_VENDOR_PORTAL_PROFILEResponse.PROFILE_DATA;
        
        this.vendorId = profileData.VENDOR_ID;
        this.vendorName = profileData.VENDOR_NAME;
        this.city = profileData.CITY;
        this.postalCode = profileData.POSTAL_CODE;
        this.region = profileData.REGION;
        this.street = profileData.STREET;
        this.countryKey = profileData.COUNTRY_KEY;
        this.accountGroup = profileData.ACCOUNT_GROUP;
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading vendor profile:', error);
        this.error = 'Failed to load vendor profile. Please try again.';
        this.loading = false;
        
        // Fallback to basic info if API fails
        this.vendorName = `${this.vendorId} Company`;
      }
    });
  }

  private formatDate(date: Date): string {
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return date.toLocaleDateString('en-US', options);
  }
}
