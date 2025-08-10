import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Users, 
  Star, 
  DollarSign, 
  Calendar,
  Clock,
  CheckCircle
} from "lucide-react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function AdminDashboardPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalCelebrities: 0,
    totalBookings: 0,
    totalRevenue: 0,
    totalUsers: 0,
    pendingRequests: 0,
    completedRequests: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (profile && !profile.is_admin) {
      navigate('/');
    }
    if (profile && profile.is_admin) {
      loadAdminData();
    }
  }, [profile, navigate]);

  const loadAdminData = async () => {
    try {
      // Load stats
      const [
        { data: celebrities, error: celebError }, 
        { data: bookings, error: bookingError },
        { data: users, error: userError }
      ] = await Promise.all([
        supabase.from('celebrities').select('id', { count: 'exact' }),
        supabase.from('bookings').select('*', { count: 'exact' }).order('created_at', { ascending: false }),
        supabase.from('users').select('id', { count: 'exact' })
      ]);

      if (celebError || bookingError || userError) {
        throw new Error(celebError?.message || bookingError?.message || userError?.message);
      }

      const totalRevenue = bookings.reduce((sum, booking) => sum + booking.price, 0);
      const pendingRequests = bookings.filter(b => b.status === "pending").length;
      const completedRequests = bookings.filter(b => b.status === "completed").length;

      setStats({
        totalCelebrities: celebrities.length,
        totalBookings: bookings.length,
        totalRevenue,
        totalUsers: users.length,
        pendingRequests,
        completedRequests
      });

      setRecentBookings(bookings.slice(0, 5));
    } catch (error) {
      console.error("Error loading admin data:", error);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Admin 
            <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent"> Dashboard</span>
          </h1>
          <p className="text-xl text-gray-600">Platform overview and management</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12"
        >
          <Card className="bg-gradient-to-br from-blue-400 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 font-medium">Total Users</p>
                  <p className="text-3xl font-bold">{stats.totalUsers}</p>
                </div>
                <Users className="w-8 h-8 text-blue-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 font-medium">Total Celebrities</p>
                  <p className="text-3xl font-bold">{stats.totalCelebrities}</p>
                </div>
                <Star className="w-8 h-8 text-yellow-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-400 to-green-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 font-medium">Total Revenue</p>
                  <p className="text-3xl font-bold">${stats.totalRevenue.toFixed(2)}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-400 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 font-medium">Total Bookings</p>
                  <p className="text-3xl font-bold">{stats.totalBookings}</p>
                </div>
                <Calendar className="w-8 h-8 text-purple-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-orange-400 to-orange-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 font-medium">Pending Requests</p>
                  <p className="text-3xl font-bold">{stats.pendingRequests}</p>
                </div>
                <Clock className="w-8 h-8 text-orange-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-teal-400 to-teal-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-teal-100 font-medium">Completed</p>
                  <p className="text-3xl font-bold">{stats.completedRequests}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-teal-100" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="shadow-xl border-0">
            <CardHeader>
              <CardTitle className="text-2xl font-bold">Recent Bookings</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100">
                      <th className="text-left py-3 font-semibold text-gray-900">Celebrity</th>
                      <th className="text-left py-3 font-semibold text-gray-900">Customer</th>
                      <th className="text-left py-3 font-semibold text-gray-900">Status</th>
                      <th className="text-left py-3 font-semibold text-gray-900">Amount</th>
                      <th className="text-left py-3 font-semibold text-gray-900">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentBookings.map((booking) => (
                      <tr key={booking.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-4 font-medium">{booking.celebrity_name}</td>
                        <td className="py-4 text-gray-600">{booking.user_email}</td>
                        <td className="py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            booking.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                            booking.status === "approved" ? "bg-blue-100 text-blue-800" :
                            booking.status === "completed" ? "bg-green-100 text-green-800" :
                            "bg-red-100 text-red-800"
                          }`}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-4 font-semibold">${booking.price}</td>
                        <td className="py-4 text-gray-600">
                          {new Date(booking.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}