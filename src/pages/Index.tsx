import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Star,
  Wrench,
  Zap,
  Home,
  Paintbrush,
  Droplets,
  Wind,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import heroImage from "@/assets/hero-services.jpg";
import JobBoard from "@/components/JobBoard";
import supabase from "@/integrations/supabase/client";
import { Job } from "@/components/Types/JobTypes";

// Hook for scroll animation
const useInView = (ref: React.RefObject<HTMLElement>, rootMargin = "0px") => {
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsInView(true);
      },
      { threshold: 0.1, rootMargin }
    );

    observer.observe(ref.current);

    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [ref, rootMargin]);

  return isInView;
};

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>({});
  const [recentJobs, setRecentJobs] = useState<Job[]>([]);
  const [isRecentLoading, setIsRecentLoading] = useState(true);

  // Refs for sections
  const heroRef = useRef<HTMLElement>(null);
  const categoriesRef = useRef<HTMLElement>(null);
  const jobsRef = useRef<HTMLElement>(null);
  const ctaRef = useRef<HTMLElement>(null);

  const inViewHero = useInView(heroRef);
  const inViewCategories = useInView(categoriesRef);
  const inViewJobs = useInView(jobsRef);
  const inViewCTA = useInView(ctaRef);

  // Fetch category counts
  useEffect(() => {
    const fetchJobCounts = async () => {
      const { data: jobs, error } = await supabase.from("jobs").select("id, category");
      if (error) return console.error(error);

      const counts: Record<string, number> = {};
      jobs.forEach((job) => {
        const cat = job.category?.trim().toLowerCase();
        if (cat) counts[cat] = (counts[cat] || 0) + 1;
      });
      setCategoryCounts(counts);
    };
    fetchJobCounts();
  }, []);

  // Fetch recent jobs
  useEffect(() => {
    const fetchRecentJobs = async () => {
      try {
        const { data, error } = await supabase
          .from("jobs")
          .select(`
            id,
            title,
            description,
            category,
            proposed_price,
            location_address,
            created_at,
            images,
            client_id,
            profiles:profiles!jobs_client_profile_fkey (
              full_name,
              avatar_url
            )
          `)
          .eq("status", "open")
          .order("created_at", { ascending: false })
          .limit(5);

        if (error) throw error;

        const jobsMapped: Job[] =
          data?.map((job: any) => ({
            id: job.id,
            title: job.title,
            description: job.description,
            category: job.category,
            proposed_price: job.proposed_price,
            location_address: job.location_address,
            created_at: job.created_at,
            images: job.images ?? [],
            client_id: job.client_id,
            profiles: job.profiles
              ? {
                full_name: job.profiles.full_name ?? null,
                avatar_url: job.profiles.avatar_url ?? null,
              }
              : null,
          })) || [];

        setRecentJobs(jobsMapped);
      } catch (error) {
        console.error(error);
      } finally {
        setIsRecentLoading(false);
      }
    };
    fetchRecentJobs();
  }, []);

  const categories = [
    { icon: Wrench, name: "Handyman" },
    { icon: Droplets, name: "Plumbing" },
    { icon: Zap, name: "Electrical" },
    { icon: Home, name: "Cleaning" },
    { icon: Paintbrush, name: "Painting" },
    { icon: Wind, name: "HVAC" },
  ];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden flex flex-col space-y-16 sm:space-y-20">
      <Header />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className={`relative py-16 sm:py-20 lg:py-32 overflow-hidden transition-all duration-1000 transform ${inViewHero ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
      >
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center text-center lg:text-left">
          <div className="space-y-6 sm:space-y-8">
            <Badge className="bg-primary-light text-primary border-0">
              🚀 New: Instant Booking
            </Badge>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
              {user ? (
                <>
                  Welcome back,{" "}
                  <span className="bg-gradient-primary bg-clip-text text-transparent">
                    {user.user_metadata?.full_name || "Professional"}!
                  </span>
                </>
              ) : (
                <>
                  Connect with{" "}
                  <span className="bg-gradient-primary bg-clip-text text-transparent">
                    Local Experts
                  </span>{" "}
                  for Any Job
                </>
              )}
            </h1>

            <p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed">
              {user
                ? "Ready to start your next project? Post a job and let professionals reach out to you instantly."
                : "From plumbing to painting, find trusted professionals near you. Post your job, get competitive bids, and hire confidently."}
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-6 justify-center lg:justify-start">
              {!user && (
                <Button
                  type="button"
                  size="lg"
                  className="px-6 sm:px-8 py-4 sm:py-6 rounded-xl font-semibold text-white bg-gradient-to-r from-[#6B46C1] to-[#805AD5] shadow-lg transition duration-300 transform hover:scale-105 hover:from-[#5A3EB0] hover:to-[#6F42C1]"
                  onClick={() => navigate("/auth?tab=signup")}
                >
                  Get Started
                </Button>
              )}

              <Button
                type="button"
                size="lg"
                className="px-6 sm:px-8 py-4 sm:py-6 rounded-xl font-semibold text-white bg-[#4C51BF] shadow-lg transition duration-300 transform hover:scale-105 hover:bg-[#3C3F9F]"
                onClick={() => (user ? navigate("/post-job") : navigate("/auth"))}
              >
                {user ? "Post a New Job" : "Post a Job"}
              </Button>
            </div>

          </div>

          <div className="relative w-full flex justify-center mt-8 lg:mt-0">
            <img
              src={heroImage}
              alt="Professional services"
              className="rounded-2xl shadow-xl w-full max-w-md lg:max-w-full object-cover"
            />
            <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-lg border w-64 sm:w-72">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                  <Star className="w-6 h-6 text-primary-foreground fill-current" />
                </div>
                <div>
                  <div className="font-semibold text-sm sm:text-base">4.9/5 Rating</div>
                  <div className="text-xs sm:text-sm text-muted-foreground">
                    From 10K+ reviews
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section
        ref={categoriesRef}
        className={`py-12 sm:py-16 transition-all duration-1000 transform ${inViewCategories ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-10 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            Popular Service Categories
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-8">
            Find the right professional for your needs
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 justify-items-center">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <Card
                  key={index}
                  style={{ transitionDelay: `${index * 100}ms` }}
                  className={`p-4 sm:p-6 text-center hover:shadow-lg transition-all duration-500 transform ${inViewCategories ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
                    } group bg-gradient-card border-0`}
                >
                  <div className="w-16 h-16 mx-auto mb-3 sm:mb-4 bg-gradient-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base mb-1 group-hover:text-primary transition-colors duration-300 capitalize">
                    {category.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-muted-foreground">
                    {categoryCounts[category.name.toLowerCase()] || 0} jobs
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Jobs Section */}
      <section
        ref={jobsRef}
        className={`py-12 sm:py-16 transition-all duration-1000 transform ${inViewJobs ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
      >
        <div className="container mx-auto px-4 sm:px-6 lg:px-10 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-4">
            Recent Job Opportunities
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground mb-8">
            Start bidding on jobs that match your skills
          </p>

          {isRecentLoading ? (
            <p className="text-gray-500">Loading recent jobs...</p>
          ) : recentJobs.length > 0 ? (
            <JobBoard jobs={recentJobs} />
          ) : (
            <p className="text-gray-500">No recent jobs available.</p>
          )}

          <div className="mt-8 text-center">
            <Button
              type="button"
              size="lg"
              onClick={() => navigate("/find-work")}
              className="px-6 sm:px-8 py-4 sm:py-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-lg shadow-glow hover:opacity-90 transition-opacity duration-300"
            >
              Browse All Jobs
            </Button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        ref={ctaRef}
        className={`py-16 sm:py-20 bg-gradient-hero relative overflow-hidden text-center transition-all duration-1000 transform ${inViewCTA ? "opacity-100 translate-y-0" : "opacity-0 translate-y-10"
          }`}
      >
        <div className="absolute inset-0 bg-primary/90"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-foreground mb-4 sm:mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-primary-foreground/90 mb-6 sm:mb-8 max-w-md sm:max-w-2xl mx-auto">
            Join thousands of homeowners already using Fixsy to get work done.
          </p>
          <Button
            type="button"
            size="lg"
            className="bg-white text-black text-lg px-6 sm:px-8 py-4 sm:py-6 shadow-glow border border-gray-200 hover:bg-gray-100 transition"
            onClick={() => (user ? navigate("/post-job") : navigate("/auth"))}
          >
            Post Your First Job
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 sm:py-12 border-t text-center text-sm sm:text-base text-muted-foreground">
        <p>&copy; 2024 Fixsy. All rights reserved.</p>
      </footer>
    </div>
  );
};

export default Index;
