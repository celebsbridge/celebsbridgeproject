import React, { useState, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Star, 
  MapPin, 
  DollarSign, 
  Play, 
  Instagram, 
  Twitter, 
  Youtube,
  ArrowLeft,
  CheckCircle,
  Clock,
  Shield,
  Heart
} from "lucide-react";
import { motion } from "framer-motion";

export default function CelebrityProfilePage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, login } = useAuth();
  const [celebrity, setCelebrity] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    if (id) {
      loadCelebrity();
    }
  }, [id]);

  const loadCelebrity = async () => {
    try {
      const { data, error } = await supabase
        .from('celebrities')
        .select('*')
        .eq('id', id)
        .single();
      
      if (error) throw error;
      setCelebrity(data);
    } catch (error) {
      console.error("Error loading celebrity:", error);
    }
    setIsLoading(false);
  };

  const handleBookRequest = () => {
    if (!user) {
      login({ provider: 'google' });
      return;
    }
    navigate(`/request?celebrity=${id}`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading celebrity profile...</p>
        </div>
      </div>
    );
  }

  if (!celebrity) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Celebrity not found</h2>
          <Link to="/browse">
            <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white">
              Browse Other Celebrities
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const socialIcons = {
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Button 
            variant="ghost" 
            onClick={() => navigate("/browse")}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Browse
          </Button>
        </motion.div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Profile Info */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-2 space-y-8"
          >
            <Card className="overflow-hidden shadow-2xl border-0">
              <div className="relative h-96">
                <img
                  src={celebrity.profile_image || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=600&fit=crop&crop=face`}
                  alt={celebrity.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                
                {/* Category Badge */}
                <div className="absolute top-6 left-6">
                  <Badge className="bg-white/90 text-gray-800 font-semibold text-sm px-4 py-2">
                    {celebrity.category.replace('_', ' ').toUpperCase()}
                  </Badge>
                </div>

                {/* Price Badge */}
                <div className="absolute top-6 right-6">
                  <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-4 py-2 rounded-full font-bold text-lg shadow-lg">
                    ${celebrity.price}
                  </div>
                </div>

                {/* Name Overlay */}
                <div className="absolute bottom-6 left-6 text-white">
                  <h1 className="text-4xl font-bold mb-2">
                    {celebrity.stage_name || celebrity.name}
                  </h1>
                  {celebrity.stage_name && celebrity.stage_name !== celebrity.name && (
                    <p className="text-xl opacity-90">{celebrity.name}</p>
                  )}
                  {celebrity.country && (
                    <div className="flex items-center mt-2 text-white/90">
                      <MapPin className="w-5 h-5 mr-2" />
                      <span className="text-lg">{celebrity.country}</span>
                    </div>
                  )}
                </div>

                {/* Video Preview Button */}
                {celebrity.preview_video && (
                  <div className="absolute bottom-6 right-6">
                    <Button
                      size="lg"
                      className="bg-white/20 backdrop-blur-md hover:bg-white/30 text-white border-2 border-white/30 rounded-full px-6"
                    >
                      <Play className="w-5 h-5 mr-2" />
                      Watch Preview
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            {/* About Section */}
            <Card className="shadow-xl border-0">
              <CardContent className="p-8">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">About {celebrity.stage_name || celebrity.name}</h2>
                <p className="text-gray-700 text-lg leading-relaxed mb-6">
                  {celebrity.bio}
                </p>

                {/* Languages */}
                {celebrity.languages && celebrity.languages.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3">Languages</h3>
                    <div className="flex flex-wrap gap-2">
                      {celebrity.languages.map((language, index) => (
                        <Badge key={index} variant="outline" className="px-3 py-1">
                          {language}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Social Links */}
                {celebrity.social_links && Object.keys(celebrity.social_links).length > 0 && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Follow on Social Media</h3>
                    <div className="flex space-x-4">
                      {Object.entries(celebrity.social_links).map(([platform, url]) => {
                        const Icon = socialIcons[platform];
                        if (Icon && url) {
                          return (
                            <a
                              key={platform}
                              href__={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-3 bg-gray-100 hover:bg-gray-200 rounded-full transition-colors duration-200"
                            >
                              <Icon className="w-6 h-6 text-gray-700" />
                            </a>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Right Column - Booking */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-1"
          >
            <div className="sticky top-24">
              <Card className="shadow-2xl border-0 overflow-hidden">
                <CardContent className="p-8">
                  <div className="text-center mb-8">
                    <div className="text-4xl font-bold text-gray-900 mb-2">
                      ${celebrity.price}
                    </div>
                    <p className="text-gray-600">per personalized video</p>
                  </div>

                  <div className="space-y-4 mb-8">
                    <div className="flex items-center text-gray-700">
                      <CheckCircle className="w-5 h-5 text-green-500 mr-3" />
                      <span>Personalized message</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Clock className="w-5 h-5 text-green-500 mr-3" />
                      <span>Delivered within 7 days</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Shield className="w-5 h-5 text-green-500 mr-3" />
                      <span>100% authentic</span>
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Heart className="w-5 h-5 text-green-500 mr-3" />
                      <span>Perfect for any occasion</span>
                    </div>
                  </div>

                  <Button
                    onClick={handleBookRequest}
                    className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white py-4 rounded-2xl text-lg font-bold shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Request Shoutout
                  </Button>

                  {!user && (
                    <p className="text-center text-sm text-gray-500 mt-4">
                      You'll need to sign in to continue
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Satisfaction Guarantee */}
              <Card className="mt-6 shadow-lg border-0">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">Satisfaction Guaranteed</h3>
                  <p className="text-sm text-gray-600">
                    If you're not happy with your video, we'll make it right or provide a full refund.
                  </p>
                </CardContent>
              </Card>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}