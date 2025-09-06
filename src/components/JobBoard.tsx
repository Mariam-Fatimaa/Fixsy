import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, MapPin, Grid, List } from "lucide-react";
import JobCard from "./JobCard";

interface JobBoardProps {
  jobs?: any[];
}

const JobBoard = ({ jobs = [] }: JobBoardProps) => {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  
  // Sample job data (fallback)
  const sampleJobs = [
    {
      id: "1",
      title: "Fix Leaking Kitchen Faucet",
      description: "My kitchen faucet has been leaking for a week now. Need someone to come and fix it ASAP. The leak is getting worse and I'm worried about water damage.",
      category: "Plumbing",
      location: "Manhattan, NY",
      budget: { min: 75, max: 150 },
      postedTime: "2 hours ago",
      urgency: "high" as const,
      client: {
        name: "Sarah Chen",
        rating: 4.8,
        jobsPosted: 12
      },
      bidsCount: 7,
      images: []
    },
    {
      id: "2", 
      title: "Deep Clean 3BR Apartment",
      description: "Looking for a professional cleaning service for my 3-bedroom apartment. Move-out cleaning required, including kitchen appliances, bathrooms, and all surfaces.",
      category: "Cleaning",
      location: "Brooklyn, NY", 
      budget: { min: 200, max: 400 },
      postedTime: "5 hours ago",
      urgency: "medium" as const,
      client: {
        name: "Mike Rodriguez",
        rating: 4.9,
        jobsPosted: 8
      },
      bidsCount: 12,
      images: []
    },
    {
      id: "3",
      title: "Install Ceiling Fan in Bedroom",
      description: "Need an electrician to install a ceiling fan in my master bedroom. I already have the fan, just need professional installation with proper wiring.",
      category: "Electrical",
      location: "Queens, NY",
      budget: { min: 100, max: 200 },
      postedTime: "1 day ago", 
      urgency: "low" as const,
      client: {
        name: "Jessica Park",
        rating: 4.7,
        jobsPosted: 5
      },
      bidsCount: 15,
      images: []
    }
  ];

  const displayJobs = jobs.length > 0 ? jobs : sampleJobs;
  const categories = ["All Categories", "Plumbing", "Electrical", "Cleaning", "Handyman", "HVAC", "Painting"];

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Find Your Next Job</h1>
        <p className="text-muted-foreground">Browse available jobs in your area and place competitive bids</p>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-lg p-6 mb-8 shadow-sm border">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Search jobs..." 
              className="pl-10"
            />
          </div>
          
          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category} value={category.toLowerCase()}>
                  {category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input 
              placeholder="Location" 
              className="pl-10"
            />
          </div>

          <Select>
            <SelectTrigger>
              <SelectValue placeholder="Budget Range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0-100">$0 - $100</SelectItem>
              <SelectItem value="100-300">$100 - $300</SelectItem>
              <SelectItem value="300-500">$300 - $500</SelectItem>
              <SelectItem value="500+">$500+</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="cursor-pointer hover:bg-secondary-hover">
              Urgent <span className="ml-1">×</span>
            </Badge>
            <Badge variant="secondary" className="cursor-pointer hover:bg-secondary-hover">
              Plumbing <span className="ml-1">×</span>
            </Badge>
            <Button variant="ghost" size="sm" className="text-muted-foreground">
              Clear all
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === "grid" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("grid")}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <p className="text-sm text-muted-foreground">
            Showing {displayJobs.length} jobs • Updated 2 minutes ago
          </p>
        </div>
        <Select>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Sort by: Newest First" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest First</SelectItem>
            <SelectItem value="budget-high">Highest Budget</SelectItem>
            <SelectItem value="budget-low">Lowest Budget</SelectItem>
            <SelectItem value="distance">Closest First</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Job Grid */}
      <div className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 lg:grid-cols-2 xl:grid-cols-3" : "grid-cols-1"}`}>
        {displayJobs.map((job) => (
          <JobCard key={job.id} job={job} />
        ))}
      </div>

      {/* Load More */}
      <div className="text-center mt-8">
        <Button variant="outline" size="lg">
          Load More Jobs
        </Button>
      </div>
    </div>
  );
};

export default JobBoard;