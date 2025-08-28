import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { EmployeeService } from '../../services/employee.service';
import { AttendanceService } from '../../services/attendance.service';
import { LeaveService } from '../../services/leave.service';
import { PayrollService } from '../../services/payroll.service';

interface DashboardStats {
  totalEmployees: number;
  presentToday: number;
  pendingLeaves: number;
  monthlyPayroll: number;
}

interface QuickAction {
  title: string;
  icon: string;
  route: string;
  description: string;
  roles: string[];
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatListModule,
    MatBadgeModule,
    MatChipsModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats = {
    totalEmployees: 0,
    presentToday: 0,
    pendingLeaves: 0,
    monthlyPayroll: 0
  };

  quickActions: QuickAction[] = [
    {
      title: 'Manage Employees',
      icon: 'people',
      route: '/employees',
      description: 'Add, edit, or remove employees',
      roles: ['Admin', 'HR']
    },
    {
      title: 'Mark Attendance',
      icon: 'access_time',
      route: '/attendance',
      description: 'Mark attendance for today',
      roles: []
    },
    {
      title: 'Request Leave',
      icon: 'event_available',
      route: '/leave',
      description: 'Submit or manage leave requests',
      roles: []
    },
    {
      title: 'Generate Payroll',
      icon: 'payment',
      route: '/payroll',
      description: 'Process monthly payroll',
      roles: ['Admin', 'HR']
    }
  ];

  recentAttendance = [
    { employee: 'Loading...', time: '--:--', status: 'loading' }
  ];

  leaveRequests = [
    { employee: 'Loading...', type: 'Loading', date: 'Loading', status: 'loading' }
  ];

  loading = true;

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService,
    private attendanceService: AttendanceService,
    private leaveService: LeaveService,
    private payrollService: PayrollService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  loadDashboardData(): void {
    this.loading = true;
    
    // Load employees count
    this.employeeService.getAll().subscribe({
      next: (employees) => {
        this.stats.totalEmployees = employees.length;
        this.stats.monthlyPayroll = employees.reduce((sum, emp) => sum + (emp.salary || 0), 0);
        this.loadRealAttendanceData();
        this.loadRealLeaveData();
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.loading = false;
      }
    });
  }

  loadRealAttendanceData(): void {
    // Get current month attendance from API
    this.attendanceService.getCurrentMonthAttendance().subscribe({
      next: (attendance) => {
        this.stats.presentToday = attendance.filter(a => 
          new Date(a.attendanceDate).toDateString() === new Date().toDateString() && a.status === 'Present'
        ).length;
        
        // Get recent attendance records
        this.recentAttendance = attendance.slice(0, 5).map(record => ({
          employee: record.employeeName || 'Unknown Employee',
          time: record.inTime || '09:00',
          status: record.status?.toLowerCase() || 'unknown'
        }));
        
        this.checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading attendance:', error);
        // Fallback to empty data
        this.stats.presentToday = 0;
        this.recentAttendance = [];
        this.checkLoadingComplete();
      }
    });
  }

  loadRealLeaveData(): void {
    // Get leave requests from API
    this.leaveService.getLeaveRequests().subscribe({
      next: (leaves) => {
        this.stats.pendingLeaves = leaves.filter(l => l.status === 'Pending').length;
        
        // Get recent leave requests
        this.leaveRequests = leaves.slice(0, 3).map(leave => ({
          employee: leave.employeeName || 'Unknown Employee',
          type: 'Leave',
          date: new Date(leave.fromDate).toLocaleDateString(),
          status: leave.status?.toLowerCase() || 'unknown'
        }));
        
        this.checkLoadingComplete();
      },
      error: (error) => {
        console.error('Error loading leaves:', error);
        // Fallback to empty data
        this.stats.pendingLeaves = 0;
        this.leaveRequests = [];
        this.checkLoadingComplete();
      }
    });
  }

  private loadingCounter = 0;
  checkLoadingComplete(): void {
    this.loadingCounter++;
    if (this.loadingCounter >= 2) { // Wait for both attendance and leave data
      this.loading = false;
    }
  }

  canShowAction(action: QuickAction): boolean {
    if (action.roles.length === 0) {
      return true;
    }
    return action.roles.some(role => this.authService.hasRole(role));
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'present':
        return 'primary';
      case 'pending':
        return 'accent';
      case 'approved':
        return 'primary';
      default:
        return '';
    }
  }
}
