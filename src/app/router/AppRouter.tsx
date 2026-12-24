// // src/app/router/AppRouter.tsx
// import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
// import { LogOut, ShieldCheck } from 'lucide-react';
// import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
// import { GuestRoute } from '@/app/router/GuestRoute';
// import { ProtectedRoute } from '@/app/router/ProtectedRoute';
// import { LoginPage } from '@/features/auth/pages/LoginPage';
// import { RegisterPage } from '@/features/auth/pages/RegisterPage';
// import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
// import { VerifyOTPPage } from '@/features/auth/pages/VerifyOTPPage';
// import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
// import { useCurrentUser } from '@/features/auth/hooks/useCurrentUser';
// import { useLogout } from '@/features/auth/hooks/useLogout';
// import { useToast } from '@/app/providers/AppProviders';

// function AuthenticatedShellPlaceholder() {
//   const { data: user } = useCurrentUser();
//   const logoutMutation = useLogout();
//   const { pushToast } = useToast();

//   const handleLogout = async () => {
//     await logoutMutation.mutateAsync();
//     pushToast('info', 'Signed out.');
//   };

//   return (
//     <div className="min-h-screen bg-slate-50 p-6 sm:p-10">
//       <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
//         <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
//           <div className="flex items-center gap-2.5">
//             <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
//             <div>
//               <h1 className="text-lg font-semibold text-slate-900">Authenticated Workspace</h1>
//               <p className="text-xs text-slate-500">
//                 Signed in as {user?.fullName ?? 'User'} ({user?.email ?? ''})
//               </p>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={handleLogout}
//             disabled={logoutMutation.isPending}
//             className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
//           >
//             <LogOut className="h-4 w-4" aria-hidden="true" />
//             <span>{logoutMutation.isPending ? 'Signing out...' : 'Sign out'}</span>
//           </button>
//         </div>
//         <p className="mt-4 text-sm text-slate-600">
//           Authentication session active. Business modules (Company Management, Customer Management)
//           can attach here once implemented.
//         </p>
//       </div>
//     </div>
//   );
// }

// export function AppRouter() {
//   return (
//     <BrowserRouter>
//       <Routes>
//         <Route path="/" element={<Navigate to={AUTH_ROUTES.login} replace />} />

//         <Route
//           path={AUTH_ROUTES.login}
//           element={
//             <GuestRoute>
//               <LoginPage />
//             </GuestRoute>
//           }
//         />
//         <Route
//           path={AUTH_ROUTES.register}
//           element={
//             <GuestRoute>
//               <RegisterPage />
//             </GuestRoute>
//           }
//         />
//         <Route
//           path={AUTH_ROUTES.forgotPassword}
//           element={
//             <GuestRoute>
//               <ForgotPasswordPage />
//             </GuestRoute>
//           }
//         />
//         <Route path={AUTH_ROUTES.verifyOtp} element={<VerifyOTPPage />} />
//         <Route path={AUTH_ROUTES.resetPassword} element={<ResetPasswordPage />} />

//         <Route
//           path={AUTH_ROUTES.dashboard}
//           element={
//             <ProtectedRoute>
//               <AuthenticatedShellPlaceholder />
//             </ProtectedRoute>
//           }
//         />

//         <Route path="*" element={<Navigate to={AUTH_ROUTES.login} replace />} />
//       </Routes>
//     </BrowserRouter>
//   );
// }



// src/app/router/AppRouter.tsx
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AUTH_ROUTES } from '@/features/auth/constants/auth.constants';
import { GuestRoute } from '@/app/router/GuestRoute';
import { ProtectedRoute } from '@/app/router/ProtectedRoute';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';
import { VerifyOTPPage } from '@/features/auth/pages/VerifyOTPPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import {
  DASHBOARD_NAV_ITEMS,
  DASHBOARD_ROUTES,
} from '@/features/dashboard/constants/dashboard.constants';
import { DashboardLayout } from '@/features/dashboard/components/DashboardLayout';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { ModulePlaceholderPage } from '@/features/dashboard/pages/ModulePlaceholderPage';
import { CompanyListPage } from '@/features/companies/pages/CompanyListPage';
import { CreateCompanyPage } from '@/features/companies/pages/CreateCompanyPage';
import { CompanyDetailsPage } from '@/features/companies/pages/CompanyDetailsPage';
import { EditCompanyPage } from '@/features/companies/pages/EditCompanyPage';
import { CustomerListPage } from '@/features/customers/pages/CustomerListPage';
import { CreateCustomerPage } from '@/features/customers/pages/CreateCustomerPage';
import { CustomerDetailsPage } from '@/features/customers/pages/CustomerDetailsPage';
import { EditCustomerPage } from '@/features/customers/pages/EditCustomerPage';
import { PaymentListPage } from '@/features/payments/pages/PaymentListPage';
import { RecordPaymentPage } from '@/features/payments/pages/RecordPaymentPage';
import { PaymentDetailsPage } from '@/features/payments/pages/PaymentDetailsPage';
import { PaymentReceiptPage } from '@/features/payments/pages/PaymentReceiptPage';
import { LedgerPage } from '@/features/ledger/pages/LedgerPage';
import { CustomerLedgerPage } from '@/features/ledger/pages/CustomerLedgerPage';
import { OutstandingDashboardPage } from '@/features/outstanding/pages/OutstandingDashboardPage';
import { OutstandingInvoicesPage } from '@/features/outstanding/pages/OutstandingInvoicesPage';
import { OutstandingCustomersPage } from '@/features/outstanding/pages/OutstandingCustomersPage';
import { CustomerOutstandingPage } from '@/features/outstanding/pages/CustomerOutstandingPage';
import { CompanyOutstandingPage } from '@/features/outstanding/pages/CompanyOutstandingPage';
import { ReportsDashboardPage } from '@/features/reports/pages/ReportsDashboardPage';
import { CompanyReportPage, CustomerReportPage, InvoiceReportPage, PaymentReportPage, ReceivablesReportPage, SalesReportPage, TaxReportPage } from '@/features/reports/pages/SalesReportPage';
// import { ProtectedPermissionRoute } from '@/features/users/components/PermissionGuard';
// import { EditUserPage } from '@/features/users/pages/EditUserPage';
// import { UserDetailsPage } from '@/features/users/pages/UserDetailsPage';
// import { CreateUserPage } from '@/features/users/pages/CreateUserPage';
// import { UsersPage } from '@/features/users/pages/UsersPage';

function ProtectedDashboardShell() {
  return (
    <ProtectedRoute>
      <DashboardLayout>
        <Outlet />
      </DashboardLayout>
    </ProtectedRoute>
  );
}

export function AppRouter() {
  const upcomingModules = DASHBOARD_NAV_ITEMS.filter((item) => !item.implemented);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Navigate to={AUTH_ROUTES.login} replace />} />

        {/* Guest Authentication Routes */}
        <Route
          path={AUTH_ROUTES.login}
          element={
            <GuestRoute>
              <LoginPage />
            </GuestRoute>
          }
        />
        <Route
          path={AUTH_ROUTES.register}
          element={
            <GuestRoute>
              <RegisterPage />
            </GuestRoute>
          }
        />
        <Route
          path={AUTH_ROUTES.forgotPassword}
          element={
            <GuestRoute>
              <ForgotPasswordPage />
            </GuestRoute>
          }
        />
        <Route path={AUTH_ROUTES.verifyOtp} element={<VerifyOTPPage />} />
        <Route path={AUTH_ROUTES.resetPassword} element={<ResetPasswordPage />} />

        {/* Protected Workspace Routes */}
        <Route path={DASHBOARD_ROUTES.root} element={<ProtectedDashboardShell />}>
          <Route index element={<DashboardPage />} />
          <Route path="companies" element={<CompanyListPage />} />
          <Route path="companies/new" element={<CreateCompanyPage />} />
          <Route path="companies/:companyId" element={<CompanyDetailsPage />} />
          <Route path="companies/:companyId/edit" element={<EditCompanyPage />} />
          <Route path="customers" element={<CustomerListPage />} />
          <Route path="customers/new" element={<CreateCustomerPage />} />
          <Route path="customers/:customerId" element={<CustomerDetailsPage />} />
          <Route path="customers/:customerId/edit" element={<EditCustomerPage/>} />
          <Route path="/dashboard/payments" element={<PaymentListPage />} />
          <Route path="/dashboard/payments/new" element={<RecordPaymentPage />} />
          <Route path="/dashboard/payments/:paymentId" element={<PaymentDetailsPage />} />
          <Route path="/dashboard/payments/:paymentId/receipt" element={<PaymentReceiptPage />} />
          <Route path="/dashboard/ledger" element={<LedgerPage />} />
          <Route path="/dashboard/ledger/:customerCompanyAccountId" element={<CustomerLedgerPage />} />
          <Route path="/dashboard/outstanding-dues" element={<OutstandingDashboardPage />} />
          <Route path="/dashboard/outstanding/invoices" element={<OutstandingInvoicesPage />} />
          <Route path="/dashboard/outstanding/customers" element={<OutstandingCustomersPage />} />
          <Route
               path="/dashboard/outstanding/customers/:customerCompanyAccountId"
               element={<CustomerOutstandingPage />}
          />
          <Route path="/dashboard/outstanding/companies/:companyId" element={<CompanyOutstandingPage />} />
          <Route path="/dashboard/reports" element={<ReportsDashboardPage />} />
          <Route path="/dashboard/reports/sales" element={<SalesReportPage />} />
          <Route path="/dashboard/reports/payments" element={<PaymentReportPage />} />
          <Route path="/dashboard/reports/receivables" element={<ReceivablesReportPage />} />
          <Route path="/dashboard/reports/companies" element={<CompanyReportPage />} />
          <Route path="/dashboard/reports/customers" element={<CustomerReportPage />} />
          <Route path="/dashboard/reports/invoices" element={<InvoiceReportPage />} />
          <Route path="/dashboard/reports/tax" element={<TaxReportPage />} />
          {/* <Route
                path="/dashboard/users"
                element={
                  <ProtectedPermissionRoute user={currentUser} isAuthenticated={isAuthenticated} requiredPermission="users.view">
                    <UsersPage />
                  </ProtectedPermissionRoute>
                }
              />
          <Route
            path="/dashboard/users/new"
            element={
              <ProtectedPermissionRoute user={currentUser} isAuthenticated={isAuthenticated} requiredPermission="users.create">
                <CreateUserPage />
              </ProtectedPermissionRoute>
            }
          />
          <Route
            path="/dashboard/users/:userId"
            element={
              <ProtectedPermissionRoute user={useCurrentUser} isAuthenticated={isAuthenticated} requiredPermission="users.view">
                <UserDetailsPage />
              </ProtectedPermissionRoute>
            }
          />
          <Route
            path="/dashboard/users/:userId/edit"
            element={
              <ProtectedPermissionRoute user={currentUser} isAuthenticated={isAuthenticated} requiredPermission="users.edit">
                <EditUserPage />
              </ProtectedPermissionRoute>
            }
          /> */}
          {upcomingModules.map((mod) => (
            <Route
              key={mod.id}
              path={mod.path.replace(`${DASHBOARD_ROUTES.root}/`, '')}
              element={
                <ModulePlaceholderPage title={mod.label} description={mod.description} />
              }
            />
          ))}
        </Route>

        <Route path="*" element={<Navigate to={AUTH_ROUTES.login} replace />} />
      </Routes>
    </BrowserRouter>
  );
}