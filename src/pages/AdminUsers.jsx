import React, { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Users, 
  Crown, 
  Search,
  Calendar,
  Mail,
  Shield
} from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

export default function AdminUsersPage() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    if (profile && !profile.is_admin) {
      navigate('/');
    }
    if (profile && profile.is_admin) {
      loadUsers();
    }
  }, [profile, navigate]);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase.from('users').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      setUsers(data || []);
      setFilteredUsers(data || []);
    } catch (error) {
      console.error("Error loading users:", error);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    let filtered = [...users];
    if (searchTerm) {
      filtered = filtered.filter(u =>
        u.full_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredUsers(filtered);
  }, [users, searchTerm]);

  const toggleAdminStatus = async (userId, currentAdminStatus) => {
    try {
      const { error } = await supabase.from('users').update({ is_admin: !currentAdminStatus }).eq('id', userId);
      if (error) throw error;
      loadUsers();
    } catch (error) {
      console.error("Error updating user admin status:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading users...</p>
        </div>
      </div>
    );
  }

  const adminUsersCount = users.filter(u => u.is_admin).length;
  const regularUsersCount = users.filter(u => !u.is_admin).length;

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
            <span className="bg-gradient-to-r from-yellow-500 to-yellow-700 bg-clip-text text-transparent"> Users</span>
          </h1>
          <p className="text-xl text-gray-600">View and manage platform users</p>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >
          <Card className="bg-gradient-to-br from-blue-400 to-blue-600 text-white border-0 shadow-lg"><CardContent className="p-6">
              <div className="flex items-center justify-between"><div><p className="text-blue-100 font-medium">Total Users</p><p className="text-3xl font-bold">{users.length}</p></div><Users className="w-8 h-8 text-blue-100" /></div></CardContent></Card>
          <Card className="bg-gradient-to-br from-yellow-400 to-yellow-600 text-white border-0 shadow-lg"><CardContent className="p-6">
              <div className="flex items-center justify-between"><div><p className="text-yellow-100 font-medium">Admin Users</p><p className="text-3xl font-bold">{adminUsersCount}</p></div><Crown className="w-8 h-8 text-yellow-100" /></div></CardContent></Card>
          <Card className="bg-gradient-to-br from-green-400 to-green-600 text-white border-0 shadow-lg"><CardContent className="p-6">
              <div className="flex items-center justify-between"><div><p className="text-green-100 font-medium">Regular Users</p><p className="text-3xl font-bold">{regularUsersCount}</p></div><Shield className="w-8 h-8 text-green-100" /></div></CardContent></Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mb-8">
          <Card className="shadow-lg border-0"><CardContent className="p-6"><div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input placeholder="Search users by name..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-10 py-3 border-gray-200 rounded-xl" />
          </div></CardContent></Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="shadow-xl border-0 overflow-hidden">
            <CardHeader><CardTitle className="text-2xl font-bold">Users ({filteredUsers.length})</CardTitle></CardHeader>
            <CardContent className="p-0"><div className="overflow-x-auto"><table className="w-full">
              <thead className="bg-gray-50 border-b"><tr>
                  <th className="text-left py-4 px-6 font-semibold text-gray-900">User</th><th className="text-left py-4 px-6 font-semibold text-gray-900">Role</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-900">Joined</th><th className="text-left py-4 px-6 font-semibold text-gray-900">Country</th>
                  <th className="text-left py-4 px-6 font-semibold text-gray-900">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-gray-100">
                {filteredUsers.map((u, index) => (
                  <motion.tr key={u.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + index * 0.05 }} className="hover:bg-gray-50">
                    <td className="py-4 px-6"><div className="flex items-center">
                        <div className="w-10 h-10 bg-gradient-to-r from-yellow-400 to-yellow-600 rounded-full flex items-center justify-center text-white font-bold mr-4">{u.full_name?.charAt(0) || '?'}</div>
                        <div><div className="font-medium text-gray-900">{u.full_name || 'No name'}</div>
                          <div className="text-sm text-gray-500 flex items-center"><Mail className="w-4 h-4 mr-1" />User ID: ...{u.id.slice(-4)}</div></div>
                    </div></td>
                    <td className="py-4 px-6"><Badge className={u.is_admin ? "bg-yellow-100 text-yellow-800" : "bg-gray-100 text-gray-800"}>
                        {u.is_admin ? <><Crown className="w-3 h-3 mr-1" />Admin</> : <><Shield className="w-3 h-3 mr-1" />User</>}
                    </Badge></td>
                    <td className="py-4 px-6 text-gray-600"><div className="flex items-center"><Calendar className="w-4 h-4 mr-2" />Unknown Date</div></td>
                    <td className="py-4 px-6 text-gray-600">{u.country || 'Not specified'}</td>
                    <td className="py-4 px-6">
                      {user?.id !== u.id && (
                        <Button size="sm" variant={u.is_admin ? "outline" : "default"} onClick={() => toggleAdminStatus(u.id, u.is_admin)}
                          className={u.is_admin ? "border-red-300 text-red-600 hover:bg-red-50" : "bg-yellow-600 hover:bg-yellow-700 text-white"}>
                          {u.is_admin ? "Remove Admin" : "Make Admin"}
                        </Button>
                      )}
                      {user?.id === u.id && <Badge className="bg-blue-100 text-blue-800">You</Badge>}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table></div>
            {filteredUsers.length === 0 && <div className="text-center py-12"><Users className="w-16 h-16 text-gray-300 mx-auto mb-4" /><h3 className="text-xl font-semibold">No users found</h3></div>}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}