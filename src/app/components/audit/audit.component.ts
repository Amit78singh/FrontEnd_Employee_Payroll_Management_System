import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AuditService, AuditLog } from '../../services/audit.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-audit',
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
    MatSelectModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './audit.component.html',
  styleUrls: ['./audit.component.scss']
})
export class AuditComponent implements OnInit {
  displayedColumns: string[] = ['timestamp', 'employeeId', 'action', 'details', 'ipAddress'];
  auditLogs: AuditLog[] = [];
  filteredLogs: AuditLog[] = [];
  loading = false;
  filterForm: FormGroup;
  currentUser: any;

  constructor(
    private auditService: AuditService,
    private authService: AuthService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      employeeId: [''],
      action: [''],
      dateFrom: [''],
      dateTo: ['']
    });
  }

  ngOnInit(): void {
    this.currentUser = this.authService.getCurrentUser();
    this.loadAuditLogs();
    
    // Subscribe to form changes for real-time filtering
    this.filterForm.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  loadAuditLogs(): void {
    this.loading = true;
    
    // If user is admin/HR, load all logs, otherwise load only their logs
    if (this.isAdminOrHR()) {
      this.auditService.getAllAuditLogs().subscribe({
        next: (data) => {
          this.auditLogs = data;
          this.filteredLogs = [...data];
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading audit logs:', error);
          this.snackBar.open('Error loading audit logs', 'Close', { duration: 3000 });
          this.loading = false;
        }
      });
    } else {
      // Load logs for current employee only
      const employeeId = this.currentUser?.employeeId || 1;
      this.auditService.getAuditLogs(employeeId).subscribe({
        next: (data) => {
          this.auditLogs = data;
          this.filteredLogs = [...data];
          this.loading = false;
        },
        error: (error) => {
          console.error('Error loading audit logs:', error);
          this.snackBar.open('Error loading audit logs', 'Close', { duration: 3000 });
          this.loading = false;
          // Use mock data for demo
          this.loadMockData();
        }
      });
    }
  }

  loadMockData(): void {
    this.auditLogs = [
      {
        auditLogId: 1,
        employeeId: 1,
        action: 'Login',
        timestamp: new Date('2024-01-15T09:00:00'),
        details: 'User logged in successfully',
        ipAddress: '192.168.1.100'
      },
      {
        auditLogId: 2,
        employeeId: 1,
        action: 'Attendance Marked',
        timestamp: new Date('2024-01-15T09:15:00'),
        details: 'Marked attendance for today',
        ipAddress: '192.168.1.100'
      }
    ];
    this.filteredLogs = [...this.auditLogs];
    this.loading = false;
  }

  applyFilters(): void {
    const filters = this.filterForm.value;
    this.filteredLogs = this.auditLogs.filter(log => {
      let matches = true;

      if (filters.employeeId && filters.employeeId !== '') {
        matches = matches && log.employeeId.toString().includes(filters.employeeId.toString());
      }

      if (filters.action && filters.action !== '') {
        matches = matches && log.action.toLowerCase().includes(filters.action.toLowerCase());
      }

      if (filters.dateFrom) {
        matches = matches && new Date(log.timestamp) >= new Date(filters.dateFrom);
      }

      if (filters.dateTo) {
        matches = matches && new Date(log.timestamp) <= new Date(filters.dateTo);
      }

      return matches;
    });
  }

  clearFilters(): void {
    this.filterForm.reset();
    this.filteredLogs = [...this.auditLogs];
  }

  exportLogs(): void {
    // TODO: Implement export functionality
    this.snackBar.open('Export functionality coming soon!', 'Close', { duration: 3000 });
  }

  refreshLogs(): void {
    this.loadAuditLogs();
  }

  getActionColor(action: string): string {
    switch (action.toLowerCase()) {
      case 'login':
        return 'primary';
      case 'logout':
        return 'accent';
      case 'attendance marked':
        return 'primary';
      case 'leave applied':
        return 'accent';
      case 'payroll generated':
        return 'primary';
      case 'error':
      case 'failed':
        return 'warn';
      default:
        return '';
    }
  }

  isAdminOrHR(): boolean {
    const userRole = this.currentUser?.role;
    return userRole === 'Admin' || userRole === 'HR';
  }

  formatTimestamp(timestamp: Date): string {
    return new Date(timestamp).toLocaleString();
  }

  getUniqueEmployeeCount(): number {
    const uniqueEmployees = new Set(this.filteredLogs.map(log => log.employeeId));
    return uniqueEmployees.size;
  }

  getUniqueActionCount(): number {
    const uniqueActions = new Set(this.filteredLogs.map(log => log.action));
    return uniqueActions.size;
  }

  getTodayLogsCount(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    return this.filteredLogs.filter(log => {
      const logDate = new Date(log.timestamp);
      return logDate >= today && logDate < tomorrow;
    }).length;
  }
}
