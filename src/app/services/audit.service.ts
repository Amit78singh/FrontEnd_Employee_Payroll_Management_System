import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

export interface AuditLog {
  auditLogId: number;
  employeeId: number;
  action: string;
  timestamp: Date;
  details?: string;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuditService {
  private apiUrl = `${environment.apiUrl}/audit`;

  constructor(private http: HttpClient) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Authorization': `Bearer ${token ?? ''}`,
      'Content-Type': 'application/json'
    });
  }

  private mapDtoToAudit(dto: any, fallbackEmployeeId?: number): AuditLog {
    // Backend returns: LogId, TableName, Action, ChangedBy, NewValues, ChangeDate
    const parsedEmployeeId = this.extractEmployeeId(dto?.NewValues) ?? fallbackEmployeeId ?? 0;
    return {
      auditLogId: dto?.LogId ?? dto?.auditLogId ?? 0,
      employeeId: dto?.EmployeeId ?? dto?.employeeId ?? parsedEmployeeId,
      action: dto?.Action ?? dto?.action ?? 'Unknown',
      timestamp: new Date(dto?.ChangeDate ?? dto?.Timestamp ?? new Date()),
      details: dto?.NewValues ?? dto?.Details ?? dto?.details,
      ipAddress: dto?.IpAddress ?? dto?.ipAddress,
      userAgent: dto?.UserAgent ?? dto?.userAgent
    } as AuditLog;
  }

  private extractEmployeeId(newValues?: string): number | undefined {
    if (!newValues || typeof newValues !== 'string') return undefined;
    const match = newValues.match(/EmployeeId\s*[:=]\s*(\d+)/i);
    if (match && match[1]) {
      return parseInt(match[1], 10);
    }
    return undefined;
  }

  getAuditLogs(employeeId: number): Observable<AuditLog[]> {
    return this.http.get<any[]>(`${this.apiUrl}/${employeeId}`, { headers: this.getHeaders() })
      .pipe(
        map(list => (list || []).map(item => this.mapDtoToAudit(item, employeeId))),
        catchError(err => {
          console.error('Audit service error:', err);
          return throwError(() => err);
        })
      );
  }

  // Attempt to fetch all logs from backend by passing employeeId 0 (if supported). Fallback to mock.
  getAllAuditLogs(): Observable<AuditLog[]> {
    return this.http.get<any[]>(`${this.apiUrl}/0`, { headers: this.getHeaders() })
      .pipe(
        map(list => (list || []).map(item => this.mapDtoToAudit(item))),
        catchError(() => {
          // Fallback mock data (kept for demo)
          const mock: AuditLog[] = [
            { auditLogId: 1, employeeId: 1, action: 'Login', timestamp: new Date('2024-01-15T09:00:00'), details: 'User logged in successfully', ipAddress: '192.168.1.100' },
            { auditLogId: 2, employeeId: 1, action: 'Attendance Marked', timestamp: new Date('2024-01-15T09:15:00'), details: 'Marked attendance for today', ipAddress: '192.168.1.100' },
          ];
          return of(mock);
        })
      );
  }

  logLogin(employeeId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/login/${employeeId}`, {}, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any): Observable<never> {
    console.error('Audit service error:', error);
    return throwError(() => error);
  }
}
