import { Button } from "@/components/ui/button";
import { Bell, Menu, MapPin, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuthContext } from "@/contexts/AuthContext";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useState, useEffect } from "react";

interface Notification {
  id: number;
  title: string;
  description: string;
  time: string;
  unread: boolean;
}

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuthContext();

  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [userLocation, setUserLocation] = useState<string>("Detecting...");

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const isActive = (path: string) => location.pathname === path;

  // mock live notifications
  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications((prev) => [
        {
          id: prev.length + 1,
          title: "New notification",
          description: "This is a new one",
          time: "Just now",
          unread: true,
        },
        ...prev,
      ]);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  // Detect location using Geolocation API or fallback to IP API
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            // Use OpenCage API / Nominatim or any reverse geocoding API
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
            );
            const data = await res.json();
            setUserLocation(data?.address?.country || "Unknown");
          } catch {
            setUserLocation("Unknown");
          }
        },
        () => {
          // Fallback: use IP API if user denies geolocation
          fetch("https://ipapi.co/json/")
            .then((res) => res.json())
            .then((data) => setUserLocation(data.country_name))
            .catch(() => setUserLocation("Unknown"));
        }
      );
    } else {
      // Fallback: IP detection only
      fetch("https://ipapi.co/json/")
        .then((res) => res.json())
        .then((data) => setUserLocation(data.country_name))
        .catch(() => setUserLocation("Unknown"));
    }
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 flex justify-center">
      <div className="mt-4 flex items-center justify-between gap-8 px-6 py-3 rounded-full bg-white/90 dark:bg-gray-900/80 backdrop-blur-md shadow-md w-auto max-w-[1200px]">
        {/* Logo */}
        <div
          className="flex items-center gap-2 select-none cursor-pointer"
          onClick={() => navigate("/")}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-r from-blue-500 to-purple-500">
            <span className="text-sm font-bold text-white">F</span>
          </div>
          <span className="text-lg font-bold">Fixsy</span>
        </div>

        {/* Nav (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6">
          <button
            onClick={() => navigate("/")}
            className={`text-sm font-medium ${isActive("/") ? "text-primary" : "text-gray-700 hover:text-primary"
              }`}
          >
            Home
          </button>
          <button
            onClick={() => navigate("/find-work")}
            className={`text-sm font-medium ${isActive("/find-work")
              ? "text-primary"
              : "text-gray-700 hover:text-primary"
              }`}
          >
            Browse Jobs
          </button>
          {user && (
            <button
              onClick={() => navigate("/my-jobs")}
              className={`text-sm font-medium ${isActive("/my-jobs")
                ? "text-primary"
                : "text-gray-700 hover:text-primary"
                }`}
            >
              My Jobs
            </button>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-4">
          {/* Location */}
          <div
            className="hidden sm:flex items-center gap-2 rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1 cursor-pointer"
            onClick={() => window.location.reload()} // click to re-detect location
          >
            <MapPin className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {userLocation}
            </span>
          </div>

          {/* Notifications */}
          {user && (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="relative">
                  <Bell className="h-4 w-4" />
                  {notifications.filter((n) => n.unread).length > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs bg-red-500">
                      {notifications.filter((n) => n.unread).length}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80 sm:w-96">
                <SheetHeader>
                  <SheetTitle>Notifications</SheetTitle>
                </SheetHeader>
                <div className="mt-4 flex flex-col divide-y max-h-[400px] overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`py-3 px-2 ${n.unread ? "bg-gray-100" : "bg-white"
                        }`}
                    >
                      <p className="text-sm font-medium">{n.title}</p>
                      <p className="text-xs text-gray-500">{n.description}</p>
                      <span className="text-xs text-gray-400">{n.time}</span>
                    </div>
                  ))}
                </div>
              </SheetContent>
            </Sheet>
          )}

          {/* Auth */}
          {user ? (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="hover:text-primary"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          ) : (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/auth")}
              >
                Sign In
              </Button>
              <Button
                className="bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md"
                onClick={() => navigate("/auth")}
              >
                Sign Up
              </Button>
            </>
          )}

          {/* Post Job */}
          {user && (
            <Button
              className="hidden sm:inline-flex bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md"
              onClick={() => navigate("/post-job")}
            >
              Post a Job
            </Button>
          )}

          {/* Mobile Hamburger */}
          <Button
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => navigate("/menu")}
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
