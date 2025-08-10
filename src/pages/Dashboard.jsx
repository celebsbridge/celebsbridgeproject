import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Star, 
  DollarSign, 
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  Play,
  Plus
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function DashboardPage() {
  const { user, login } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({
    totalBookings: 0,
    totalSpent: 0,
    completedBookings: 0,
    pendingBookings: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      login({ provider: 'google' });
      return;
    }
    loadUserData();
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      
      const userBookings = data || [];
      setBookings(userBookings);
      
      // Calculate stats
      const totalSpent = userBookings.reduce((sum, booking) => sum + booking.price, 0);
      const completedBookings = userBookings.filter(b => b.status === "completed").length;
      const pendingBookings = userBookings.filter(b => b.status === "pending").length;

      setStats({
        totalBookings: userBookings.length,
        totalSpent,
        completedBookings,
        pendingBookings
      });
    } catch (error) {
      console.error('Error loading user data:', error);
    }
    setIsLoading(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const recentBookings = bookings.slice(0, 3);

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            Welcome back, 
            <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent">
              {" " + (user?.user_metadata?.full_name?.split(' ')[0] || user?.email?.split('@')[0] || 'Friend')}
            </span>
          </h1>
          <p className="text-xl text-gray-600">Here's what's happening with your celebrity connections</p>
        </motion.div>

        {/* Stats Cards */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12"
        >
          <Card className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-yellow-100 font-medium">Total Bookings</p>
                  <p className="text-3xl font-bold">{stats.totalBookings}</p>
                </div>
                <Star className="w-8 h-8 text-yellow-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-400 to-green-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 font-medium">Total Spent</p>
                  <p className="text-3xl font-bold">${stats.totalSpent}</p>
                </div>
                <DollarSign className="w-8 h-8 text-green-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-400 to-blue-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 font-medium">Completed</p>
                  <p className="text-3xl font-bold">{stats.completedBookings}</p>
                </div>
                <CheckCircle className="w-8 h-8 text-blue-100" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-400 to-purple-600 text-white border-0 shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-purple-100 font-medium">Pending</p>
                  <p className="text-3xl font-bold">{stats.pendingBookings}</p>
                </div>
                <Clock className="w-8 h-8 text-purple-100" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Recent Bookings */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="shadow-xl border-0">
              <CardHeader className="border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-bold">Recent Bookings</CardTitle>
                  <Link to="/bookings">
                    <Button variant="outline" className="rounded-full">
                      View All
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {recentBookings.length > 0 ? (
                  <div className="divide-y divide-gray-100">
                    {recentBookings.map((booking, index) => (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + index * 0.1 }}
                        className="p-6 hover:bg-gray-50 transition-colors duration-200"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h3 className="font-bold text-lg">{booking.celebrity_name}</h3>
                            <p className="text-gray-600">For {booking.recipient_name} • {booking.occasion}</p>
                          </div>
                          <div className="text-right">
                            <Badge 
                              className={
                                booking.status === "completed" ? "bg-green-100 text-green-800" :
                                booking.status === "pending" ? "bg-yellow-100 text-yellow-800" :
                                booking.status === "approved" ? "bg-blue-100 text-blue-800" :
                                "bg-red-100 text-red-800"
                              }
                            >
                              {booking.status}
                            </Badge>
                            <p className="font-bold text-lg mt-1">${booking.price}</p>
                          </div>
                        </div>
                        
                        <p className="text-gray-700 text-sm mb-3">
                          "{booking.message.length > 100 ? booking.message.substring(0, 100) + '...' : booking.message}"
                        </p>
                        
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>Ordered {format(new Date(booking.created_at), "MMM d, yyyy")}</span>
                          {booking.status === "completed" && booking.delivery_video && (
                            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white rounded-full">
                              <Play className="w-4 h-4 mr-1" />
                              Watch
                            </Button>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No bookings yet</h3>
                    <p className="text-gray-600 mb-6">Start connecting with your favorite celebrities!</p>
                    <Link to="/browse">
                      <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-full">
                        <Plus className="w-4 h-4 mr-2" />
                        Browse Celebrities
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Quick Actions & Profile */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-1 space-y-6"
          >
            {/* Quick Actions */}
            <Card className="shadow-xl border-0">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Link to="/browse">
                  <Button className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-xl py-3">
                    <Plus className="w-5 h-5 mr-2" />
                    Request New Shoutout
                  </Button>
                </Link>
                
                <Link to="/bookings">
                  <Button variant="outline" className="w-full rounded-xl py-3">
                    <Calendar className="w-5 h-5 mr-2" />
                    View All Bookings
                  </Button>
                </Link>
              </CardContent>
            </Card>

            {/* Profile Summary */}
            <Card className="shadow-xl border-0">
              <CardHeader>
                <CardTitle className="text-xl font-bold">Your Profile</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-16 h-16 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold text-xl">
                    {user?.user_metadata?.full_name?.charAt(0) || user?.email?.charAt(0) || 'U'}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{user?.user_metadata?.full_name || 'User'}</h3>
                    <p className="text-gray-600 text-sm">{user?.email}</p>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium">Member since</span>
                    <span className="font-semibold">
                      {user?.created_at ? format(new Date(user.created_at), "MMM yyyy") : "2024"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Trending */}
            <Card className="shadow-xl border-0 bg-gradient-to-br from-purple-50 to-pink-50">
              <CardHeader>
                <CardTitle className="text-xl font-bold flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                  Trending Now
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 text-sm mb-4">
                  Discover the most popular celebrities this week and join the excitement!
                </p>
                <Link to="/browse">
                  <Button variant="outline" className="w-full rounded-xl border-purple-200 text-purple-700 hover:bg-purple-50">
                    Explore Trending
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
}