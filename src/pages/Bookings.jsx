import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Calendar, 
  DollarSign, 
  Star,
  Clock,
  CheckCircle,
  XCircle,
  Play,
  Download
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const { user, login } = useAuth();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      login({ provider: 'google' });
      return;
    }
    loadBookings();
  }, [user]);

  const loadBookings = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
    setIsLoading(false);
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "pending":
        return { 
          color: "bg-yellow-100 text-yellow-800 border-yellow-200", 
          icon: Clock,
          label: "Pending Review" 
        };
      case "approved":
        return { 
          color: "bg-blue-100 text-blue-800 border-blue-200", 
          icon: Star,
          label: "In Progress" 
        };
      case "completed":
        return { 
          color: "bg-green-100 text-green-800 border-green-200", 
          icon: CheckCircle,
          label: "Completed" 
        };
      case "declined":
        return { 
          color: "bg-red-100 text-red-800 border-red-200", 
          icon: XCircle,
          label: "Declined" 
        };
      default:
        return { 
          color: "bg-gray-100 text-gray-800 border-gray-200", 
          icon: Clock,
          label: status 
        };
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your bookings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
            My 
            <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent"> Bookings</span>
          </h1>
          <p className="text-xl text-gray-600">Track your personalized celebrity video requests</p>
        </motion.div>

        {bookings.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Calendar className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No bookings yet</h3>
            <p className="text-gray-600 mb-8">Start by requesting a shoutout from your favorite celebrity</p>
            <Link to="/browse">
              <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-8 py-3 rounded-full text-lg font-semibold">
                Browse Celebrities
              </Button>
            </Link>
          </motion.div>
        ) : (
          <div className="grid gap-6">
            {bookings.map((booking, index) => {
              const statusConfig = getStatusConfig(booking.status);
              const StatusIcon = statusConfig.icon;

              return (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card className="overflow-hidden shadow-lg border-0 hover:shadow-2xl transition-all duration-300">
                    <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-100">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <CardTitle className="text-xl font-bold text-gray-900 mb-2">
                            {booking.celebrity_name}
                          </CardTitle>
                          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                            <span>For: <strong>{booking.recipient_name}</strong></span>
                            <span>Occasion: <strong>{booking.occasion}</strong></span>
                            <span>Ordered: {format(new Date(booking.created_at), "MMM d, yyyy")}</span>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge className={`${statusConfig.color} border font-semibold px-3 py-1`}>
                            <StatusIcon className="w-4 h-4 mr-2" />
                            {statusConfig.label}
                          </Badge>
                          <div className="text-right">
                            <div className="font-bold text-lg text-gray-900">${booking.price}</div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="p-6">
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Your Message</h4>
                          <p className="text-gray-700 bg-gray-50 rounded-lg p-4 text-sm leading-relaxed">
                            "{booking.message}"
                          </p>
                          {booking.instructions && (
                            <div className="mt-4">
                              <h4 className="font-semibold text-gray-900 mb-2">Special Instructions</h4>
                              <p className="text-gray-600 text-sm">
                                {booking.instructions}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center">
                              <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                              <span className="text-gray-700">Expected Delivery</span>
                            </div>
                            <span className="font-semibold">
                              {booking.deadline ? format(new Date(booking.deadline), "MMM d, yyyy") : "Within 7 days"}
                            </span>
                          </div>

                          {booking.status === "completed" && booking.delivery_video && (
                            <div className="space-y-3">
                              <Button className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white rounded-lg">
                                <Play className="w-4 h-4 mr-2" />
                                Watch Video
                              </Button>
                              <Button variant="outline" className="w-full rounded-lg">
                                <Download className="w-4 h-4 mr-2" />
                                Download
                              </Button>
                            </div>
                          )}

                          {booking.status === "pending" && (
                            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                              <div className="flex items-center text-yellow-800 mb-2">
                                <Clock className="w-5 h-5 mr-2" />
                                <span className="font-semibold">Under Review</span>
                              </div>
                              <p className="text-yellow-700 text-sm">
                                Your request is being reviewed by the celebrity. You'll be notified once it's approved!
                              </p>
                            </div>
                          )}

                          {booking.status === "approved" && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                              <div className="flex items-center text-blue-800 mb-2">
                                <Star className="w-5 h-5 mr-2" />
                                <span className="font-semibold">In Progress</span>
                              </div>
                              <p className="text-blue-700 text-sm">
                                Great news! Your request has been approved and the celebrity is working on your video.
                              </p>
                            </div>
                          )}

                          {booking.status === "declined" && (
                            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                              <div className="flex items-center text-red-800 mb-2">
                                <XCircle className="w-5 h-5 mr-2" />
                                <span className="font-semibold">Request Declined</span>
                              </div>
                              <p className="text-red-700 text-sm">
                                This request was declined. You have been automatically refunded.
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}