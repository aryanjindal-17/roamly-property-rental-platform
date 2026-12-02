import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import { Login, Register } from './pages/AuthPages';
import ListingForm from './pages/ListingForm';
import ListingDetails from './pages/ListingDetails';
import SavedStays from './pages/SavedStays';
import Trips from './pages/Trips';
import HostDashboard from './pages/HostDashboard';

function Layout() {
  return <AuthProvider><BrowserRouter><Navbar /><Routes>
    <Route path="/" element={<Home />} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/stays/:id" element={<ListingDetails />} />
    <Route path="/host/new" element={<ProtectedRoute><ListingForm /></ProtectedRoute>} />
    <Route path="/host/listings/:id/edit" element={<ProtectedRoute><ListingForm /></ProtectedRoute>} />
    <Route path="/host" element={<ProtectedRoute><HostDashboard /></ProtectedRoute>} />
    <Route path="/saved" element={<ProtectedRoute><SavedStays /></ProtectedRoute>} />
    <Route path="/trips" element={<ProtectedRoute><Trips /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><footer className="site-footer"><div className="container footer-inner"><span className="footer-brand">roamly</span><span>Find stays that fit the way you travel.</span><span>Made for curious travellers.</span></div></footer></BrowserRouter></AuthProvider>;
}

export default function App() { return <Layout />; }
