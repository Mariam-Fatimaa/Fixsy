import { Button } from "@/components/ui/button";
import { Menu, MapPin, LogOut } from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "@/contexts/AuthContext";
import { useState, useEffect } from "react";
import Notification from "./Notification";

const Header = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuthContext();
  const [userLocation, setUserLocation] = useState<string>("Detecting...");

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  // 🌍 Location detection logic
  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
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
          fetch("https://ipapi.co/json/")
            .then((res) => res.json())
            .then((data) => setUserLocation(data.country_name))
            .catch(() => setUserLocation("Unknown"));
        }
      );
    } else {
      fetch("https://ipapi.co/json/")
        .then((res) => res.json())
        .then((data) => setUserLocation(data.country_name))
        .catch(() => setUserLocation("Unknown"));
    }
  }, []);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
        {/* 🔹 Logo */}
        <div
          className="flex items-center gap-2 cursor-pointer select-none"
          onClick={() => navigate("/")}
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gradient-to-r from-blue-500 to-purple-500">
            <span className="text-sm font-bold text-white">F</span>
          </div>
          <span className="text-lg font-bold text-gray-900 dark:text-white">
            Fixsy
          </span>
        </div>

        {/* 💻 Desktop */}
        <div className="hidden sm:flex items-center gap-6">
          {/* Links */}
          {user && (
            <>
              <button
                onClick={() => navigate("/")}
                className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 transition"
              >
                Home
              </button>
              <button
                onClick={() => navigate("/find-work")}
                className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 transition"
              >
                Find Work
              </button>
              <button
                onClick={() => navigate("/my-jobs")}
                className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 transition"
              >
                My Jobs
              </button>
              <button
                onClick={() => navigate("/my-applications")}
                className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 transition"
              >
                My Applications
              </button>
            </>
          )}

          <button
            onClick={() => navigate("/support")}
            className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 transition"
          >
            Support / Help
          </button>

          {/* Location */}
          <div
            className="flex items-center gap-2 rounded-md bg-gray-100 dark:bg-gray-800 px-3 py-1 cursor-pointer"
            onClick={() => window.location.reload()}
          >
            <MapPin className="h-4 w-4 text-blue-500" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {userLocation}
            </span>
          </div>

          {/* Auth Buttons */}
          {user ? (
            <>
              <Notification />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/my-profile")}
                className="hover:text-primary"
              >
                Profile
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSignOut}
                className="hover:text-primary"
              >
                <LogOut className="h-4 w-4 mr-1" /> Log Out
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/auth")}
              className="font-medium"
            >
              Sign In
            </Button>
          )}
        </div>

        {/* 📱 Mobile */}
        <div className="sm:hidden">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-64">
              <SheetHeader>
                <SheetTitle>Menu</SheetTitle>
              </SheetHeader>
              <div className="mt-4 flex flex-col gap-4">
                {user && (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => navigate("/")}
                      className="justify-start text-left w-full"
                    >
                      Home
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => navigate("/find-work")}
                      className="justify-start text-left w-full"
                    >
                      Find Work
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => navigate("/my-jobs")}
                      className="justify-start text-left w-full"
                    >
                      My Jobs
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => navigate("/my-applications")}
                      className="justify-start text-left w-full"
                    >
                      My Applications
                    </Button>
                  </>
                )}

                <Button
                  variant="ghost"
                  onClick={() => navigate("/support")}
                  className="justify-start text-left w-full"
                >
                  Support / Help
                </Button>

                <div
                  className="flex items-center gap-2 rounded-md bg-gray-100 dark:bg-gray-800 px-3 py-2 cursor-pointer"
                  onClick={() => window.location.reload()}
                >
                  <MapPin className="h-4 w-4 text-blue-500" />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {userLocation}
                  </span>
                </div>

                {user ? (
                  <>
                    <div className="flex items-center gap-2 px-3 py-2">
                      <Notification />
                      <span className="text-sm">Notifications</span>
                    </div>
                    <Button
                      variant="ghost"
                      onClick={() => navigate("/my-profile")}
                      className="justify-start text-left w-full"
                    >
                      Profile
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={handleSignOut}
                      className="justify-start text-left w-full"
                    >
                      <LogOut className="h-4 w-4 mr-2" /> Log Out
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="ghost"
                    onClick={() => navigate("/auth")}
                    className="justify-start text-left w-full"
                  >
                    Sign In
                  </Button>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
};

export default Header;
