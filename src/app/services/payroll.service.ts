import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError, from } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';

export interface PayrollRecord {
  id: number;
  employeeId: number;
  employeeName: string;
  period: string;
  baseSalary: number;
  overtime: number;
  deductions: number;
  netPay: number;
  status: string;
  processedDate: Date;
}

export interface PayrollCalculateRequest {
  employeeId: number;
  year: number;
  month: number;
  basicSalary: number;
  workingDays: number;
  hra?: number;
  da?: number;
  totalLeaves?: number;
  presentDays?: number;
}

export interface PayrollSummary {
  totalEmployees: number;
  totalGrossPay: number;
  totalDeductions: number;
  totalNetPay: number;
  period: string;
}

export interface PayslipData {
  employeeId: number;
  employeeName: string;
  period: string;
  baseSalary: number;
  allowances: number;
  overtime: number;
  grossPay: number;
  deductions: number;
  netPay: number;
  payDate: Date;
}

@Injectable({ providedIn: 'root' })
export class PayrollService {
  private apiUrl = `${environment.apiUrl}/payroll`;

  constructor(private http: HttpClient, private auth: AuthService) { }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({ 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' });
  }

  calculateSalary(request: Partial<PayrollCalculateRequest>): Observable<any> {
    return from(this.auth.resolveEmployeeId()).pipe(
      switchMap(empId => {
        if (!empId) return throwError(() => ({ status: 400, message: 'Employee ID not found. Please login again.' }));
        const payload = {
          employeeId: empId,
          year: Number(request.year),
          month: Number(request.month),
          basicSalary: Number(request.basicSalary),
          workingDays: Number(request.workingDays ?? 22),
          hra: Number(request.hra ?? 0),
          da: Number(request.da ?? 0),
          totalLeaves: Number(request.totalLeaves ?? 0),
          presentDays: Number(request.presentDays ?? 0)
        };
        return this.http.post(`${this.apiUrl}/CalculateSalary`, payload, { headers: this.getHeaders() });
      }),
      catchError(this.handleError)
    );
  }

  generateMonthlyPayroll(request: Partial<PayrollCalculateRequest>): Observable<any> {
    return from(this.auth.resolveEmployeeId()).pipe(
      switchMap(empId => {
        if (!empId) return throwError(() => ({ status: 400, message: 'Employee ID not found. Please login again.' }));
        const payload = {
          employeeId: empId,
          year: Number(request.year),
          month: Number(request.month),
          basicSalary: Number(request.basicSalary),
          workingDays: Number(request.workingDays ?? 22),
          hra: Number(request.hra ?? 0),
          da: Number(request.da ?? 0),
          totalLeaves: Number(request.totalLeaves ?? 0),
          presentDays: Number(request.presentDays ?? 0)
        };
        return this.http.post(`${this.apiUrl}/GenerateMonthly`, payload, { headers: this.getHeaders() });
      }),
      catchError(this.handleError)
    );
  }

  getPayslip(employeeId: number, year: number, month: number): Observable<PayslipData> {
    return this.http.get<PayslipData>(`${this.apiUrl}/slip?employeeId=${employeeId}&year=${year}&month=${month}`, { headers: this.getHeaders() })
      .pipe(catchError(this.handleError));
  }

  getPayrollRecords(): Observable<PayrollRecord[]> {
    return this.http.get<any[]>(this.apiUrl)
      .pipe(catchError(error => { console.error('Error fetching payroll records:', error); return throwError(() => error); }));
  }

  getPayrollSummary(year: number, month: number): Observable<PayrollSummary> {
    return new Observable(observer => { const mockSummary: PayrollSummary = { totalEmployees: 2, totalGrossPay: 12200, totalDeductions: 1700, totalNetPay: 10500, period: `${new Date(year, month - 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}` }; observer.next(mockSummary); observer.complete(); });
  }

  private handleError = (error: any): Observable<never> => {
    let message = 'Request failed. Please try again.';
    if (error?.message) message = error.message;
    if (error?.error) {
      if (typeof error.error === 'string') message = error.error;
      else if (error.error.message) message = error.error.message;
    }
    return throwError(() => ({ status: error.status, message }));
  }
}
