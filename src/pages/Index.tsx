import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { 
  Search, 
  MapPin, 
  Star, 
  Shield, 
  Clock, 
  CheckCircle2,
  Wrench,
  Home,
  Zap,
  Paintbrush,
  Droplets,
  Wind
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "@/contexts/AuthContext";
import Header from "@/components/Header";
import heroImage from "@/assets/hero-services.jpg";
import JobBoard from "@/components/JobBoard";

const Index = () => {
  const navigate = useNavigate();
  const { user, signOut } = useAuthContext();
  const features = [
    {
      icon: Shield,
      title: "Trusted Professionals",
      description: "All professionals are verified with background checks and reviews"
    },
    {
      icon: Clock,
      title: "Quick Response",
      description: "Get bids within hours and have your job completed fast"
    },
    {
      icon: CheckCircle2,
      title: "Quality Guaranteed",
      description: "100% satisfaction guarantee on all completed work"
    }
  ];

  const categories = [
    { icon: Wrench, name: "Handyman", jobs: 245 },
    { icon: Droplets, name: "Plumbing", jobs: 189 },
    { icon: Zap, name: "Electrical", jobs: 156 },
    { icon: Home, name: "Cleaning", jobs: 312 },
    { icon: Paintbrush, name: "Painting", jobs: 98 },
    { icon: Wind, name: "HVAC", jobs: 87 }
  ];

  const stats = [
    { value: "50K+", label: "Jobs Completed" },
    { value: "15K+", label: "Active Professionals" },
    { value: "4.9", label: "Average Rating" },
    { value: "24/7", label: "Support Available" }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-hero opacity-10"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-6">
                <Badge className="bg-primary-light text-primary border-0">
                  🚀 New: Instant booking available
                </Badge>
                <h1 className="text-4xl lg:text-6xl font-bold leading-tight">
                  Connect with 
                  <span className="bg-gradient-primary bg-clip-text text-transparent"> Local Experts</span> for Any Job
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  From plumbing to painting, find trusted professionals in your area. Post your job, get competitive bids, and hire with confidence.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  className="bg-gradient-primary hover:opacity-90 transition-opacity duration-normal shadow-glow text-lg px-8 py-6"
                  onClick={() => user ? navigate('/post-job') : navigate('/auth')}
                >
                  Post a Job
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="text-lg px-8 py-6 hover:bg-secondary-hover transition-colors duration-normal"
                  onClick={() => navigate('/find-work')}
                >
                  Find Work
                </Button>
              </div>

              <div className="flex items-center gap-8 pt-4">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <div className="text-2xl lg:text-3xl font-bold text-primary">
                      {stat.value}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <img 
                src={heroImage} 
                alt="Professional services" 
                className="rounded-2xl shadow-xl w-full"
              />
              <div className="absolute -bottom-6 -left-6 bg-card p-4 rounded-xl shadow-lg border">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-gradient-primary rounded-lg flex items-center justify-center">
                    <Star className="w-6 h-6 text-primary-foreground fill-current" />
                  </div>
                  <div>
                    <div className="font-semibold">4.9/5 Rating</div>
                    <div className="text-sm text-muted-foreground">From 10K+ reviews</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Popular Service Categories</h2>
            <p className="text-xl text-muted-foreground">Find the right professional for your needs</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {categories.map((category, index) => {
              const Icon = category.icon;
              return (
                <Card key={index} className="p-6 text-center hover:shadow-lg transition-all duration-normal cursor-pointer group bg-gradient-card border-0">
                  <div className="w-16 h-16 mx-auto mb-4 bg-gradient-primary rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-normal">
                    <Icon className="w-8 h-8 text-primary-foreground" />
                  </div>
                  <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors duration-normal">
                    {category.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {category.jobs} jobs
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Why Choose Fixsy?</h2>
            <p className="text-xl text-muted-foreground">We make finding and hiring local professionals simple and safe</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center space-y-4">
                  <div className="w-20 h-20 mx-auto bg-gradient-primary rounded-2xl flex items-center justify-center">
                    <Icon className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <h3 className="text-xl font-semibold">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Jobs Section */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Recent Job Opportunities</h2>
            <p className="text-xl text-muted-foreground">Start bidding on jobs that match your skills</p>
          </div>
          <JobBoard />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-hero relative overflow-hidden">
        <div className="absolute inset-0 bg-primary/90"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-primary-foreground mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-8 max-w-2xl mx-auto">
            Join thousands of homeowners and professionals already using Fixsy to get work done.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary" 
              className="text-lg px-8 py-6 bg-background hover:bg-secondary-hover text-foreground"
              onClick={() => user ? navigate('/post-job') : navigate('/auth')}
            >
              Post Your First Job
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="text-lg px-8 py-6 border-primary-foreground text-primary-foreground hover:bg-primary-foreground hover:text-primary"
              onClick={() => navigate('/find-work')}
            >
              Join as Professional
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-primary">
                  <span className="text-sm font-bold text-primary-foreground">F</span>
                </div>
                <span className="text-xl font-bold">Fixsy</span>
              </div>
              <p className="text-muted-foreground">
                Connecting communities with trusted local professionals for all your service needs.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Clients</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Post a Job</a></li>
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Browse Professionals</a></li>
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">How It Works</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">For Professionals</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Find Work</a></li>
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Professional Dashboard</a></li>
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Success Stories</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Support</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Help Center</a></li>
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Contact Us</a></li>
                <li><a href="#" className="hover:text-primary transition-colors duration-fast">Trust & Safety</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 Fixsy. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;