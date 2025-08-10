import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Star, DollarSign, Calendar, CreditCard } from "lucide-react";
import { motion } from "framer-motion";

export default function RequestPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, login } = useAuth();
  const [celebrity, setCelebrity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    recipient_name: "",
    occasion: "",
    message: "",
    instructions: "",
    deadline: ""
  });

  const celebrityId = searchParams.get('celebrity');

  useEffect(() => {
    if (!user) {
      login({ provider: 'google' });
      return;
    }
    
    if (celebrityId) {
      loadCelebrity();
    }
  }, [user, celebrityId]);

  const loadCelebrity = async () => {
    try {
      const { data, error } = await supabase
        .from('celebrities')
        .select('*')
        .eq('id', celebrityId)
        .single();
      
      if (error) throw error;
      setCelebrity(data);
    } catch (error) {
      console.error("Error loading celebrity:", error);
    }
    setIsLoading(false);
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!celebrity || !user) {
      setError("Please select a celebrity and sign in first");
      return;
    }

    if (!formData.recipient_name || !formData.occasion || !formData.message) {
      setError("Please fill in all required fields");
      return;
    }

    setIsSubmitting(true);
    
    try {
      const bookingData = {
        celebrity_id: celebrity.id,
        celebrity_name: celebrity.stage_name || celebrity.name,
        user_id: user.id,
        user_email: user.email,
        recipient_name: formData.recipient_name,
        occasion: formData.occasion,
        message: formData.message,
        instructions: formData.instructions,
        price: celebrity.price,
        deadline: formData.deadline || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };

      const { error } = await supabase
        .from('bookings')
        .insert([bookingData]);

      if (error) throw error;
      navigate("/bookings");
    } catch (error) {
      setError("Failed to submit your request. Please try again.");
    }
    
    setIsSubmitting(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!celebrityId) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center py-20">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Select a Celebrity</h2>
            <p className="text-gray-600 mb-8">Choose a celebrity to request a personalized shoutout</p>
            <Button
              onClick={() => navigate("/browse")}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-8 py-3 rounded-full"
            >
              Browse Celebrities
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid lg:grid-cols-3 gap-8"
        >
          {/* Request Form */}
          <div className="lg:col-span-2">
            <Card className="shadow-2xl border-0">
              <CardHeader className="pb-6">
                <CardTitle className="text-2xl font-bold">Request Your Shoutout</CardTitle>
                <p className="text-gray-600">Fill out the details for your personalized video message</p>
              </CardHeader>
              
              <CardContent className="space-y-6">
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-800">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label htmlFor="recipient_name" className="text-base font-semibold">
                      Who is this for? *
                    </Label>
                    <Input
                      id="recipient_name"
                      value={formData.recipient_name}
                      onChange={(e) => handleInputChange("recipient_name", e.target.value)}
                      placeholder="e.g., Sarah, Mom, The Johnson Family"
                      className="mt-2 py-3 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="occasion" className="text-base font-semibold">
                      What's the occasion? *
                    </Label>
                    <Input
                      id="occasion"
                      value={formData.occasion}
                      onChange={(e) => handleInputChange("occasion", e.target.value)}
                      placeholder="e.g., Birthday, Graduation, Anniversary"
                      className="mt-2 py-3 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500"
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="message" className="text-base font-semibold">
                      Your message *
                    </Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => handleInputChange("message", e.target.value)}
                      placeholder="Tell the celebrity what you'd like them to say in the video..."
                      className="mt-2 min-h-32 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500"
                      required
                    />
                    <p className="text-sm text-gray-500 mt-1">Be specific! The more details you provide, the better the video will be.</p>
                  </div>

                  <div>
                    <Label htmlFor="instructions" className="text-base font-semibold">
                      Special instructions (optional)
                    </Label>
                    <Textarea
                      id="instructions"
                      value={formData.instructions}
                      onChange={(e) => handleInputChange("instructions", e.target.value)}
                      placeholder="Any special requests, pronunciation help, or background info..."
                      className="mt-2 min-h-24 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500"
                    />
                  </div>

                  <div>
                    <Label htmlFor="deadline" className="text-base font-semibold">
                      When do you need this by? (optional)
                    </Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => handleInputChange("deadline", e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="mt-2 py-3 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500"
                    />
                    <p className="text-sm text-gray-500 mt-1">Standard delivery is within 7 days</p>
                  </div>

                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white py-4 rounded-2xl text-lg font-bold shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    {isSubmitting ? "Processing..." : "Submit Request & Pay"}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24">
              {celebrity && (
                <Card className="shadow-2xl border-0 overflow-hidden mb-6">
                  <div className="relative h-32">
                    <img
                      src={celebrity.profile_image || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=200&fit=crop&crop=face`}
                      alt={celebrity.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="font-bold text-lg">{celebrity.stage_name || celebrity.name}</h3>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 mr-1" />
                        <span className="text-sm">{celebrity.category.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>
                </Card>
              )}

              <Card className="shadow-2xl border-0">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <CreditCard className="w-5 h-5 mr-2" />
                    Order Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-700">Personalized Video</span>
                    <span className="font-semibold">${celebrity?.price || 0}</span>
                  </div>
                  
                  <div className="flex justify-between items-center py-3 border-b border-gray-100">
                    <span className="text-gray-700">Processing Fee</span>
                    <span className="font-semibold">$0</span>
                  </div>

                  <div className="flex justify-between items-center py-3 text-lg font-bold">
                    <span>Total</span>
                    <span className="text-yellow-600">${celebrity?.price || 0}</span>
                  </div>

                  <div className="bg-yellow-50 rounded-xl p-4 mt-6">
                    <div className="flex items-center text-yellow-800 mb-2">
                      <Calendar className="w-5 h-5 mr-2" />
                      <span className="font-semibold">Delivery Timeline</span>
                    </div>
                    <p className="text-yellow-700 text-sm">
                      Your personalized video will be delivered within 7 days of approval.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}