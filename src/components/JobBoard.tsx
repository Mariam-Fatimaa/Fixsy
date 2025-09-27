import { useState, useEffect } from "react";
import JobCard from "@/components/JobCard";
import JobDetailsPage from "@/components/JobDetailsPage";
import { Job } from "@/components/Types/JobTypes";
import { Search, MapPin, Grid, List, ChevronDown } from "lucide-react";

interface JobBoardProps {
  jobs?: Job[];
}

interface Location {
  country: string;
  cities: string[];
}

const allLocations: Location[] = [
  { country: "Pakistan", cities: ["Karachi", "Lahore", "Islamabad", "Peshawar", "Quetta"] },
  { country: "USA", cities: ["New York", "Los Angeles", "Chicago", "Houston"] },
];

const ScrollableDropdown = ({
  options,
  selected,
  onSelect,
  detectLocation,
}: {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
  detectLocation: () => void;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-block w-full sm:w-auto">
      <button
        onClick={() => setOpen(!open)}
        className="w-full sm:w-auto inline-flex items-center border rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <MapPin className="absolute left-3 w-4 h-4 text-gray-400" />
        <span className="truncate max-w-xs">{selected || "Select Location"}</span>
        <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
      </button>

      {open && (
        <ul className="absolute z-10 mt-1 w-full sm:w-max max-h-48 overflow-y-auto bg-white border rounded-lg shadow-lg">
          <li
            onClick={() => {
              detectLocation();
              setOpen(false);
            }}
            className="px-4 py-2 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
          >
            Use my current location
          </li>
          {options.map((option) => (
            <li
              key={option}
              onClick={() => {
                onSelect(option);
                setOpen(false);
              }}
              className="px-4 py-2 hover:bg-blue-100 cursor-pointer whitespace-nowrap"
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const JobBoard = ({ jobs = [] }: JobBoardProps) => {
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentCountry, setCurrentCountry] = useState<string>("Pakistan");
  const [cities, setCities] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState<string>("All Locations");
  const [userCoords, setUserCoords] = useState<{ lat: number; lon: number } | null>(null);

  // 🔹 NEW: search state
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    const loc = allLocations.find((l) => l.country === currentCountry);
    if (loc) setCities(loc.cities);
  }, [currentCountry]);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords({ lat: latitude, lon: longitude });

        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
        );
        const data = await res.json();
        const country = data.address.country || "Pakistan";
        const city = data.address.city || data.address.town || data.address.village || "";

        setCurrentCountry(country);
        setSelectedCity(city);

        const loc = allLocations.find((l) => l.country === country);
        if (loc) setCities(loc.cities);
      },
      (err) => {
        console.error(err);
        alert("Unable to get your location");
      }
    );
  };

  const categories = ["All Categories", "Plumbing", "Electrical", "Cleaning", "Handyman", "HVAC", "Painting"];

  // 🔹 UPDATED: filter jobs by search + location
  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (selectedCity === `All over ${currentCountry}`) return true;
    if (selectedCity === "All Locations") return true;
    if (selectedCity === "Use my current location" && userCoords) return true;

    return (job.location_address ?? "") === selectedCity;
  });

  return (
    <div className="relative">
      {/* Filters */}
      <div className="bg-white rounded-xl shadow-md p-4 sm:p-6 mb-8 flex flex-col sm:flex-row gap-4 sm:gap-3 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row flex-1 gap-3 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs..."
              className="pl-10 border rounded-lg w-full py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)} // 🔹 added binding
            />
          </div>

          {/* Categories */}
          <div className="relative w-full sm:w-auto">
            <select className="appearance-none border rounded-lg py-2 px-4 pr-10 w-full sm:w-auto focus:outline-none focus:ring-2 focus:ring-blue-400">
              {categories.map((cat) => (
                <option key={cat} value={cat.toLowerCase()}>
                  {cat}
                </option>
              ))}
            </select>
            <svg
              className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>

          {/* Location Dropdown */}
          <ScrollableDropdown
            options={[`All over ${currentCountry}`, ...cities]}
            selected={selectedCity}
            onSelect={setSelectedCity}
            detectLocation={detectLocation}
          />
        </div>

        {/* View Mode Buttons */}
        <div className="flex gap-2 mt-2 sm:mt-0">
          <button
            className={`p-2 rounded-lg ${viewMode === "grid" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            onClick={() => setViewMode("grid")}
          >
            <Grid className="w-5 h-5" />
          </button>
          <button
            className={`p-2 rounded-lg ${viewMode === "list" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
            onClick={() => setViewMode("list")}
          >
            <List className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Job Grid/List */}
      <div
        className={`grid gap-6 ${
          viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "grid-cols-1"
        }`}
      >
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} onClick={setSelectedJob} />
          ))
        ) : (
          <p className="text-gray-500">No jobs found.</p>
        )}
      </div>

      {/* Job Details Panel */}
      {selectedJob && <JobDetailsPage job={selectedJob} onClose={() => setSelectedJob(null)} />}
    </div>
  );
};

export default JobBoard;
