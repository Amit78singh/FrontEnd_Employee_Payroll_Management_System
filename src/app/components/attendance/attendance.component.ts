import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AttendanceService } from '../../services/attendance.service';
import { AuthService } from '../../services/auth.service';
import { AttendanceRecord, AttendanceMarkRequest } from '../../models/attendance.model';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatChipsModule,
    MatSnackBarModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.scss']
})
export class AttendanceComponent implements OnInit {
  displayedColumns: string[] = ['date', 'checkIn', 'checkOut', 'hours', 'status'];
  attendanceData: AttendanceRecord[] = [];
  loading = false;
  currentUser: any;
  attendanceForm: FormGroup;
  
  constructor(
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private fb: FormBuilder,
    private attendanceService: AttendanceService,
    private authService: AuthService
  ) {
    this.attendanceForm = this.fb.group({
      attendanceDate: [new Date(), Validators.required],
      inTime: ['09:00', Validators.required],
      outTime: ['17:00'],
      status: ['Present', Validators.required]
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadAttendanceData();
  }

  loadAttendanceData(): void {
    this.loading = true;
    // Get employee ID from current user or use a default for testing
    const employeeId = this.currentUser?.employeeId || 1; // Default to employee 1 for testing
    
    this.attendanceService.getEmployeeAttendance(employeeId).subscribe({
      next: (data) => {
        console.log('Real attendance data loaded:', data);
        this.attendanceData = data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading attendance data:', error);
        this.snackBar.open('Error loading attendance data. Please try again.', 'Close', { duration: 5000 });
        this.loading = false;
        // Show empty state instead of dummy data
        this.attendanceData = [];
      }
    });
  }

  markAttendance(): void {
    if (this.attendanceForm.valid) {
      this.loading = true;
      const formValue = this.attendanceForm.value;
      
      const employeeId = this.currentUser?.employeeId || this.authService.getEmployeeId();
      if (!employeeId) {
        this.snackBar.open('Employee ID not found. Please login again.', 'Close', { duration: 5000 });
        this.loading = false;
        return;
      }
      
      const request: AttendanceMarkRequest = {
        employeeId: employeeId,
        attendanceDate: formValue.attendanceDate,
        inTime: formValue.inTime,
        outTime: formValue.outTime,
        status: formValue.status
      };

      console.log('Marking attendance with request:', request);

      this.attendanceService.markAttendance(request).subscribe({
        next: (response) => {
          console.log('Attendance marked successfully:', response);
          this.snackBar.open('Attendance marked successfully!', 'Close', { duration: 3000 });
          this.loadAttendanceData(); // Reload real data
          this.loading = false;
        },
        error: (error) => {
          console.error('Error marking attendance:', error);
          const errorMessage = error.error?.message || 'Error marking attendance. Please try again.';
          this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
          this.loading = false;
        }
      });
    } else {
      this.snackBar.open('Please fill all required fields', 'Close', { duration: 3000 });
    }
  }

  bulkInsert(): void {
    // Create sample bulk data for testing
    const bulkData: AttendanceMarkRequest[] = [
      {
        employeeId: 1,
        attendanceDate: new Date(Date.now() - 3*24*60*60*1000),
        inTime: '09:00',
        outTime: '17:00',
        status: 'Present'
      },
      {
        employeeId: 1,
        attendanceDate: new Date(Date.now() - 4*24*60*60*1000),
        inTime: '09:30',
        outTime: '17:30',
        status: 'Present'
      }
    ];

    this.loading = true;
    this.attendanceService.bulkInsertAttendance(bulkData).subscribe({
      next: (response) => {
        console.log('Bulk attendance inserted successfully:', response);
        this.snackBar.open('Bulk attendance inserted successfully!', 'Close', { duration: 3000 });
        this.loadAttendanceData(); // Reload real data
        this.loading = false;
      },
      error: (error) => {
        console.error('Error bulk inserting attendance:', error);
        const errorMessage = error.error?.message || 'Error during bulk insert. Please try again.';
        this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
        this.loading = false;
      }
    });
  }

  viewSummary(): void {
    const now = new Date();
    this.loading = true;
    
    this.attendanceService.getMonthlySummary(now.getMonth() + 1, now.getFullYear()).subscribe({
      next: (summary) => {
        console.log('Monthly Summary:', summary);
        this.snackBar.open('Monthly summary loaded successfully!', 'Close', { duration: 3000 });
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading summary:', error);
        const errorMessage = error.error?.message || 'Error loading summary. Please try again.';
        this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
        this.loading = false;
      }
    });
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'present':
        return 'primary';
      case 'absent':
        return 'warn';
      case 'leave':
        return 'accent';
      default:
        return '';
    }
  }

  calculateHours(inTime?: string, outTime?: string): number {
    if (!inTime || !outTime) return 0;
    
    const inDate = new Date(`2000-01-01 ${inTime}`);
    const outDate = new Date(`2000-01-01 ${outTime}`);
    
    const diffMs = outDate.getTime() - inDate.getTime();
    return Math.round((diffMs / (1000 * 60 * 60)) * 100) / 100;
  }
}
