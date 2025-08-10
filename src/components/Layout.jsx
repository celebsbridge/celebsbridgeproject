import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { 
  Star, 
  Crown, 
  Users, 
  Calendar, 
  Settings, 
  Home, 
  UserCircle, 
  LogOut, 
  Menu, 
  X 
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Layout({ children }) {
  const location = useLocation();
  const { user, profile, login, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const NavLink = ({ to, children, className = "" }) => (
    <Link 
      to={to} 
      className={`text-gray-700 hover:text-yellow-600 transition-colors duration-200 font-medium ${className}`}
      onClick={() => setIsMobileMenuOpen(false)}
    >
      {children}
    </Link>
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-yellow-50 to-white">
      {/* Navigation */}
      <nav className="bg-white/95 backdrop-blur-md border-b border-yellow-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center">
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/0b91a3b05_1002483579.png" 
                alt="CelebsBridge Logo" 
                className="h-16" 
              />
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-8">
              <NavLink to="/">Home</NavLink>
              <NavLink to="/browse">Browse Celebrities</NavLink>
              
              {user ? (
                <>
                  <NavLink to="/request">Request Shoutout</NavLink>
                  <NavLink to="/bookings">My Bookings</NavLink>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="flex items-center space-x-2">
                        <UserCircle className="w-5 h-5" />
                        <span>{profile?.full_name || user.email}</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      <DropdownMenuItem asChild>
                        <Link to="/dashboard">
                          <Home className="w-4 h-4 mr-2" />
                          Dashboard
                        </Link>
                      </DropdownMenuItem>
                      
                      {profile?.is_admin && (
                        <>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem asChild>
                            <Link to="/admin">
                              <Settings className="w-4 h-4 mr-2" />
                              Admin Dashboard
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to="/admin/celebrities">
                              <Star className="w-4 h-4 mr-2" />
                              Manage Celebrities
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to="/admin/requests">
                              <Calendar className="w-4 h-4 mr-2" />
                              Manage Requests
                            </Link>
                          </DropdownMenuItem>
                          <DropdownMenuItem asChild>
                            <Link to="/admin/users">
                              <Users className="w-4 h-4 mr-2" />
                              Manage Users
                            </Link>
                          </DropdownMenuItem>
                        </>
                      )}
                      
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={logout}>
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </>
              ) : (
                <div className="flex items-center space-x-4">
                  <Button 
                    onClick={login}
                    variant="ghost"
                    className="text-gray-700 hover:text-yellow-600"
                  >
                    Login
                  </Button>
                  <Button 
                    onClick={login}
                    className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-white px-6 py-2 rounded-full"
                  >
                    Sign Up
                  </Button>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </Button>
            </div>
          </div>

          {/* Mobile Navigation */}
          {isMobileMenuOpen && (
            <div className="md:hidden py-4 border-t border-yellow-200">
              <div className="flex flex-col space-y-4">
                <NavLink to="/">Home</NavLink>
                <NavLink to="/browse">Browse Celebrities</NavLink>
                
                {user ? (
                  <>
                    <NavLink to="/request">Request Shoutout</NavLink>
                    <NavLink to="/bookings">My Bookings</NavLink>
                    <NavLink to="/dashboard">Dashboard</NavLink>
                    
                    {profile?.is_admin && (
                      <>
                        <div className="border-t border-yellow-200 my-2"></div>
                        <NavLink to="/admin">Admin Dashboard</NavLink>
                        <NavLink to="/admin/celebrities">Manage Celebrities</NavLink>
                        <NavLink to="/admin/requests">Manage Requests</NavLink>
                        <NavLink to="/admin/users">Manage Users</NavLink>
                      </>
                    )}
                    
                    <div className="border-t border-yellow-200 my-2"></div>
                    <button onClick={logout} className="text-left text-gray-700 hover:text-yellow-600">
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <button onClick={login} className="text-left text-gray-700 hover:text-yellow-600">
                      Login
                    </button>
                    <button onClick={login} className="text-left text-gray-700 hover:text-yellow-600">
                      Sign Up
                    </button>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <img 
                src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/0b91a3b05_1002483579.png" 
                alt="CelebsBridge Logo" 
                className="h-28" 
              />
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li><Link to="/browse" className="hover:text-white">Browse Celebrities</Link></li>
                <li><Link to="/request" className="hover:text-white">Request Shoutout</Link></li>
                <li><a href__="#" className="hover:text-white">How it Works</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href__="#" className="hover:text-white">Help Center</a></li>
                <li><a href__="#" className="hover:text-white">Contact Us</a></li>
                <li><a href__="#" className="hover:text-white">Privacy Policy</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Connect</h3>
              <ul className="space-y-2 text-gray-400">
                <li><a href__="#" className="hover:text-white">Instagram</a></li>
                <li><a href__="#" className="hover:text-white">Twitter</a></li>
                <li><a href__="#" className="hover:text-white">LinkedIn</a></li>
              </ul>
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