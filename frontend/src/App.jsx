import { Suspense, lazy } from "react";
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from "react-router-dom";

import { useGetMeQuery } from "./api/authApi";
import { PageLoader, TopRouteProgress } from "./components/PageLoader";

const Login = lazy(() => import("./pages/Login"));
const Register = lazy(() => import("./pages/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard"));

function ProtectedRoute({ children }) {
  const { data, isLoading, isFetching, isError } = useGetMeQuery();

  if (isLoading || isFetching) {
    return (
      <PageLoader
        label="Checking your session..."
        sublabel="Taking you to your workspace"
      />
    );
  }

  if (isError || !data) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppRoutes() {
  const location = useLocation();

  return (
    <>
      <TopRouteProgress routeKey={location.pathname} />
      <Suspense fallback={<PageLoader label="Loading page..." />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
