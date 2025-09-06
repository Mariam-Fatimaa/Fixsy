import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, DollarSign, User, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface JobCardProps {
  job: {
    id: string;
    title: string;
    description: string;
    category: string;
    location: string;
    budget: {
      min: number;
      max: number;
    };
    postedTime: string;
    urgency: "low" | "medium" | "high";
    client: {
      name: string;
      avatar?: string;
      rating: number;
      jobsPosted: number;
    };
    bidsCount: number;
    images?: string[];
  };
}

const JobCard = ({ job }: JobCardProps) => {
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case "high":
        return "bg-destructive text-destructive-foreground";
      case "medium":
        return "bg-warning text-warning-foreground";
      default:
        return "bg-accent text-accent-foreground";
    }
  };

  return (
    <Card className="group hover:shadow-lg transition-all duration-normal cursor-pointer bg-gradient-card border-0">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs">
                {job.category}
              </Badge>
              <Badge className={`text-xs ${getUrgencyColor(job.urgency)}`}>
                {job.urgency} priority
              </Badge>
            </div>
            <h3 className="font-semibold text-lg group-hover:text-primary transition-colors duration-fast">
              {job.title}
            </h3>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-1 text-sm font-medium">
              <DollarSign className="h-4 w-4 text-accent" />
              <span>${job.budget.min} - ${job.budget.max}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="py-0">
        <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
          {job.description}
        </p>

        {job.images && job.images.length > 0 && (
          <div className="flex gap-2 mb-4">
            {job.images.slice(0, 3).map((image, index) => (
              <div key={index} className="w-16 h-16 rounded-lg bg-muted overflow-hidden">
                <img src={image} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
            {job.images.length > 3 && (
              <div className="w-16 h-16 rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground">
                +{job.images.length - 3}
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span>{job.location}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              <span>{job.postedTime}</span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <User className="h-4 w-4" />
            <span>{job.bidsCount} bids</span>
          </div>
        </div>
      </CardContent>

      <CardFooter className="pt-4">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <Avatar className="h-8 w-8">
              <AvatarImage src={job.client.avatar} />
              <AvatarFallback>{job.client.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-sm font-medium">{job.client.name}</p>
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Star className="h-3 w-3 fill-current text-accent" />
                <span>{job.client.rating.toFixed(1)}</span>
                <span>•</span>
                <span>{job.client.jobsPosted} jobs posted</span>
              </div>
            </div>
          </div>
          <Button size="sm" className="bg-gradient-primary hover:opacity-90 transition-opacity duration-fast">
            Place Bid
          </Button>
        </div>
      </CardFooter>
    </Card>
  );
};

export default JobCard;