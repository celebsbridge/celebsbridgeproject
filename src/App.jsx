import { Routes, Route } from 'react-router-dom'
import Layout from './Layout'
import Home from './pages/Home'
import Browse from './pages/Browse'
import CelebrityProfile from './pages/CelebrityProfile'
import Request from './pages/Request'
import Bookings from './pages/Bookings'
import Dashboard from './pages/Dashboard'
import AdminDashboard from './pages/AdminDashboard'
import AdminCelebrities from './pages/AdminCelebrities'
import AdminRequests from './pages/AdminRequests'
import AdminUsers from './pages/AdminUsers'
import { useAuth } from './contexts/AuthContext'

// A simple Protected Route component
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div>Loading...</div> // Or a spinner component
  }

  if (!user || (adminOnly && !user.is_admin)) {
    // Redirect them to the home page, but save the current location they were
    // trying to go to.
    return <Home /> // Or a dedicated "Access Denied" page
  }

  return children
}

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/browse" element={<Browse />} />
        <Route path="/celebrity/:id" element={<CelebrityProfile />} />
        
        {/* User Protected Routes */}
        <Route path="/request" element={<ProtectedRoute><Request /></ProtectedRoute>} />
        <Route path="/bookings" element={<ProtectedRoute><Bookings /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

        {/* Admin Protected Routes */}
        <Route path="/admin" element={<ProtectedRoute adminOnly={true}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/celebrities" element={<ProtectedRoute adminOnly={true}><AdminCelebrities /></ProtectedRoute>} />
        <Route path="/admin/requests" element={<ProtectedRoute adminOnly={true}><AdminRequests /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute adminOnly={true}><AdminUsers /></ProtectedRoute>} />

      </Routes>
    </Layout>
  )
}

export default App