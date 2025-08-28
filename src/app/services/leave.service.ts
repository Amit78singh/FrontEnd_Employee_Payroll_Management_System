import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface LeaveRequest {
  leaveRequestId?: number;
  employeeId: number;
  fromDate: Date;
  toDate: Date;
  reason?: string;
  status: string;
  approvedBy?: string;
  approvedDate?: Date;
  requestDate?: Date;
  employeeName?: string;
}

export interface LeaveApplyRequest {
  employeeId: number;
  fromDate: Date | string;
  toDate: Date | string;
  reason?: string;
}

export interface LeaveApprovalRequest {
  leaveRequestId: number;
  newStatus: string;
  approvedBy: string;
}

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private readonly apiUrl = `${environment.apiUrl}/leave`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private formatDateOnly(value: Date | string): string {
    const d = new Date(value);
    // yyyy-MM-dd for backend DateOnly
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }

  applyLeave(request: LeaveApplyRequest): Observable<LeaveRequest> {
    const payload = {
      employeeId: request.employeeId,
      fromDate: this.formatDateOnly(request.fromDate),
      toDate: this.formatDateOnly(request.toDate),
      reason: request.reason
    };

    return this.http.post<LeaveRequest>(`${this.apiUrl}/apply`, payload)
      .pipe(
        catchError(error => {
          // Normalize common error shapes so UI can display a helpful message
          let message = 'Unable to submit leave request. Please check your information and try again.';
          if (error?.error) {
            if (typeof error.error === 'string') {
              message = error.error;
            } else if (error.error.message) {
              message = error.error.message;
            } else if (error.error.errors) {
              const errs = error.error.errors; // ASP.NET ModelState
              const firstKey = Object.keys(errs)[0];
              if (firstKey && errs[firstKey]?.length) {
                message = errs[firstKey].join(' ');
              }
            }
          }
          return throwError(() => ({ status: error.status, message }));
        })
      );
  }

  approveLeave(request: LeaveApprovalRequest): Observable<any> {
    return this.http.post(`${this.apiUrl}/approve`, request)
      .pipe(
        catchError(error => {
          console.error('Error approving leave:', error);
          return throwError(() => error);
        })
      );
  }

  getLeaveRequests(): Observable<LeaveRequest[]> {
    return this.http.get<LeaveRequest[]>(`${this.apiUrl}/list`)
      .pipe(
        map(list => this.mapList(list)),
        catchError(error => {
          console.error('Error fetching leave requests:', error);
          return throwError(() => error);
        })
      );
  }

  getMyLeaveRequests(): Observable<LeaveRequest[]> {
    const employeeId = this.auth.getEmployeeId() ?? 1;
    return this.http.get<any[]>(`${this.apiUrl}?employeeId=${employeeId}`)
      .pipe(
        map(list => this.mapList(list)),
        catchError(error => {
          console.error('Error fetching my leave requests:', error);
          return throwError(() => error);
        })
      );
  }

  private mapList(list: any[]): LeaveRequest[] {
    return (list || []).map(item => ({
      leaveRequestId: item.leaveRequestId ?? item.LeaveRequestId,
      employeeId: item.employeeId ?? item.EmployeeId,
      fromDate: new Date(item.fromDate ?? item.FromDate),
      toDate: new Date(item.toDate ?? item.ToDate),
      reason: item.reason ?? item.Reason,
      status: item.status ?? item.Status ?? 'Pending',
      approvedBy: item.approvedBy ?? item.ApprovedBy,
      approvedDate: item.approvedDate ? new Date(item.approvedDate) : (item.ApprovedDate ? new Date(item.ApprovedDate) : undefined),
      requestDate: item.requestDate ? new Date(item.requestDate) : (item.RequestDate ? new Date(item.RequestDate) : undefined),
      employeeName: item.employeeName ?? item.EmployeeName
    }));
  }
}
