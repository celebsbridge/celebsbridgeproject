import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  CheckCircle, 
  XCircle, 
  Clock, 
  Star,
  Calendar,
  DollarSign,
  User as UserIcon
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

export default function AdminRequestsPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("pending");

  useEffect(() => {
    if (profile && !profile.is_admin) {
      navigate('/');
    }
    if (profile && profile.is_admin) {
      loadBookings();
    }
  }, [profile, navigate]);

  const loadBookings = async () => {
    try {
      const { data, error } = await supabase.from('bookings').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setBookings(data || []);
    } catch (error) {
      console.error("Error loading bookings:", error);
    }
    setIsLoading(false);
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      const { error } = await supabase.from('bookings').update({ status: newStatus }).eq('id', bookingId);
      if (error) throw error;
      loadBookings();
    } catch (error) {
      console.error("Error updating booking status:", error);
    }
  };

  const getStatusConfig = (status) => {
    switch (status) {
      case "pending": return { color: "bg-yellow-100 text-yellow-800", icon: Clock };
      case "approved": return { color: "bg-blue-100 text-blue-800", icon: Star };
      case "completed": return { color: "bg-green-100 text-green-800", icon: CheckCircle };
      case "declined": return { color: "bg-red-100 text-red-800", icon: XCircle };
      default: return { color: "bg-gray-100 text-gray-800", icon: Clock };
    }
  };

  const filterBookings = (status) => {
    return bookings.filter(booking => booking.status === status);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading requests...</p>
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
            Manage 
            <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent"> Requests</span>
          </h1>
          <p className="text-xl text-gray-600">Review and manage celebrity booking requests</p>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4 mb-8">
            {["pending", "approved", "completed", "declined"].map(status => {
                const Icon = getStatusConfig(status).icon;
                return (
                    <TabsTrigger key={status} value={status} className="flex items-center capitalize">
                        <Icon className="w-4 h-4 mr-2" />
                        {status} ({filterBookings(status).length})
                    </TabsTrigger>
                )
            })}
          </TabsList>

          {["pending", "approved", "completed", "declined"].map(status => (
            <TabsContent key={status} value={status}>
              <div className="grid gap-6">
                {filterBookings(status).map((booking, index) => {
                  const statusConfig = getStatusConfig(booking.status);
                  const StatusIcon = statusConfig.icon;

                  return (
                    <motion.div
                      key={booking.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                    >
                      <Card className="shadow-lg border-0 hover:shadow-2xl transition-all duration-300">
                        <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b">
                          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <div>
                              <CardTitle className="text-xl font-bold text-gray-900 mb-2">{booking.celebrity_name}</CardTitle>
                              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                                <div className="flex items-center"><UserIcon className="w-4 h-4 mr-1" />{booking.user_email}</div>
                                <div className="flex items-center"><Calendar className="w-4 h-4 mr-1" />{format(new Date(booking.created_at), "MMM d, yyyy")}</div>
                                <div className="flex items-center"><DollarSign className="w-4 h-4 mr-1" />${booking.price}</div>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <Badge className={`${statusConfig.color} font-semibold px-3 py-1 capitalize`}><StatusIcon className="w-4 h-4 mr-2" />{booking.status}</Badge>
                            </div>
                          </div>
                        </CardHeader>

                        <CardContent className="p-6">
                          <div className="grid md:grid-cols-2 gap-6">
                            <div>
                              <h4 className="font-semibold text-gray-900 mb-3">Request Details</h4>
                              <div className="space-y-2 text-sm">
                                <div><strong>For:</strong> {booking.recipient_name}</div>
                                <div><strong>Occasion:</strong> {booking.occasion}</div>
                                {booking.deadline && <div><strong>Deadline:</strong> {format(new Date(booking.deadline), "MMM d, yyyy")}</div>}
                              </div>
                              <div className="mt-4">
                                <h5 className="font-semibold text-gray-900 mb-2">Message</h5>
                                <p className="text-gray-700 bg-gray-50 rounded-lg p-3 text-sm">"{booking.message}"</p>
                              </div>
                              {booking.instructions && (
                                <div className="mt-4">
                                  <h5 className="font-semibold text-gray-900 mb-2">Instructions</h5>
                                  <p className="text-gray-600 text-sm">{booking.instructions}</p>
                                </div>
                              )}
                            </div>
                            <div>
                              {booking.status === "pending" && (
                                <div className="space-y-3"><h4 className="font-semibold text-gray-900 mb-3">Actions</h4>
                                  <Button onClick={() => handleStatusUpdate(booking.id, "approved")} className="w-full bg-green-600 hover:bg-green-700 text-white"><CheckCircle className="w-4 h-4 mr-2" />Approve</Button>
                                  <Button onClick={() => handleStatusUpdate(booking.id, "declined")} variant="outline" className="w-full border-red-300 text-red-600 hover:bg-red-50"><XCircle className="w-4 h-4 mr-2" />Decline</Button>
                                </div>
                              )}
                              {booking.status === "approved" && (
                                <div className="space-y-3"><h4 className="font-semibold text-gray-900 mb-3">Mark as Complete</h4>
                                  <Button onClick={() => handleStatusUpdate(booking.id, "completed")} className="w-full bg-blue-600 hover:bg-blue-700 text-white"><CheckCircle className="w-4 h-4 mr-2" />Mark as Completed</Button>
                                </div>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}

                {filterBookings(status).length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        {React.createElement(getStatusConfig(status).icon, { className: "w-6 h-6 text-gray-400" })}
                      </div>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No {status} requests</h3>
                  </div>
                )}
              </div>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </div>
  );
}