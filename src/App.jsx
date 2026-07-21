import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './auth/AuthContext';
import { ThemeProvider } from './theme/ThemeContext';
import { ProtectedRoute, RoleRoute } from './auth/Routes';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Toaster } from 'react-hot-toast';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Leaderboard } from './pages/common/Leaderboard';

const queryClient = new QueryClient();

// Admin Pages
import { Dashboard } from './pages/admin/Dashboard';
import { StudentList } from './pages/admin/StudentList';
import { AdminAnnouncements } from './pages/admin/AdminAnnouncements';
import { AdminLeaveApprovals } from './pages/admin/AdminLeaveApprovals';
import { AdminStaffList } from './pages/admin/AdminStaffList';

// Student Pages
import { MyProfile } from './pages/student/MyProfile';
import { ChangePassword } from './pages/student/ChangePassword';
import { MyMarks } from './pages/student/MyMarks';
import { MyAttendance } from './pages/student/MyAttendance';
import { StudentAnnouncements } from './pages/student/StudentAnnouncements';
import { StudentLeaveRequest } from './pages/student/StudentLeaveRequest';
import { StudentAssessments } from './pages/student/StudentAssessments';

// Staff Pages
import { StaffDashboard } from './pages/staff/StaffDashboard';
import { StaffAssessments } from './pages/staff/StaffAssessments';
import { StaffLeaveRequest } from './pages/staff/StaffLeaveRequest';
import { StaffLeaveApprovals } from './pages/staff/StaffLeaveApprovals';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Protected Routes inside Layout */}
            <Route element={<ProtectedRoute />}>
              <Route element={<Layout />}>
                {/* Common Routes */}
                <Route path="/leaderboard" element={<Leaderboard />} />

                {/* Admin Routes */}
                <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
                  <Route path="/admin" element={<Dashboard />} />
                  <Route path="/admin/staff" element={<AdminStaffList />} />
                  <Route path="/admin/announcements" element={<AdminAnnouncements />} />
                  <Route path="/admin/leave" element={<AdminLeaveApprovals />} />
                </Route>

                {/* Admin and Staff Routes */}
                <Route element={<RoleRoute allowedRoles={['ADMIN', 'STAFF']} />}>
                  <Route path="/admin/students" element={<StudentList />} />
                </Route>

                {/* Student Routes */}
                <Route element={<RoleRoute allowedRoles={['STUDENT']} />}>
                  <Route path="/student/profile" element={<MyProfile />} />
                  <Route path="/student/announcements" element={<StudentAnnouncements />} />
                  <Route path="/student/marks" element={<MyMarks />} />
                  <Route path="/student/attendance" element={<MyAttendance />} />
                  <Route path="/student/leave" element={<StudentLeaveRequest />} />
                  <Route path="/student/change-password" element={<ChangePassword />} />
                  <Route path="/student/assessments" element={<StudentAssessments />} />
                </Route>

                {/* Staff Routes */}
                <Route element={<RoleRoute allowedRoles={['STAFF', 'ADMIN']} />}>
                  <Route path="/staff" element={<StaffDashboard />} />
                  <Route path="/staff/assessments" element={<StaffAssessments />} />
                  <Route path="/staff/leave" element={<StaffLeaveRequest />} />
                  <Route path="/staff/leave-approvals" element={<StaffLeaveApprovals />} />
                  <Route path="/staff/announcements" element={<StudentAnnouncements />} />
                </Route>
              </Route>
            </Route>
          </Routes>
        </Router>
        <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      </AuthProvider>
    </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
