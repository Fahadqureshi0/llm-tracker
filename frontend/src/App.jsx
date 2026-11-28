import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./AuthContext";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import ResetPassword from "./pages/ResetPassword";
import Dashboard from "./pages/Dashboard";
import Playground from "./pages/Playground";
import Benchmark from "./pages/Benchmark";
import Calls from "./pages/Calls";
import ApiKeys from "./pages/ApiKeys";
import Profile from "./pages/Profile";

// Pages that need a logged-in user. Not logged in -> go to /login.
function PrivateRoutes() {
  const { session, loading } = useAuth();

  if (loading) return <div className="p-10 text-muted">Loading...</div>;
  if (!session) return <Navigate to="/login" replace />;

  return <Layout />;
}

// Login page. Already logged in -> go to the dashboard.
function PublicLogin() {
  const { session, loading } = useAuth();

  if (loading) return null;
  if (session) return <Navigate to="/" replace />;

  return <Login />;
}

export default function App() {
  return (
    <Routes>
      {/* open pages */}
      <Route path="/login" element={<PublicLogin />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* pages inside the sidebar layout, login required */}
      <Route element={<PrivateRoutes />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/playground" element={<Playground />} />
        <Route path="/benchmark" element={<Benchmark />} />
        <Route path="/calls" element={<Calls />} />
        <Route path="/keys" element={<ApiKeys />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      {/* any unknown address */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}