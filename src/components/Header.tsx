import { Button } from "@/components/ui/button";
import { Search, Bell, Menu, MapPin, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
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
  const { user, signOut } = useAuthContext();

  const [notifications, setNotifications] = useState<Notification[]>([
    { id: 1, title: "New applicant for your job post", description: "Someone applied to your job post", time: "2h ago", unread: true },
    { id: 2, title: "Profile approved", description: "Your profile is now verified", time: "1d ago", unread: false },
    { id: 3, title: "New messages", description: "You have 2 new messages", time: "3d ago", unread: false },
    { id: 4, title: "Reminder: Submit invoice", description: "Invoice due tomorrow", time: "4d ago", unread: true },
    { id: 5, title: "Job post expired", description: "Your job post has expired", time: "5d ago", unread: false },
    { id: 6, title: "Live update", description: "New notification added", time: "Just now", unread: true },
    { id: 7, title: "System Alert", description: "Server maintenance scheduled", time: "5h ago", unread: true },
  ]);

  const [visibleCount, setVisibleCount] = useState(5);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  const markAsRead = (id: number) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setNotifications((prev) => [
        {
          id: prev.length + 1,
          title: "Live update notification",
          description: "This is a new notification",
          time: "Just now",
          unread: true,
        },
        ...prev,
      ]);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const loadMore = () => setVisibleCount((prev) => prev + 3);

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

        {/* Search Bar */}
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
        <nav className="hidden lg:flex items-center gap-8 mr-8">
          <button onClick={() => navigate("/find-work")} className="text-sm font-medium hover:text-primary transition-colors duration-fast">Browse Jobs</button>
          <button onClick={() => navigate("/for-professionals")} className="text-sm font-medium hover:text-primary transition-colors duration-fast">For Professionals</button>
          {user && (
            <button onClick={() => navigate("/my-jobs")} className="text-sm font-medium hover:text-primary transition-colors duration-fast">My Jobs</button>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-5">
          {/* Location */}
          <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground/80">
            <MapPin className="h-4 w-4" />
            <span>Pakistan</span>
          </div>

          {/* Notifications */}
          {user && (
            <Sheet>
              <SheetTrigger>
                <Button variant="ghost" size="sm" className="relative">
                  <Bell className="h-4 w-4" />
                  {notifications.filter((n) => n.unread).length > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center text-xs bg-destructive hover:bg-destructive">
                      {notifications.filter((n) => n.unread).length}
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>

              <SheetContent side="right" className="z-[9999] w-80 sm:w-96">
                <SheetHeader className="flex justify-between items-center">
                  <SheetTitle>Notifications</SheetTitle>
                  <Button variant="ghost" size="sm" className="text-xs text-muted-foreground" onClick={markAllAsRead}>Mark All as Read</Button>
                </SheetHeader>

                {/* Scrollable notifications container with light scrollbar */}
                <div className="mt-4 flex flex-col divide-y divide-muted/30 max-h-[400px] overflow-y-auto scrollbar-light">
                  {notifications.slice(0, visibleCount).map((n) => (
                    <div
                      key={n.id}
                      onClick={() => markAsRead(n.id)}
                      className={`flex items-start justify-between py-3 px-2 rounded cursor-pointer transition-colors
                        ${n.unread ? "bg-white dark:bg-background-light" : "bg-muted/50 dark:bg-muted/30"}
                        hover:bg-muted`}
                    >
                      <div className="flex items-center gap-3">
                        {/* Colored dot for new/old notifications */}
                        <span className={`h-3 w-3 rounded-full mt-1 ${n.unread ? "bg-destructive" : "bg-gray-300"}`}></span>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium text-foreground">{n.title}</span>
                          <span className="text-xs text-muted-foreground">{n.description}</span>
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground">{n.time}</span>
                    </div>
                  ))}

                  {visibleCount < notifications.length && (
                    <Button variant="outline" size="sm" className="mt-2 mx-auto w-full" onClick={loadMore}>
                      Load More
                    </Button>
                  )}
                </div>

              </SheetContent>
            </Sheet>
          )}

          {/* User Auth */}
          {user ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => navigate("/auth")}>Sign In</Button>
              <Button className="bg-gradient-primary hover:opacity-90 transition-opacity duration-fast shadow-md" onClick={() => navigate("/auth")}>Sign Up</Button>
            </>
          )}

          {/* Post Job */}
          {user && (
            <Button className="bg-gradient-primary hover:opacity-90 transition-opacity duration-fast shadow-md" onClick={() => navigate("/post-job")}>Post a Job</Button>
          )}

          {/* Mobile Menu */}
          <Button variant="ghost" size="sm" className="md:hidden"><Menu className="h-4 w-4" /></Button>
        </div>
      </div>
    </header>
  );
};

export default Header;
