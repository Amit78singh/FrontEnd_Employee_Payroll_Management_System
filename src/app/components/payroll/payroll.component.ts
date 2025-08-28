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
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PayrollService, PayrollRecord, PayrollSummary, PayrollCalculateRequest } from '../../services/payroll.service';


@Component({
  selector: 'app-payroll',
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
  templateUrl: './payroll.component.html',
  styleUrls: ['./payroll.component.scss']
})
export class PayrollComponent implements OnInit {
  displayedColumns: string[] = ['employeeName', 'period', 'baseSalary', 'overtime', 'deductions', 'netPay', 'status', 'actions'];
  
  payrollRecords: PayrollRecord[] = [];

  payrollSummary: PayrollSummary = {
    totalEmployees: 0,
    totalGrossPay: 0,
    totalDeductions: 0,
    totalNetPay: 0,
    period: 'Current Month'
  };

  payrollForm: FormGroup;
  calculateForm: FormGroup;
  selectedPeriod = new Date();
  loading = false;

  constructor(
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private payrollService: PayrollService
  ) {
    this.payrollForm = this.fb.group({
      month: [new Date()],
      processType: ['all']
    });

    this.calculateForm = this.fb.group({
      employeeId: [1, Validators.required],
      year: [new Date().getFullYear(), Validators.required],
      month: [new Date().getMonth() + 1, Validators.required],
      basicSalary: [5000, [Validators.required, Validators.min(1)]],
      workingDays: [22, [Validators.required, Validators.min(1)]]
    });
  }

  ngOnInit(): void {
    this.loadPayrollData();
  }

  loadPayrollData(): void {
    this.loading = true;
    this.payrollService.getPayrollRecords().subscribe({
      next: (data: any[]) => {
        console.log('Real payroll data loaded:', data);
        
        // Map API response to frontend model
        this.payrollRecords = data.map((record: any) => ({
          id: record.PayrollId || record.payrollId,
          employeeId: record.EmployeeId || record.employeeId,
          employeeName: record.EmployeeName || record.employeeName || record.FullName || record.fullName,
          period: `${this.getMonthName(record.Month || record.month)} ${record.Year || record.year}`,
          baseSalary: record.BasicSalary || record.basicSalary || 0,
          overtime: record.HRA || record.hra || 0,
          deductions: record.Deductions || record.deductions || 0,
          netPay: record.NetSalary || record.netSalary || 0,
          status: 'processed',
          processedDate: new Date(record.GeneratedOn || record.generatedOn || new Date())
        }));

        // Calculate summary from real data
        this.calculatePayrollSummary();
        
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading payroll data:', error);
        this.snackBar.open('Error loading payroll data. Please try again.', 'Close', { duration: 5000 });
        this.loading = false;
        // Show empty state
        this.payrollRecords = [];
        this.calculatePayrollSummary();
      }
    });
  }

  private calculatePayrollSummary(): void {
    if (this.payrollRecords.length === 0) {
      this.payrollSummary = {
        totalEmployees: 0,
        totalGrossPay: 0,
        totalDeductions: 0,
        totalNetPay: 0,
        period: 'Current Month'
      };
      return;
    }

    const totalGrossPay = this.payrollRecords.reduce((sum, record) => sum + record.baseSalary + record.overtime, 0);
    const totalDeductions = this.payrollRecords.reduce((sum, record) => sum + record.deductions, 0);
    const totalNetPay = this.payrollRecords.reduce((sum, record) => sum + record.netPay, 0);

    this.payrollSummary = {
      totalEmployees: this.payrollRecords.length,
      totalGrossPay,
      totalDeductions,
      totalNetPay,
      period: 'Current Month'
    };
  }

  getMonthName(monthNumber: number): string {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return months[monthNumber - 1] || 'Unknown';
  }

  calculateAndGeneratePayroll(): void {
    if (this.calculateForm.valid) {
      this.loading = true;
      const request: PayrollCalculateRequest = this.calculateForm.value;
      
      console.log('Calculating and generating payroll with request:', request);
      
      // First calculate, then generate payroll
      this.payrollService.calculateSalary(request).subscribe({
        next: (calculation) => {
          console.log('Salary calculated successfully:', calculation);
          // Show calculation preview
          this.snackBar.open(`✅ Salary calculated: ₹${calculation.netSalary}`, 'Close', { duration: 2000 });
          
          // Then generate payroll record
          this.payrollService.generateMonthlyPayroll(request).subscribe({
            next: (response) => {
              console.log('Payroll generated successfully:', response);
              this.snackBar.open('✅ Payroll processed and record created successfully', 'Close', { 
                duration: 3000,
                panelClass: ['success-snackbar']
              });
              this.loadPayrollData(); // Reload real data
              this.loading = false;
            },
            error: (error) => {
              console.error('Error generating payroll:', error);
              const errorMessage = error.error?.message || 'Unable to create payroll record. Please try again.';
              this.snackBar.open(`❌ ${errorMessage}`, 'Close', { duration: 5000 });
              this.loading = false;
            }
          });
        },
        error: (error) => {
          console.error('Error calculating salary:', error);
          const errorMessage = error.error?.message || 'Unable to calculate salary. Please verify the information.';
          this.snackBar.open(`❌ ${errorMessage}`, 'Close', { duration: 5000 });
          this.loading = false;
        }
      });
    } else {
      this.snackBar.open('Please fill all required fields correctly', 'Close', { duration: 3000 });
    }
  }

  processPayroll(record: PayrollRecord): void {
    // TODO: Implement payroll processing logic
    this.snackBar.open(`Processing payroll for ${record.employeeName}`, 'Close', { duration: 3000 });
    record.status = 'processed';
    record.processedDate = new Date();
  }

  viewPayslip(record: PayrollRecord): void {
    const currentDate = new Date();
    this.payrollService.getPayslip(record.employeeId, currentDate.getFullYear(), currentDate.getMonth() + 1).subscribe({
      next: (payslip) => {
        console.log('Payslip loaded successfully:', payslip);
        this.snackBar.open(`Payslip loaded for ${record.employeeName}`, 'Close', { duration: 3000 });
        // TODO: Open payslip dialog or navigate to payslip view
      },
      error: (error) => {
        console.error('Error loading payslip:', error);
        const errorMessage = error.error?.message || 'Error loading payslip. Please try again.';
        this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
      }
    });
  }

  calculatePayroll(): void {
    if (this.calculateForm.valid) {
      this.loading = true;
      const request: PayrollCalculateRequest = this.calculateForm.value;
      
      console.log('Calculating payroll with request:', request);
      
      this.payrollService.calculateSalary(request).subscribe({
        next: (response) => {
          console.log('Salary calculated successfully:', response);
          this.snackBar.open('Salary calculated successfully!', 'Close', { duration: 3000 });
          this.loading = false;
        },
        error: (error) => {
          console.error('Error calculating salary:', error);
          const errorMessage = error.error?.message || 'Error calculating salary. Please try again.';
          this.snackBar.open(errorMessage, 'Close', { duration: 5000 });
          this.loading = false;
        }
      });
    } else {
      this.snackBar.open('Please fill all required fields correctly', 'Close', { duration: 3000 });
    }
  }

  getStatusColor(status: string): string {
    switch (status?.toLowerCase()) {
      case 'processed':
        return 'primary';
      case 'pending':
        return 'accent';
      case 'error':
        return 'warn';
      default:
        return '';
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  }

  getGrossPay(record: PayrollRecord): number {
    return record.baseSalary + record.overtime;
  }

  generatePayroll(): void {
    if (this.payrollForm.valid) {
      this.loading = true;
      const formValue = this.payrollForm.value;
      
      const request: PayrollCalculateRequest = {
        month: formValue.month.getMonth() + 1,
        year: formValue.month.getFullYear(),
        employeeId: formValue.employeeId || 1,
        basicSalary: formValue.basicSalary || 50000,
        workingDays: formValue.workingDays || 22,
        hra: formValue.hra || 0,
        da: formValue.da || 0,
        totalLeaves: formValue.totalLeaves || 0,
        presentDays: formValue.presentDays || 22
      };

      console.log('Generating payroll with request:', request);
      
      this.payrollService.generateMonthlyPayroll(request).subscribe({
        next: (response) => {
          console.log('Payroll generated successfully:', response);
          this.snackBar.open('✅ Monthly payroll generated successfully', 'Close', { 
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadPayrollData(); // Reload real data
          this.loading = false;
        },
        error: (error) => {
          console.error('Error generating payroll:', error);
          const errorMessage = error.error?.message || 'Unable to generate payroll. Please try again.';
          this.snackBar.open(`❌ ${errorMessage}`, 'Close', { duration: 5000 });
          this.loading = false;
        }
      });
    }
  }

  previewCalculation(): void {
    if (this.calculateForm.valid) {
      this.loading = true;
      const request: PayrollCalculateRequest = this.calculateForm.value;
      
      console.log('Previewing calculation with request:', request);
      
      this.payrollService.calculateSalary(request).subscribe({
        next: (response) => {
          console.log('Calculation preview:', response);
          const message = `💰 Salary Preview:\n• Gross: ₹${response.grossSalary || 'N/A'}\n• Deductions: ₹${response.deductions || 'N/A'}\n• Net Pay: ₹${response.netSalary}`;
          this.snackBar.open(message, 'Close', { 
            duration: 8000,
            panelClass: ['info-snackbar']
          });
          this.loading = false;
        },
        error: (error) => {
          console.error('Error previewing calculation:', error);
          const errorMessage = error.error?.message || 'Unable to preview calculation. Please verify the information.';
          this.snackBar.open(`❌ ${errorMessage}`, 'Close', { duration: 5000 });
          this.loading = false;
        }
      });
    } else {
      this.snackBar.open('⚠️ Please complete all required fields', 'Close', { duration: 3000 });
    }
  }

  exportPayroll(): void {
    this.snackBar.open('📊 Export functionality will be available soon', 'Close', { duration: 3000 });
  }
}
