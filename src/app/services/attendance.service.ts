import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError, from } from 'rxjs';
import { catchError, switchMap, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AttendanceRecord, AttendanceMarkRequest, AttendanceSummary } from '../models/attendance.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private readonly apiUrl = `${environment.apiUrl}/attendance`;

  constructor(private http: HttpClient, private auth: AuthService) {}

  private formatTime(value?: string): string | undefined {
    if (!value) return undefined;
    // Ensure HH:mm:ss for backend TimeSpan
    const parts = value.split(':');
    const hh = parts[0]?.padStart(2, '0') ?? '00';
    const mm = parts[1]?.padStart(2, '0') ?? '00';
    const ss = (parts[2] ?? '00').padStart(2, '0');
    return `${hh}:${mm}:${ss}`;
  }

  markAttendance(request: AttendanceMarkRequest): Observable<any> {
    // Ensure we have employeeId
    return from(this.auth.resolveEmployeeId()).pipe(
      switchMap(empId => {
        if (!empId) {
          return throwError(() => ({ status: 400, message: 'Employee ID not found. Please login again.' }));
        }
        const payload = {
          employeeId: empId,
          attendanceDate: new Date(request.attendanceDate),
          inTime: this.formatTime(request.inTime),
          outTime: this.formatTime(request.outTime),
          status: request.status
        };
        return this.http.post(`${this.apiUrl}/mark`, payload);
      }),
      catchError(error => {
        console.error('Error marking attendance:', error);
        return throwError(() => error);
      })
    );
  }

  bulkInsertAttendance(records: AttendanceMarkRequest[]): Observable<any> {
    return from(this.auth.resolveEmployeeId()).pipe(
      switchMap(() => {
        const payload = records.map(r => ({
          employeeId: r.employeeId,
          attendanceDate: new Date(r.attendanceDate),
          inTime: this.formatTime(r.inTime),
          outTime: this.formatTime(r.outTime),
          status: r.status
        }));
        return this.http.post(`${this.apiUrl}/bulkInsert`, payload);
      }),
      catchError(error => {
        console.error('Error bulk inserting attendance:', error);
        return throwError(() => error);
      })
    );
  }

  getMonthlySummary(month: number, year: number): Observable<AttendanceSummary[]> {
    return this.http.get<AttendanceSummary[]>(`${this.apiUrl}/summary/${month}/${year}`)
      .pipe(
        catchError(error => {
          console.error('Error fetching monthly summary:', error);
          return throwError(() => error);
        })
      );
  }

  getEmployeeAttendance(employeeId?: number, month?: number, year?: number): Observable<AttendanceRecord[]> {
    const getId$ = employeeId ? from(Promise.resolve(employeeId)) : from(this.auth.resolveEmployeeId());
    return getId$.pipe(
      switchMap(id => {
        if (!id) return throwError(() => ({ status: 400, message: 'Employee ID not found. Please login again.' }));
        let params = new HttpParams();
        if (month) params = params.set('month', month.toString());
        if (year) params = params.set('year', year.toString());
        return this.http.get<any[]>(`${this.apiUrl}/employee/${id}`, { params })
          .pipe(map(list => (list || []).map(r => ({
            attendanceId: r.AttendanceId ?? r.attendanceId,
            employeeId: r.EmployeeId ?? r.employeeId,
            attendanceDate: new Date(r.AttendanceDate ?? r.attendanceDate),
            inTime: r.InTime ?? r.inTime,
            outTime: r.OutTime ?? r.outTime,
            status: r.Status ?? r.status,
            employeeName: r.EmployeeName ?? r.employeeName
          }) as AttendanceRecord)));
      }),
      catchError(error => {
        console.error('Error fetching employee attendance:', error);
        return throwError(() => error);
      })
    );
  }

  getCurrentMonthAttendance(): Observable<AttendanceRecord[]> {
    return this.http.get<any[]>(`${this.apiUrl}/current-month`)
      .pipe(
        map(list => (list || []).map(r => ({
          attendanceId: r.AttendanceId ?? r.attendanceId,
          employeeId: r.EmployeeId ?? r.employeeId,
          attendanceDate: new Date(r.AttendanceDate ?? r.attendanceDate),
          inTime: r.InTime ?? r.inTime,
          outTime: r.OutTime ?? r.outTime,
          status: r.Status ?? r.status,
          employeeName: r.EmployeeName ?? r.employeeName
        }) as AttendanceRecord)),
        catchError(error => {
          console.error('Error fetching current month attendance:', error);
          return throwError(() => error);
        })
      );
  }
}
