import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  Star,
  Shield,
  Clock,
  CheckCircle2,
  Wrench,
  Home,
  Zap,
  Paintbrush,
  Droplets,
  Wind,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import heroImage from "@/assets/hero-services.jpg";
import JobBoard from "@/components/JobBoard";
import supabase from "@/integrations/supabase/client"; // ✅ default export

const Index = () => {
  const navigate = useNavigate();
  const { user } = useAuthContext();

  const [categoryCounts, setCategoryCounts] = useState<Record<string, number>>(
    {}
  );

  useEffect(() => {
    const fetchJobCounts = async () => {
      const { data: jobs, error } = await supabase
        .from("jobs")
        .select("id, category");

      if (error) {
        console.error("Error fetching jobs:", error);
        return;
      }

      const counts: Record<string, number> = {};
      jobs.forEach((job) => {
        const cat = job.category?.trim().toLowerCase();
        if (cat) {
          counts[cat] = (counts[cat] || 0) + 1;
        }
      });

      setCategoryCounts(counts);
    };

    fetchJobCounts();
  }, []);

  const features = [
    {
      icon: Shield,
      title: "Trusted Professionals",
      description:
        "All professionals are verified with background checks and reviews",
    },
    {
      icon: Clock,
      title: "Quick Response",
      description: "Get bids within hours and have your job completed fast",
    },
    {
      icon: CheckCircle2,
      title: "Quality Guaranteed",
      description: "100% satisfaction guarantee on all completed work",
    },
  ];

  const categories = [
    { icon: Wrench, name: "handyman" },
    { icon: Droplets, name: "plumbing" },
    { icon: Zap, name: "electrical" },
    { icon: Home, name: "cleaning" },
    { icon: Paintbrush, name: "painting" },
    { icon: Wind, name: "hvac" },
  ];

  const stats = [
    { value: "50K+", label: "Jobs Completed" },
    { value: "15K+", label: "Active Professionals" },
    { value: "4.9", label: "Average Rating" },
    { value: "24/7", label: "Support Available" },
  ];

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Header />

      {/* Hero Section */}
      <section className="relative py-16 sm:py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6 sm:space-y-8">
              <Badge className="bg-primary-light text-primary border-0">
                🚀 New: Instant booking available
              </Badge>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
                Connect with{" "}
                <span className="bg-gradient-primary bg-clip-text text-transparent">
                  Local Experts
                </span>{" "}
                for Any Job
              </h1>
              <p className="text-base sm:text-lg lg:text-xl text-muted-foreground leading-relaxed">
                From plumbing to painting, find trusted professionals in your
                area. Post your job, get competitive bids, and hire with
                confidence.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mt-4">
                <Button
                  size="lg"
                  className="bg-gradient-primary hover:opacity-90 transition-opacity duration-300 shadow-glow text-lg px-6 sm:px-8 py-4 sm:py-6"
                  onClick={() =>
                    user ? navigate("/post-job") : navigate("/auth")
                  }
                >
                  Post a Job
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="text-lg px-6 sm:px-8 py-4 sm:py-6 hover:bg-secondary-hover transition-colors duration-300"
                  onClick={() => navigate("/find-work")}
                >
                  Find Work
                </Button>
              </div>

              {/* Stats Section */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-6 justify-items-center">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-lg sm:text-2xl lg:text-3xl font-bold text-primary">
                      {stat.value}
                    </div>
                    <div className="text-xs sm:text-sm md:text-base text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative w-full flex justify-center lg:justify-end mt-8 lg:mt-0">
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
                    <div className="font-semibold text-sm sm:text-base">
                      4.9/5 Rating
                    </div>
                    <div className="text-xs sm:text-sm text-muted-foreground">
                      From 10K+ reviews
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 sm:py-16 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-4">
              Popular Service Categories
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Find the right professional for your needs
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <Card
                  key={index}
                  className="p-4 sm:p-6 text-center hover:shadow-lg transition-all duration-300 cursor-pointer group bg-gradient-card border-0"
                >
                  <div className="w-16 h-16 mx-auto mb-2 sm:mb-4 bg-gradient-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                    <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base mb-1 sm:mb-2 group-hover:text-primary transition-colors duration-300 capitalize">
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

      {/* Features Section */}
      <section className="py-12 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-4">
              Why Choose Fixsy?
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              We make finding and hiring local professionals simple and safe
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center space-y-4 px-4 sm:px-0">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto bg-gradient-primary rounded-2xl flex items-center justify-center">
                    <Icon className="w-6 h-6 sm:w-10 sm:h-10 text-primary-foreground" />
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold">
                    {feature.title}
                  </h3>
                  <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Jobs Section */}
      <section className="py-12 sm:py-16 bg-secondary/30">
        <div className="container mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold mb-2 sm:mb-4">
              Recent Job Opportunities
            </h2>
            <p className="text-base sm:text-lg text-muted-foreground">
              Start bidding on jobs that match your skills
            </p>
          </div>
          <JobBoard />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-20 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/90"></div>
        <div className="container mx-auto px-4 sm:px-6 lg:px-10 relative z-10 text-center">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary-foreground mb-4 sm:mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-base sm:text-lg lg:text-xl text-primary-foreground/90 mb-6 sm:mb-8 max-w-2xl mx-auto">
            Join thousands of homeowners already using Fixsy to get work done.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              variant="secondary"
              className="text-lg px-6 sm:px-8 py-4 sm:py-6"
              onClick={() => (user ? navigate("/post-job") : navigate("/auth"))}
            >
              Post Your First Job
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-lg px-6 sm:px-8 py-4 sm:py-6"
              onClick={() => navigate("/find-work")}
            >
              Find Work
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 sm:py-12 border-t">
        <div className="container mx-auto px-4 sm:px-6 lg:px-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="mb-6 sm:mb-0">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
                  <span className="text-sm font-bold text-primary-foreground">
                    F
                  </span>
                </div>
                <span className="text-lg sm:text-xl font-bold">Fixsy</span>
              </div>
              <p className="text-sm sm:text-base text-muted-foreground">
                Connecting communities with trusted local professionals for all
                your service needs.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-2 sm:mb-4">For Clients</h4>
              <ul className="space-y-1 sm:space-y-2 text-sm sm:text-base text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary transition-colors duration-200">
                    Post a Job
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors duration-200">
                    Browse Professionals
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors duration-200">
                    How It Works
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-2 sm:mb-4">Support</h4>
              <ul className="space-y-1 sm:space-y-2 text-sm sm:text-base text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-primary transition-colors duration-200">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors duration-200">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-primary transition-colors duration-200">
                    Trust & Safety
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-6 sm:mt-8 pt-4 text-center text-sm sm:text-base text-muted-foreground">
            <p>&copy; 2024 Fixsy. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
