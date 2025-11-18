import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Bell, User, Settings, LogOut, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import { getAuthUser, getRole, logout } from "@/lib/auth";
import NotificationPage from '@/pages/Notification';
import ProfilePage from '@/pages/ProfilePage';
import Setting from '@/pages/Setting';

const Header = () => {
  const location = useLocation();
  const stored = getAuthUser();
  const role = getRole();
  const displayUser = stored ?? { email: "guest@campuseventhub.com", role: "student" as const };

  // Defensive: ensure we always have an email and name to avoid runtime errors
  const email = typeof displayUser?.email === "string" && displayUser.email.length > 0
    ? displayUser.email
    : "guest@campuseventhub.com";

  const nameFromEmail = email.includes("@") ? email.split("@")[0] : email;
  const name = (displayUser as any)?.name || (displayUser as any)?.full_name || nameFromEmail || "guest";

  const [user] = useState({ name, email });
  const navigate = useNavigate();

  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-gradient-primary flex items-center justify-center">
                <span className="text-white font-bold text-sm">C</span>
              </div>
              <span className="text-xl font-bold text-foreground">CampusEvent Hub</span>
            </Link>
            
            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-6">
              <Link 
                to="/events" 
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive("/events") ? "text-primary" : "text-muted-foreground"
                }`}
              >
                Events
              </Link>
              {role === "student" && (
                <Link 
                  to="/student-dashboard" 
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    isActive("/student-dashboard") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Dashboard
                </Link>
              )}
              {role === "superadmin" && (
                <Link 
                  to="/super-admin" 
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    isActive("/super-admin") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Admin Panel
                </Link>
              )}
              {role === "admin" && (
                <Link 
                  to="/admin-dashboard" 
                  className={`text-sm font-medium transition-colors hover:text-primary ${
                    isActive("/admin-dashboard") ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  Admin Dashboard
                </Link>
              )}
              {/* No Create Event in header as requested */}
            </nav>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            {/* Notifications - LINKED TO /notifications PAGE */}
            <Link to="/Notification" className="relative">
              <Button variant="ghost" size="sm" className="relative">
                <Bell className="h-4 w-4" />
                <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary text-xs"></span>
              </Button>
            </Link>

            {/* Theme toggle */}
            <Button variant="ghost" size="sm" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
              {mounted && theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* User Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary text-primary-foreground">
                      {user.name.split(" ").map(n => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                <Link to="/ProfilePage">
                  <User className="mr-2 h-4 w-4" />
                  <span>Profile</span>
                </Link>
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Link to="/Setting">
                  <Settings className="mr-2 h-4 w-4" />
                  <span>Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={(e) => {
                    // clear auth and redirect to login
                    logout();
                    navigate("/login");
                  }}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
