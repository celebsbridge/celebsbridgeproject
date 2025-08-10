import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Star, Crown, Users, Calendar, Settings, Home, Search, UserCircle, LogOut, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "./contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children }) {
  const location = useLocation();
  const { user, loading, login, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogin = () => {
    login({ provider: 'google' });
  };
  
  const NavLink = ({ to, children }) => (
    <Link 
      to={to} 
      className="text-gray-700 hover:text-yellow-600 transition-colors duration-200 font-medium"
      onClick={() => setIsMobileMenuOpen(false)}
    >
      {children}
    </Link>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white">
      <nav className="bg-white/95 backdrop-blur-md border-b border-yellow-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <Link to="/" className="flex items-center">
              <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/0b91a3b05_1002483579.png" alt="CelebsBridge Logo" className="h-16" />
            </Link>

            <div className="hidden md:flex items-center space-x-8">
              <NavLink to="/">Home</NavLink>
              <NavLink to="/browse">Browse Celebrities</NavLink>
              
              {!loading && (
                user ? (
                <>
                  <NavLink to="/request">Request</NavLink>
                  <NavLink to="/bookings">My Bookings</NavLink>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center space-x-2">
                        <UserCircle className="w-5 h-5" />
                        <span>{user.full_name || user.email}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem asChild><Link to="/dashboard"><Home className="w-4 h-4 mr-2" />Dashboard</Link></DropdownMenuItem>
                      {user.is_admin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild><Link to="/admin"><Settings className="w-4 h-4 mr-2" />Admin Dashboard</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link to="/admin/celebrities"><Star className="w-4 h-4 mr-2" />Manage Celebrities</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link to="/admin/requests"><Calendar className="w-4 h-4 mr-2" />Manage Requests</Link></DropdownMenuItem>
                          <DropdownMenuItem asChild><Link to="/admin/users"><Users className="w-4 h-4 mr-2" />Manage Users</Link></DropdownMenuItem>
                        </>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={logout}><LogOut className="w-4 h-4 mr-2" />Logout</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <div className="flex items-center space-x-4">
                  <Button onClick={handleLogin} variant="ghost" className="text-gray-700 hover:text-yellow-600">Login</Button>
                  <Button onClick={handleLogin} className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-6 py-2 rounded-full">Sign Up</Button>
                </div>
              ))}
            </div>

            <div className="md:hidden">
              <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>

          {isMobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-yellow-200">
              <div className="flex flex-col space-y-4">
                {/* Mobile Links Here */}
              </div>
            </div>
          )}
        </div>
      </nav>

      <main className="flex-1">{children}</main>

      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <img src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/0b91a3b05_1002483579.png" alt="CelebsBridge Logo" className="h-28" />
              </div>
            </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2025 CelebsBridge. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}