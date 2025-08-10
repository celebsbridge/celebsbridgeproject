import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Star, MapPin, DollarSign, Filter } from "lucide-react";
import { motion } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function BrowsePage() {
  const [celebrities, setCelebrities] = useState([]);
  const [filteredCelebrities, setFilteredCelebrities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("name");
  const [priceRange, setPriceRange] = useState("all");

  useEffect(() => {
    loadCelebrities();
  }, []);

  useEffect(() => {
    filterCelebrities();
  }, [celebrities, searchTerm, selectedCategory, sortBy, priceRange]);

  const loadCelebrities = async () => {
    try {
      const { data, error } = await supabase
        .from('celebrities')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setCelebrities(data || []);
    } catch (error) {
      console.error('Error loading celebrities:', error);
    }
    setIsLoading(false);
  };

  const filterCelebrities = () => {
    let filtered = [...celebrities];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(celebrity =>
        celebrity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        celebrity.stage_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        celebrity.bio.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Category filter
    if (selectedCategory !== "all") {
      filtered = filtered.filter(celebrity => celebrity.category === selectedCategory);
    }

    // Price filter
    if (priceRange !== "all") {
      switch (priceRange) {
        case "under-50":
          filtered = filtered.filter(celebrity => celebrity.price < 50);
          break;
        case "50-200":
          filtered = filtered.filter(celebrity => celebrity.price >= 50 && celebrity.price <= 200);
          break;
        case "over-200":
          filtered = filtered.filter(celebrity => celebrity.price > 200);
          break;
      }
    }

    // Sort
    switch (sortBy) {
      case "price-low":
        filtered.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        filtered.sort((a, b) => b.price - a.price);
        break;
      case "name":
      default:
        filtered.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    setFilteredCelebrities(filtered);
  };

  const categories = [
    { value: "all", label: "All Categories", icon: "🌟" },
    { value: "music", label: "Music", icon: "🎵" },
    { value: "film", label: "Film & TV", icon: "🎬" },
    { value: "sports", label: "Sports", icon: "⚽" },
    { value: "influencers", label: "Influencers", icon: "📱" }
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading amazing celebrities...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4"
          >
            Browse 
            <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent"> Celebrities</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-600 max-w-2xl mx-auto"
          >
            Discover amazing African and diaspora talent ready to create personalized messages just for you
          </motion.p>
        </div>

        {/* Filters */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-6 mb-8"
        >
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="Search celebrities..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 py-3 border-gray-200 rounded-xl focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              />
            </div>

            {/* Category */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="py-3 border-gray-200 rounded-xl">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                {categories.map(category => (
                  <SelectItem key={category.value} value={category.value}>
                    <span className="flex items-center">
                      <span className="mr-2">{category.icon}</span>
                      {category.label}
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Price Range */}
            <Select value={priceRange} onValueChange={setPriceRange}>
              <SelectTrigger className="py-3 border-gray-200 rounded-xl">
                <SelectValue placeholder="Price Range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prices</SelectItem>
                <SelectItem value="under-50">Under $50</SelectItem>
                <SelectItem value="50-200">$50 - $200</SelectItem>
                <SelectItem value="over-200">Over $200</SelectItem>
              </SelectContent>
            </Select>

            {/* Sort */}
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="py-3 border-gray-200 rounded-xl">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="name">Name (A-Z)</SelectItem>
                <SelectItem value="price-low">Price (Low to High)</SelectItem>
                <SelectItem value="price-high">Price (High to Low)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        {/* Results count */}
        <div className="flex justify-between items-center mb-8">
          <p className="text-gray-600">
            {filteredCelebrities.length} {filteredCelebrities.length === 1 ? 'celebrity' : 'celebrities'} found
          </p>
          <div className="flex items-center space-x-2 text-sm text-gray-500">
            <Filter className="w-4 h-4" />
            <span>Showing verified profiles only</span>
          </div>
        </div>

        {/* Celebrity Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredCelebrities.map((celebrity, index) => (
            <motion.div
              key={celebrity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="group hover:shadow-2xl transition-all duration-300 overflow-hidden bg-white/80 backdrop-blur-sm border-0 shadow-lg">
                <div className="relative">
                  <img
                    src={celebrity.profile_image || `https://images.unsplash.com/photo-${1500000000000 + index}?w=400&h=400&fit=crop&crop=face`}
                    alt={celebrity.name}
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-white/90 text-gray-800 font-semibold">
                      {celebrity.category.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <div className="absolute top-4 right-4">
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white px-3 py-1 rounded-full font-bold text-sm shadow-lg">
                      ${celebrity.price}
                    </div>
                  </div>
                  {celebrity.preview_video && (
                    <div className="absolute bottom-4 right-4">
                      <div className="w-8 h-8 bg-white/90 rounded-full flex items-center justify-center">
                        <Star className="w-4 h-4 text-yellow-600" />
                      </div>
                    </div>
                  )}
                </div>

                <CardContent className="p-6">
                  <h3 className="font-bold text-xl text-gray-900 mb-1">
                    {celebrity.stage_name || celebrity.name}
                  </h3>
                  {celebrity.stage_name && celebrity.stage_name !== celebrity.name && (
                    <p className="text-sm text-gray-500 mb-2">{celebrity.name}</p>
                  )}
                  
                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    {celebrity.country && (
                      <>
                        <MapPin className="w-4 h-4 mr-1" />
                        <span>{celebrity.country}</span>
                      </>
                    )}
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3 leading-relaxed">
                    {celebrity.bio}
                  </p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <DollarSign className="w-4 h-4 text-yellow-600" />
                      <span className="font-bold text-yellow-600">${celebrity.price}</span>
                    </div>
                    <Link to={`/celebrity/${celebrity.id}`}>
                      <Button className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white rounded-full px-6 shadow-lg hover:shadow-xl transition-all duration-300">
                        View Profile
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {filteredCelebrities.length === 0 && (
          <div className="text-center py-20">
            <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No celebrities found</h3>
            <p className="text-gray-600 mb-8">Try adjusting your search or filters to find more results</p>
            <Button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("all");
                setPriceRange("all");
                setSortBy("name");
              }}
              className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-8 py-3 rounded-full"
            >
              Clear All Filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}