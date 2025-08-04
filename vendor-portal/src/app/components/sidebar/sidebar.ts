import { Component, OnInit } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, VendorProfileResponse } from '../../services/auth';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar implements OnInit {
  username: string = '';
  vendorId: string = '';
  vendorName: string = '';
  loading: boolean = true;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.username = this.authService.getUsername();
    this.vendorId = this.username; // Initially set vendorId to username
    this.loadVendorProfile();
  }

  private loadVendorProfile(): void {
    if (!this.username) {
      this.loading = false;
      return;
    }

    this.authService.getVendorProfile(this.username).subscribe({
      next: (response: VendorProfileResponse) => {
        const profileData = response.Envelope.Body.ZFM_VENDOR_PORTAL_PROFILEResponse.PROFILE_DATA;
        
        this.vendorId = profileData.VENDOR_ID;
        this.vendorName = profileData.VENDOR_NAME;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading vendor profile in sidebar:', error);
        // Fallback to basic info if API fails
        this.vendorName = 'vendor for kaar';
        this.loading = false;
      }
    });
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
