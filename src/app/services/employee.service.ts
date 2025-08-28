import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { Employee, EmployeeCreateDto, EmployeeUpdateDto } from '../models/employee.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private readonly apiUrl = `${environment.apiUrl}/employees`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Employee[]> {
    return this.http.get<any[]>(this.apiUrl)
      .pipe(
        map(list => (list || []).map(emp => {
          const salaryVal = (emp.Salary !== undefined && emp.Salary !== null)
            ? Number(emp.Salary)
            : ((emp.salary !== undefined && emp.salary !== null) ? Number(emp.salary) : undefined);
          return {
            employeeId: emp.EmployeeId ?? emp.employeeId,
            fullName: emp.FullName ?? emp.fullName,
            email: emp.Email ?? emp.email,
            phone: emp.Phone ?? emp.phone,
            gender: emp.Gender ?? emp.gender,
            joinDate: (emp.JoinDate ?? emp.joinDate)?.toString?.() ?? emp.JoinDate ?? emp.joinDate,
            departmentId: emp.DepartmentId ?? emp.departmentId,
            departmentName: emp.DepartmentName ?? emp.departmentName,
            roleId: emp.RoleId ?? emp.roleId,
            roleName: emp.RoleName ?? emp.roleName,
            salary: salaryVal,
            isActive: (emp.IsActive !== undefined ? emp.IsActive : emp.isActive) ?? true
          } as Employee;
        })),
        catchError(error => {
          console.error('Error fetching employees:', error);
          return throwError(() => error);
        })
      );
  }

  private getMockEmployees(): Observable<Employee[]> {
    const mockEmployees: Employee[] = [
      {
        employeeId: 1,
        fullName: 'John Doe',
        email: 'john@company.com',
        phone: '9876543210',
        gender: 'M',
        joinDate: '2023-01-15',
        departmentId: 2,
        departmentName: 'Information Technology',
        roleId: 2,
        roleName: 'Senior Developer',
        salary: 75000,
        isActive: true
      },
      {
        employeeId: 2,
        fullName: 'Jane Smith',
        email: 'jane@company.com',
        phone: '9876543211',
        gender: 'F',
        joinDate: '2023-02-20',
        departmentId: 1,
        departmentName: 'Human Resources',
        roleId: 4,
        roleName: 'HR Executive',
        salary: 55000,
        isActive: true
      }
    ];
    return new Observable<Employee[]>(observer => {
      observer.next(mockEmployees);
      observer.complete();
    });
  }

  getById(id: number): Observable<Employee> {
    return this.http.get<Employee>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(error => {
          console.error(`Error fetching employee ${id}:`, error);
          return throwError(() => error);
        })
      );
  }

  create(employee: EmployeeCreateDto): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, employee)
      .pipe(
        catchError(error => {
          console.error('Error creating employee:', error);
          return throwError(() => error);
        })
      );
  }

  update(id: number, employee: EmployeeUpdateDto): Observable<Employee> {
    return this.http.put<Employee>(`${this.apiUrl}/${id}`, employee)
      .pipe(
        catchError(error => {
          console.error(`Error updating employee ${id}:`, error);
          return throwError(() => error);
        })
      );
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`)
      .pipe(
        catchError(error => {
          console.error(`Error deleting employee ${id}:`, error);
          return throwError(() => error);
        })
      );
  }

  search(query: string): Observable<Employee[]> {
    const params = new HttpParams().set('q', query);
    return this.http.get<Employee[]>(`${this.apiUrl}/search`, { params })
      .pipe(
        catchError(error => {
          console.error('Error searching employees:', error);
          return throwError(() => error);
        })
      );
  }

  getByDepartment(departmentId: number): Observable<Employee[]> {
    const params = new HttpParams().set('departmentId', departmentId.toString());
    return this.http.get<Employee[]>(this.apiUrl, { params })
      .pipe(
        catchError(error => {
          console.error(`Error fetching employees for department ${departmentId}:`, error);
          return throwError(() => error);
        })
      );
  }

  getActive(): Observable<Employee[]> {
    const params = new HttpParams().set('isActive', 'true');
    return this.http.get<Employee[]>(this.apiUrl, { params })
      .pipe(
        catchError(error => {
          console.error('Error fetching active employees:', error);
          return throwError(() => error);
        })
      );
  }

  // Helper method to map backend response to frontend model if needed
  private mapEmployeeResponse(employee: any): Employee {
    return {
      employeeId: employee.employeeId,
      fullName: employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim(),
      email: employee.email,
      phone: employee.phone,
      gender: employee.gender,
      joinDate: employee.joinDate || employee.hireDate,
      departmentId: employee.departmentId,
      departmentName: employee.departmentName,
      roleId: employee.roleId,
      roleName: employee.roleName,
      salary: employee.salary,
      isActive: employee.isActive,
      // Legacy fields for backward compatibility
      id: employee.id,
      firstName: employee.firstName,
      lastName: employee.lastName,
      dateOfBirth: employee.dateOfBirth,
      hireDate: employee.hireDate,
      position: employee.position
    };
  }
}
