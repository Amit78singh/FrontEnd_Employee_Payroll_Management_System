import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { LeaveService, LeaveRequest, LeaveApplyRequest } from '../../services/leave.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-leave',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule,
    MatDialogModule
  ],
  templateUrl: './leave.component.html',
  styleUrls: ['./leave.component.scss']
})
export class LeaveComponent implements OnInit {
  displayedColumns: string[] = ['fromDate', 'toDate', 'days', 'status', 'actions'];
  displayedColumnsPending: string[] = ['period', 'days', 'status', 'actions'];
  leaveData: LeaveRequest[] = [];
  pendingApprovals: LeaveRequest[] = [];
  loading = false;
  leaveForm: FormGroup;
  currentUser: any;
  
  leaveBalance = {
    sick: 12,
    vacation: 15,
    personal: 5,
    total: 32
  };

  constructor(
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private leaveService: LeaveService,
    private authService: AuthService,
    private dialog: MatDialog
  ) {
    this.leaveForm = this.fb.group({
      fromDate: [null, Validators.required],
      toDate: [null, Validators.required],
      reason: ['', [Validators.required, Validators.minLength(3)]],
      days: [{value: 0, disabled: true}]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadLeaveData();
    this.loadPendingApprovals();
    this.setupFormValidation();
  }

  setupFormValidation(): void {
    // Watch for date changes to calculate days automatically
    this.leaveForm.get('fromDate')?.valueChanges.subscribe(() => {
      this.updateCalculatedDays();
    });
    
    this.leaveForm.get('toDate')?.valueChanges.subscribe(() => {
      this.updateCalculatedDays();
    });
  }

  updateCalculatedDays(): void {
    const days = this.calculateDays();
    this.leaveForm.get('days')?.setValue(days);
  }

  loadLeaveData(): void {
    this.loading = true;
    this.leaveService.getMyLeaveRequests().subscribe({
      next: (data: LeaveRequest[]) => {
        this.leaveData = data;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error loading leave data:', error);
        this.snackBar.open('Error loading leave data', 'Close', { duration: 3000 });
        this.loading = false;
      }
    });
  }

  loadMockData(): void {
    this.leaveData = [
      {
        leaveRequestId: 1,
        employeeId: 1,
        fromDate: new Date('2024-01-15'),
        toDate: new Date('2024-01-17'),
        status: 'Approved',
        employeeName: 'Current User'
      },
      {
        leaveRequestId: 2,
        employeeId: 1,
        fromDate: new Date('2024-02-10'),
        toDate: new Date('2024-02-12'),
        status: 'Pending',
        employeeName: 'Current User'
      },
      {
        leaveRequestId: 3,
        employeeId: 1,
        fromDate: new Date('2024-03-05'),
        toDate: new Date('2024-03-05'),
        status: 'Rejected',
        employeeName: 'Current User'
      }
    ];
  }

  applyLeave(): void {
    if (this.leaveForm.valid && !this.loading) {
      this.loading = true;
      const formValue = this.leaveForm.value;
      
      // Validate dates
      if (formValue.toDate < formValue.fromDate) {
        this.loading = false;
        this.snackBar.open('⚠️ To date must be after from date', 'Close', { duration: 3000 });
        return;
      }
      
      const leaveRequest: LeaveApplyRequest = {
        employeeId: this.currentUser?.employeeId || 1,
        fromDate: formValue.fromDate,
        toDate: formValue.toDate,
        reason: formValue.reason
      };

      this.leaveService.applyLeave(leaveRequest).subscribe({
        next: (response) => {
          this.loading = false;
          this.snackBar.open('✅ Leave request submitted successfully', 'Close', { 
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.leaveForm.reset();
          this.leaveForm.get('days')?.setValue(0);
          this.loadLeaveData();
        },
        error: (error) => {
          this.loading = false;
          const message = error.error?.message || '❌ Unable to submit leave request. Please check your information and try again.';
          this.snackBar.open(message, 'Close', { duration: 5000 });
        }
      });
    } else {
      // Mark all fields as touched to show validation errors
      Object.keys(this.leaveForm.controls).forEach(key => {
        this.leaveForm.get(key)?.markAsTouched();
      });
      this.snackBar.open('⚠️ Please complete all required fields correctly', 'Close', { duration: 3000 });
    }
  }

  viewDetails(leave: LeaveRequest): void {
    const from = leave.fromDate ? new Date(leave.fromDate).toLocaleDateString() : 'N/A';
    const to = leave.toDate ? new Date(leave.toDate).toLocaleDateString() : 'N/A';
    const status = leave.status ?? 'Unknown';
    const approvedBy = leave.approvedBy ? `\nApproved By: ${leave.approvedBy}` : '';

    const message = `Leave Details: From: ${from} To: ${to} Status: ${status}${approvedBy}`;
    this.snackBar.open(message, 'Close', { duration: 5000 });
  }

  calculateDays(): number {
    const fromDate = this.leaveForm.get('fromDate')?.value;
    const toDate = this.leaveForm.get('toDate')?.value;
    
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      const timeDiff = to.getTime() - from.getTime();
      const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      return dayDiff + 1; // Include both start and end dates
    }
    
    return 0;
  }

  calculateLeaveDays(fromDate: Date, toDate: Date): number {
    if (fromDate && toDate) {
      const from = new Date(fromDate);
      const to = new Date(toDate);
      const timeDiff = to.getTime() - from.getTime();
      const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
      return dayDiff + 1; // Include both start and end dates
    }
    
    return 0;
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'primary';
      case 'pending':
        return 'accent';
      case 'rejected':
      case 'cancelled':
        return 'warn';
      default:
        return '';
    }
  }

  approveLeave(request: LeaveRequest): void {
    this.snackBar.open(`Approved leave request`, 'Close', { duration: 3000 });
    request.status = 'Approved';
  }

  rejectLeave(request: LeaveRequest): void {
    this.snackBar.open(`Rejected leave request`, 'Close', { duration: 3000 });
    request.status = 'Rejected';
  }

  cancelLeave(request: LeaveRequest): void {
    // TODO: Implement leave cancellation logic
    if (confirm('Are you sure you want to cancel this leave request?')) {
      this.snackBar.open('Leave request cancelled', 'Close', { duration: 3000 });
      request.status = 'cancelled';
    }
  }

  loadPendingApprovals(): void {
    // Mock data for pending approvals
    this.pendingApprovals = [
      {
        leaveRequestId: 10,
        employeeId: 2,
        fromDate: new Date('2024-02-15'),
        toDate: new Date('2024-02-16'),
        status: 'Pending',
        employeeName: 'Jane Smith'
      },
      {
        leaveRequestId: 11,
        employeeId: 3,
        fromDate: new Date('2024-02-20'),
        toDate: new Date('2024-02-22'),
        status: 'Pending',
        employeeName: 'Mike Johnson'
      }
    ];
  }

  requestLeave(): void {
    // Open leave application form or navigate to form section
    const element = document.querySelector('.form-card');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  }

  formatDateRange(startDate: Date, endDate: Date): string {
    const start = startDate.toLocaleDateString();
    const end = endDate.toLocaleDateString();
    return start === end ? start : `${start} - ${end}`;
  }
}
