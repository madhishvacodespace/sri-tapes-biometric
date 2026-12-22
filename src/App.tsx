import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { ToastContainer } from './components/Toast';
import { AdminLogin } from './pages/AdminLogin';
import { Dashboard } from './pages/Dashboard';
import { EmployeeManagement } from './pages/EmployeeManagement';
import { EmployeeAttendanceDetails } from './pages/EmployeeAttendanceDetails';
import { BiometricDeviceManagement } from './pages/BiometricDeviceManagement';
import { AttendanceManagement } from './pages/AttendanceManagement';
import { ShiftManagement } from './pages/ShiftManagement';
import { LeaveManagement } from './pages/LeaveManagement';
import { DepartmentManagement } from './pages/DepartmentManagement';
import { ReportsAnalytics } from './pages/ReportsAnalytics';
import { Notifications } from './pages/Notifications';
import { AuditAndAgent } from './pages/AuditAndAgent';
import { Settings } from './pages/Settings';

function AppRoutes() {
  const { currentPage } = useApp();

  if (currentPage === 'login') {
    return (
      <>
        <AdminLogin />
        <ToastContainer />
      </>
    );
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'employees':
        return <EmployeeManagement />;
      case 'employee-details':
        return <EmployeeAttendanceDetails />;
      case 'biometric-devices':
        return <BiometricDeviceManagement />;
      case 'attendance':
        return <AttendanceManagement />;
      case 'shifts':
        return <ShiftManagement />;
      case 'leaves':
        return <LeaveManagement />;
      case 'departments':
        return <DepartmentManagement />;
      case 'reports':
        return <ReportsAnalytics />;
      case 'notifications':
        return <Notifications />;
      case 'audit':
        return <AuditAndAgent />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Layout>
      {renderPage()}
      <ToastContainer />
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppRoutes />
    </AppProvider>
  );
}
