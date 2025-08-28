import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule, MatTableDataSource } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { EmployeeService } from '../../services/employee.service';
import { Employee } from '../../models/employee.model';
import { EmployeeDialogComponent } from './employee-dialog.component';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [
    CommonModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatChipsModule
  ],
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.scss']
})
export class EmployeesComponent implements OnInit {
  displayedColumns: string[] = [
    'employeeId', 
    'name', 
    'email', 
    'position', 
    'department', 
    'salary', 
    'status', 
    'actions'
  ];
  
  dataSource = new MatTableDataSource<Employee>();
  loading = true;

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private employeeService: EmployeeService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadEmployees();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getAll().subscribe({
      next: (employees) => {
        console.log('Raw API Response:', employees);
        // Map API response to frontend model
        const mappedEmployees = employees.map((emp: any) => ({
          employeeId: emp.EmployeeId || emp.employeeId,
          fullName: emp.FullName || emp.fullName,
          email: emp.Email || emp.email,
          phone: emp.Phone || emp.phone,
          gender: emp.Gender || emp.gender,
          joinDate: emp.JoinDate || emp.joinDate,
          departmentId: emp.DepartmentId || emp.departmentId,
          departmentName: emp.DepartmentName || emp.departmentName,
          roleId: emp.RoleId || emp.roleId,
          roleName: emp.RoleName || emp.roleName,
          salary: emp.Salary || emp.salary,
          isActive: emp.IsActive !== undefined ? emp.IsActive : emp.isActive,
          position: emp.RoleName || emp.roleName || emp.position
        }));
        console.log('Mapped Employees:', mappedEmployees);
        this.dataSource.data = mappedEmployees;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.snackBar.open('Failed to load employees. Please try again.', 'Close', { duration: 5000 });
        this.loading = false;
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  openAddDialog(): void {
    const dialogRef = this.dialog.open(EmployeeDialogComponent, {
      width: '600px',
      data: { mode: 'create' }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEmployees();
      }
    });
  }

  openEditDialog(employee: Employee): void {
    const dialogRef = this.dialog.open(EmployeeDialogComponent, {
      width: '600px',
      data: { mode: 'edit', employee: { ...employee } }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.loadEmployees();
      }
    });
  }

  deleteEmployee(employee: Employee): void {
    if (confirm(`Are you sure you want to delete ${employee.fullName}?`)) {
      this.employeeService.delete(employee.employeeId).subscribe({
        next: () => {
          this.snackBar.open('Employee deleted successfully!', 'Close', { duration: 3000 });
          this.loadEmployees();
        },
        error: (error) => {
          console.error('Error deleting employee:', error);
          const message = error.error?.message || 'Failed to delete employee. Please try again.';
          this.snackBar.open(message, 'Close', { duration: 5000 });
        }
      });
    }
  }

  getEmployeeName(employee: Employee): string {
    return employee.fullName || `${employee.firstName || ''} ${employee.lastName || ''}`.trim();
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'primary' : '';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Active' : 'Inactive';
  }

  formatSalary(salary?: number): string {
    if (!salary) return 'Not set';
    return new Intl.NumberFormat('en-IN', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(salary);
  }
}
