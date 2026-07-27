/** @format */

import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./dashboard/context/AuthContext";
import ProtectedRoute from "./dashboard/components/ProtectedRoute";
import DashboardLayout from "./dashboard/components/DashboardLayout";
import Login from "./dashboard/pages/Login";
import DashboardHome from "./dashboard/pages/DashboardHome";
import Bookings from "./dashboard/pages/Bookings";
import Users from "./dashboard/pages/Users";
import Hotels from "./dashboard/pages/Hotels";
import Packages from "./dashboard/pages/Packages";
import ReligiousGuide from "./dashboard/pages/ReligiousGuide";
import AdminProfile from "./dashboard/pages/Adminprofile";
import Countries from "./dashboard/pages/Settings/Countries";
import Cities from "./dashboard/pages/Settings/Cities";
import Trips from "./dashboard/pages/Trips";
import TransportServices from "./dashboard/pages/TransportServices";
import Reviews from "./dashboard/pages/Reviews";
import AdminSupport from "./dashboard/pages/AdminSupport";
import NetworkMonitor from "./dashboard/pages/NetworkMonitor";
import Resolution from "./dashboard/pages/Resolution";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
        
          <Route
            path="/dashboard"
            element={
                <DashboardLayout />
            }
          >
            <Route index element={<DashboardHome />} />
            <Route path="profile" element={<AdminProfile />} />
            <Route path="bookings" element={<Bookings />} />
            <Route path="countries" element={<Countries />} />
            <Route path="cities" element={<Cities />} />
            <Route path="users" element={<Users />} />
            <Route path="hotels" element={<Hotels />} />
            <Route path="trips" element={<Trips />} />
            <Route path="reviews" element={<Reviews />} />
            <Route path="support" element={<AdminSupport />} />
            <Route path="network-monitor" element={<NetworkMonitor />} />
            <Route path="resolution" element={<Resolution />} />
            <Route path="transport-services" element={<TransportServices />} />
            <Route path="packages" element={<Packages />} />
            <Route path="religious-guide" element={<ReligiousGuide />} />
            <Route path="*" element={<DashboardHome />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;