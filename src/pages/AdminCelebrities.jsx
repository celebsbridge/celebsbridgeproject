import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { 
  Plus, 
  Edit, 
  Trash2, 
  MapPin,
  Save,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose
} from "@/components/ui/dialog";
import { useNavigate } from "react-router-dom";

export default function AdminCelebritiesPage() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [celebrities, setCelebrities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingCelebrity, setEditingCelebrity] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    stage_name: "",
    category: "music",
    bio: "",
    profile_image: "",
    preview_video: "",
    price: "",
    country: "",
    languages: "",
    social_links: { instagram: "", twitter: "", youtube: "" },
    is_active: true
  });
  
  useEffect(() => {
    if (profile && !profile.is_admin) {
      navigate('/');
    }
    if (profile && profile.is_admin) {
      loadCelebrities();
    }
  }, [profile, navigate]);


  const loadCelebrities = async () => {
    try {
      const { data, error } = await supabase.from('celebrities').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setCelebrities(data || []);
    } catch (error) {
      console.error("Error loading celebrities:", error);
    }
    setIsLoading(false);
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: { ...prev[parent], [child]: value }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const celebrityData = {
      ...formData,
      price: parseFloat(formData.price),
      languages: formData.languages ? formData.languages.split(',').map(l => l.trim()) : []
    };

    try {
      let error;
      if (editingCelebrity) {
        ({ error } = await supabase.from('celebrities').update(celebrityData).eq('id', editingCelebrity.id));
      } else {
        ({ error } = await supabase.from('celebrities').insert([celebrityData]));
      }

      if (error) throw error;
      
      setShowForm(false);
      setEditingCelebrity(null);
      resetForm();
      loadCelebrities();
    } catch (error) {
      console.error("Error saving celebrity:", error);
    }
  };

  const handleEdit = (celebrity) => {
    setEditingCelebrity(celebrity);
    setFormData({
      name: celebrity.name || "",
      stage_name: celebrity.stage_name || "",
      category: celebrity.category || "music",
      bio: celebrity.bio || "",
      profile_image: celebrity.profile_image || "",
      preview_video: celebrity.preview_video || "",
      price: celebrity.price?.toString() || "",
      country: celebrity.country || "",
      languages: celebrity.languages?.join(', ') || "",
      social_links: celebrity.social_links || { instagram: "", twitter: "", youtube: "" },
      is_active: celebrity.is_active !== false
    });
    setShowForm(true);
  };

  const handleDelete = async (celebrity) => {
    if (window.confirm(`Are you sure you want to delete ${celebrity.name}?`)) {
      try {
        const { error } = await supabase.from('celebrities').delete().eq('id', celebrity.id);
        if (error) throw error;
        loadCelebrities();
      } catch (error) {
        console.error("Error deleting celebrity:", error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: "", stage_name: "", category: "music", bio: "", profile_image: "",
      preview_video: "", price: "", country: "", languages: "",
      social_links: { instagram: "", twitter: "", youtube: "" }, is_active: true
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading celebrities...</p>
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
          className="flex justify-between items-center mb-12"
        >
          <div>
            <h1 className="text-4xl lg:text-5xl font-bold text-gray-900 mb-4">
              Manage 
              <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent"> Celebrities</span>
            </h1>
            <p className="text-xl text-gray-600">Add, edit, and manage celebrity profiles</p>
          </div>
          
          <Button
            onClick={() => {
              resetForm();
              setEditingCelebrity(null);
              setShowForm(true);
            }}
            className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-6 py-3 rounded-full"
          >
            <Plus className="w-5 h-5 mr-2" />
            Add Celebrity
          </Button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {celebrities.map((celebrity, index) => (
            <motion.div
              key={celebrity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="overflow-hidden shadow-lg border-0 hover:shadow-2xl transition-all duration-300">
                <div className="relative h-48">
                  <img
                    src={celebrity.profile_image || `https://placehold.co/400x300?text=${celebrity.name}`}
                    alt={celebrity.name}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className={celebrity.is_active ? "bg-green-500 text-white" : "bg-red-500 text-white"}>
                      {celebrity.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <div className="absolute top-4 right-4">
                    <Badge className="bg-yellow-500 text-white">
                      ${celebrity.price}
                    </Badge>
                  </div>
                </div>

                <CardContent className="p-6">
                  <h3 className="font-bold text-xl text-gray-900 mb-1">
                    {celebrity.stage_name || celebrity.name}
                  </h3>
                  
                  <div className="flex items-center text-sm text-gray-500 mb-3">
                    <Badge variant="outline" className="mr-2">
                      {celebrity.category}
                    </Badge>
                    {celebrity.country && (
                      <span className="flex items-center"><MapPin className="w-4 h-4 mr-1" />{celebrity.country}</span>
                    )}
                  </div>

                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {celebrity.bio}
                  </p>

                  <div className="flex justify-end space-x-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(celebrity)}
                      className="p-2"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(celebrity)}
                      className="p-2 text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Dialog open={showForm} onOpenChange={setShowForm}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCelebrity ? "Edit Celebrity" : "Add New Celebrity"}
              </DialogTitle>
            </DialogHeader>
            
            <form onSubmit={handleSubmit} className="space-y-4 p-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input id="name" value={formData.name} onChange={(e) => handleInputChange("name", e.target.value)} required />
                </div>
                <div>
                  <Label htmlFor="stage_name">Stage Name</Label>
                  <Input id="stage_name" value={formData.stage_name} onChange={(e) => handleInputChange("stage_name", e.target.value)} />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => handleInputChange("category", value)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="music">Music</SelectItem>
                      <SelectItem value="film">Film & TV</SelectItem>
                      <SelectItem value="sports">Sports</SelectItem>
                      <SelectItem value="influencers">Influencers</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="price">Price (USD) *</Label>
                  <Input id="price" type="number" value={formData.price} onChange={(e) => handleInputChange("price", e.target.value)} required />
                </div>
              </div>

              <div>
                <Label htmlFor="bio">Biography *</Label>
                <Textarea id="bio" value={formData.bio} onChange={(e) => handleInputChange("bio", e.target.value)} rows={4} required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Input id="country" value={formData.country} onChange={(e) => handleInputChange("country", e.target.value)} />
                </div>
                <div>
                  <Label htmlFor="languages">Languages (comma-separated)</Label>
                  <Input id="languages" value={formData.languages} onChange={(e) => handleInputChange("languages", e.target.value)} placeholder="English, Spanish" />
                </div>
              </div>

              <div>
                <Label htmlFor="profile_image">Profile Image URL</Label>
                <Input id="profile_image" value={formData.profile_image} onChange={(e) => handleInputChange("profile_image", e.target.value)} placeholder="https://..." />
              </div>

              <div>
                <Label htmlFor="preview_video">Preview Video URL</Label>
                <Input id="preview_video" value={formData.preview_video} onChange={(e) => handleInputChange("preview_video", e.target.value)} placeholder="https://..." />
              </div>

              <div className="space-y-2">
                <Label>Social Media Links</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <Input value={formData.social_links.instagram} onChange={(e) => handleInputChange("social_links.instagram", e.target.value)} placeholder="Instagram URL" />
                  <Input value={formData.social_links.twitter} onChange={(e) => handleInputChange("social_links.twitter", e.target.value)} placeholder="Twitter URL" />
                  <Input value={formData.social_links.youtube} onChange={(e) => handleInputChange("social_links.youtube", e.target.value)} placeholder="YouTube URL" />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input type="checkbox" id="is_active" checked={formData.is_active} onChange={(e) => handleInputChange("is_active", e.target.checked)} className="rounded" />
                <Label htmlFor="is_active">Active (accepting bookings)</Label>
              </div>

              <div className="flex justify-end space-x-4 pt-4">
                <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                <Button type="submit" className="bg-gradient-to-r from-yellow-500 to-yellow-600 text-white">
                  <Save className="w-4 h-4 mr-2" />
                  {editingCelebrity ? "Update" : "Create"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}