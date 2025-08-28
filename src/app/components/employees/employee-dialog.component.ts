import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EmployeeService } from '../../services/employee.service';
import { Employee, EmployeeCreateDto, EmployeeUpdateDto } from '../../models/employee.model';

interface DialogData {
  mode: 'create' | 'edit';
  employee?: Employee;
}

@Component({
  selector: 'app-employee-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './employee-dialog.component.html',
  styleUrls: ['./employee-dialog.component.scss']
})
export class EmployeeDialogComponent implements OnInit {
  employeeForm!: FormGroup;
  loading = false;
  isEditMode: boolean;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar,
    private dialogRef: MatDialogRef<EmployeeDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    this.isEditMode = data.mode === 'edit';
  }

  ngOnInit(): void {
    this.initializeForm();
    
    if (this.isEditMode && this.data.employee) {
      this.populateForm(this.data.employee);
    }
  }

  initializeForm(): void {
    this.employeeForm = this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      gender: [''],
      joinDate: ['', Validators.required],
      departmentId: [''],
      roleId: [''],
      salary: ['', [Validators.min(0)]],
      isActive: [true]
    });
  }

  populateForm(employee: Employee): void {
    this.employeeForm.patchValue({
      fullName: employee.fullName,
      email: employee.email,
      phone: employee.phone,
      gender: employee.gender,
      joinDate: employee.joinDate ? new Date(employee.joinDate) : null,
      departmentId: employee.departmentId,
      roleId: employee.roleId,
      salary: employee.salary,
      isActive: employee.isActive
    });
  }

  onSubmit(): void {
    if (this.employeeForm.valid && !this.loading) {
      this.loading = true;
      const formValue = this.employeeForm.getRawValue();
      
      // Format dates if they exist
      const formattedData = {
        ...formValue,
        joinDate: formValue.joinDate ? formValue.joinDate.toISOString().split('T')[0] : null
      };

      if (this.isEditMode && this.data.employee) {
        this.updateEmployee(this.data.employee.employeeId, formattedData);
      } else {
        this.createEmployee(formattedData);
      }
    }
  }

  createEmployee(employeeData: EmployeeCreateDto): void {
    this.employeeService.create(employeeData).subscribe({
      next: (employee) => {
        this.loading = false;
        this.snackBar.open('✅ Employee created successfully', 'Close', { 
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.dialogRef.close(true);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error creating employee:', error);
        const message = error.error?.message || '❌ Unable to create employee. Please verify the information and try again.';
        this.snackBar.open(message, 'Close', { duration: 5000 });
      }
    });
  }

  updateEmployee(id: number, employeeData: EmployeeUpdateDto): void {
    this.employeeService.update(id, employeeData).subscribe({
      next: (employee) => {
        this.loading = false;
        this.snackBar.open('✅ Employee information updated successfully', 'Close', { 
          duration: 3000,
          panelClass: ['success-snackbar']
        });
        this.dialogRef.close(true);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error updating employee:', error);
        const message = error.error?.message || '❌ Unable to update employee information. Please try again.';
        this.snackBar.open(message, 'Close', { duration: 5000 });
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  getDialogTitle(): string {
    return this.isEditMode ? 'Edit Employee' : 'Add New Employee';
  }

  getSubmitButtonText(): string {
    if (this.loading) {
      return this.isEditMode ? 'Updating...' : 'Creating...';
    }
    return this.isEditMode ? 'Update Employee' : 'Create Employee';
  }

  // Form field getters for validation
  get fullName() { return this.employeeForm.get('fullName'); }
  get email() { return this.employeeForm.get('email'); }
  get phone() { return this.employeeForm.get('phone'); }
  get gender() { return this.employeeForm.get('gender'); }
  get joinDate() { return this.employeeForm.get('joinDate'); }
  get salary() { return this.employeeForm.get('salary'); }
}
