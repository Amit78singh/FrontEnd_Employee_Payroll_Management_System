export interface Employee {
  employeeId: number;
  fullName: string;
  email: string;
  phone?: string;
  gender?: string;
  joinDate?: string;
  departmentId?: number;
  departmentName?: string;
  roleId?: number;
  roleName?: string;
  salary?: number;
  isActive: boolean;
  // Legacy fields for backward compatibility
  id?: number;
  firstName?: string;
  lastName?: string;
  dateOfBirth?: string;
  hireDate?: string;
  position?: string;
}

export interface EmployeeCreateDto {
  fullName: string;
  email: string;
  phone?: string;
  gender?: string;
  joinDate: string;
  departmentId?: number;
  roleId?: number;
  salary?: number;
  isActive?: boolean;
}

export interface EmployeeUpdateDto {
  fullName?: string;
  phone?: string;
  gender?: string;
  joinDate?: string;
  departmentId?: number;
  roleId?: number;
  salary?: number;
  isActive?: boolean;
}
