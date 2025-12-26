import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { BidProvider } from "./contexts/BidContext";
import { JobProvider } from "./contexts/JobContext";
import { ChatProvider } from "./contexts/ChatContext";
import { NotificationProvider } from "./contexts/NotificationContext";

import Index from "./pages/Index";
import Auth from "./pages/Auth";
import PostJob from "./pages/PostJob";
import MyJobs from "./pages/MyJobs";
import EditJob from "./pages/EditJob";
import FindWork from "./pages/FindWork";
import NotFound from "./pages/NotFound";
import MyProfile from "./pages/MyProfile";
import MyApplications from "./pages/MyApplications";
import SupportPage from "./pages/Support";

import ProtectedRoute from "./components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <BidProvider>
        <JobProvider>
          <ChatProvider>
            <NotificationProvider>
              <TooltipProvider>
                <Toaster />
                <Sonner />
                <BrowserRouter>
                  <Routes>
                    <Route path="/" element={<Index />} />
                    <Route path="/auth" element={<Auth />} />

                    <Route
                      path="/post-job"
                      element={
                        <ProtectedRoute>
                          <PostJob />
                        </ProtectedRoute>
                      }
                    />
                    
                    <Route path="/find-work" element={<FindWork />} />

                    <Route
                      path="/my-jobs"
                      element={
                        <ProtectedRoute>
                          <MyJobs />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-profile"
                      element={
                        <ProtectedRoute>
                          <MyProfile />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/my-applications"
                      element={
                        <ProtectedRoute>
                          <MyApplications />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/support"
                      element={
                        <ProtectedRoute>
                          <SupportPage/>
                        </ProtectedRoute>
                      }
                    />
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </BrowserRouter>
              </TooltipProvider>
            </NotificationProvider>
          </ChatProvider>
        </JobProvider>
      </BidProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
