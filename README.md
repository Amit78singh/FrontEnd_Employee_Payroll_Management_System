<div align="center">
  <h1>✨ Employee Payroll Portal</h1>
  <p>
    <strong>Modern Angular 18 Frontend for Employee Payroll Management System</strong>
  </p>
  
  [![Angular](https://img.shields.io/badge/Angular-18-DD0031?logo=angular)](https://angular.io/)
  [![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript)](https://www.typescriptlang.org/)
  [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

  <p>
    <a href="#getting-started">Get Started</a> •
    <a href="#features">Features</a> •
    <a href="#development">Development</a> •
    <a href="../README.md">Back to Main</a>
  </p>
</div>

## 🌟 Features

### 👤 User Experience
- **Responsive Design**: Works on all devices
- **Role-Based UI**: Dynamic UI based on user roles
- **Dark/Light Mode**: Built-in theme support
- **Accessibility**: WCAG 2.1 compliant
- **Internationalization**: Multi-language support ready

### 📊 Core Modules
- **Dashboard**: Real-time analytics and quick actions
- **Employee Directory**: Manage employee profiles and details
- **Attendance Tracker**: Mark and monitor attendance
- **Leave Management**: Request and approve leaves
- **Payroll System**: Process and track payments
- **Reports**: Generate and export reports

## 🛠️ Technology Stack

| Technology | Purpose |
|------------|---------|
| Angular 18 | Frontend Framework |
| TypeScript | Type-safe JavaScript |
| RxJS | Reactive programming |
| Angular Material | UI Component Library |
| SCSS | Styling with variables and mixins |
| Angular Flex Layout | Responsive layouts |
| NgRx (Optional) | State management |
| Jest | Unit testing |
| Cypress | E2E testing |

## 📁 Project Structure

```
src/
├── app/
│   ├── core/              # Core module (singleton services)
│   ├── shared/            # Shared components/directives/pipes
│   ├── features/          # Feature modules
│   │   ├── auth/          # Authentication
│   │   ├── dashboard/     # Dashboard
│   │   ├── employees/     # Employee management
│   │   ├── attendance/    # Attendance tracking
│   │   ├── leave/         # Leave management
│   │   └── payroll/       # Payroll processing
│   └── app.component.*    # Root component
├── assets/               # Static assets
├── environments/         # Environment configurations
└── styles/               # Global styles
```

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ and npm 9+
- Angular CLI 18+
- Backend API running on `https://localhost:7108`

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/EmployeePayrollAPI.git
   cd EmployeePayrollAPI/FrontEnd_Employe_Payroll/EmployeePayrollApp
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   Update `environment.ts` with your API endpoints:
   ```typescript
   export const environment = {
     production: false,
     apiUrl: 'https://localhost:7108/api'
   };
   ```

4. **Start development server**
   ```bash
   ng serve
   ```
   > 🌐 Application will be available at: http://localhost:4200

## 🧪 Testing

### Unit Tests
```bash
# Run unit tests
ng test

# Run with coverage
ng test --code-coverage
```

### E2E Tests
```bash
# Start the application first
ng serve

# In a new terminal
ng e2e
```

## 🛠 Development

### Code scaffolding
```bash
# Generate a new component
ng generate component components/component-name

# Generate a new service
ng generate service services/service-name

# Generate a new module
ng generate module modules/module-name
```

### Build
```bash
# Development build
ng build

# Production build
ng build --configuration production
```

### Linting
```bash
# Run linter
ng lint

# Fix linting issues
ng lint --fix
```

## 👥 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

## 👋 Get in Touch

- **Amit Singh**  
  📧 [amit.kushwanshi0007@gmail.com](mailto:amit.kushwanshi0007@gmail.com)  
  💼 Full Stack Developer
   ```

## Backend Setup

**IMPORTANT**: This frontend application requires the .NET 8 backend to be running first.

1. Ensure your .NET 8 backend is running on `https://localhost:7108`
2. Verify CORS is configured to allow requests from `http://localhost:5000` (frontend port)
3. Confirm the following API endpoints are available:
   - `POST /api/auth/login`
   - `POST /api/auth/register`
   - `GET /api/employees`
   - `POST /api/employees`
   - `PUT /api/employees/{id}`
   - `DELETE /api/employees/{id}`

## Development

1. **Start the development server**
   ```bash
   npm start
   ```
   or
   ```bash
   ng serve
   ```

2. **Navigate to the application**
   Open your browser and go to `http://localhost:5000`

3. **Login credentials**
   Use the register page to create a new account, or use existing credentials from your backend.

## Build

To build the project for production:

```bash
npm run build
