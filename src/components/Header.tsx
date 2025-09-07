import { Button } from "@/components/ui/button";
import { Search, Bell, Menu, User, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "@/contexts/AuthContext";
import { LogOut } from "lucide-react";

const Header = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuthContext();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
            <span className="text-sm font-bold text-primary-foreground">F</span>
          </div>
          <span className="text-xl font-bold">Fixsy</span>
        </div>

        {/* Search Bar - Desktop */}
        <div className="hidden md:flex flex-1 max-w-md mx-8">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search for services..."
              className="w-full rounded-lg border bg-background pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary focus:border-transparent transition-all duration-normal"
            />
          </div>
        </div>

        {/* Navigation */}
        <nav className="hidden lg:flex items-center gap-6">
          <button
            onClick={() => navigate("/find-work")}
            className="text-sm font-medium hover:text-primary transition-colors duration-fast"
          >
            Browse Jobs
          </button>
          <button
            onClick={() => navigate("/for-professionals")}
            className="text-sm font-medium hover:text-primary transition-colors duration-fast"
          >
            For Professionals
          </button>
          <button
            onClick={() => navigate("/my-jobs")}
            className="text-sm font-medium hover:text-primary transition-colors duration-fast"
          >
            My Jobs
          </button>
        </nav>


        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Location */}
          <div className="hidden sm:flex items-center gap-1 text-sm text-muted-foreground">
            <MapPin className="h-4 w-4" />
            <span>Pakistan</span>
          </div>

          {/* Notifications */}
          <Button variant="ghost" size="sm" className="relative">
            <Bell className="h-4 w-4" />
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs bg-destructive hover:bg-destructive">
              3
            </Badge>
          </Button>

          {/* User Menu & Auth */}
          {user ? (
            <div className="flex items-center gap-2">
              {/* <span className="text-sm hidden md:block">
                Welcome back!
              </span> */}
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate('/auth')}
              >
                Sign In
              </Button>
              <Button
                className="bg-gradient-primary hover:opacity-90 transition-opacity duration-fast shadow-md"
                onClick={() => navigate('/auth')}
              >
                Sign Up
              </Button>
            </>
          )}

          {/* Post Job Button (shown when logged in) */}
          {user && (
            <Button
              className="bg-gradient-primary hover:opacity-90 transition-opacity duration-fast shadow-md"
              onClick={() => navigate('/post-job')}
            >
              Post a Job
            </Button>
          )}

          {/* Mobile Menu */}
          <Button variant="ghost" size="sm" className="md:hidden">
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;