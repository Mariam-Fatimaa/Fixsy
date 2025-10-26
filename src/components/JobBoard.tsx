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

// scrollable dropdown (location)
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
  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (isMobile) {
    return (
      <div className="w-full">
        <button
          onClick={() => setOpen(true)}
          className="relative w-full inline-flex items-center justify-between border rounded-lg py-2 pl-10 pr-4 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
        >
          <MapPin className="absolute left-3 w-4 h-4 text-gray-400" />
          <span className="truncate">{selected || "Select Location"}</span>
          <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
        </button>

        {open && (
          <>
            <div
              className="fixed inset-0 bg-black/40 z-40"
              onClick={() => setOpen(false)}
            />
            <div className="fixed left-0 right-0 bottom-0 z-50 bg-white rounded-t-xl shadow-lg max-h-[70vh] overflow-auto">
              <div className="p-4 border-b flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <h3 className="text-sm font-semibold">Select Location</h3>
                </div>
                <button className="text-sm text-gray-600" onClick={() => setOpen(false)}>
                  Close
                </button>
              </div>

              <ul className="p-2 space-y-1">
                <li
                  onClick={() => {
                    detectLocation();
                    setOpen(false);
                  }}
                  className="px-4 py-3 rounded-lg hover:bg-blue-50 cursor-pointer"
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
                    className="px-4 py-3 rounded-lg hover:bg-blue-50 cursor-pointer"
                  >
                    {option}
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full sm:w-auto">
      <button
        onClick={() => setOpen(!open)}
        className="relative w-full inline-flex items-center justify-between border rounded-lg py-2 pl-10 pr-4 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        <MapPin className="absolute left-3 w-4 h-4 text-gray-400" />
        <span className="truncate">{selected || "Select Location"}</span>
        <ChevronDown className="w-4 h-4 text-gray-400 ml-2" />
      </button>

      {open && (
        <ul className="absolute z-10 mt-1 w-full sm:w-max max-h-48 overflow-y-auto bg-white border rounded-lg shadow-lg">
          <li
            onClick={() => {
              detectLocation();
              setOpen(false);
            }}
            className="px-4 py-2 hover:bg-blue-100 cursor-pointer text-sm whitespace-nowrap"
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
              className="px-4 py-2 hover:bg-blue-100 cursor-pointer text-sm whitespace-nowrap"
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
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All Categories");

  useEffect(() => {
    const loc = allLocations.find((l) => l.country === currentCountry);
    if (loc) setCities(loc.cities);
  }, [currentCountry]);

  const detectLocation = () => {
    if (!navigator.geolocation) return alert("Geolocation not supported.");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setUserCoords({ lat: latitude, lon: longitude });
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const country = data.address?.country || "Pakistan";
          const city =
            data.address?.city || data.address?.town || data.address?.village || "";
          setCurrentCountry(country);
          setSelectedCity(city);
          const loc = allLocations.find((l) => l.country === country);
          if (loc) setCities(loc.cities);
        } catch {
          alert("Unable to resolve location");
        }
      },
      () => alert("Unable to get location")
    );
  };

  const categories = [
    "All Categories",
    "Plumbing",
    "Electrical",
    "Cleaning",
    "Handyman",
    "HVAC",
    "Painting",
  ];

  const filteredJobs = jobs.filter((job) => {
    const title = (job.title || "").toLowerCase();
    const desc = (job.description || "").toLowerCase();
    const cat = (job.category || "").toLowerCase();
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q || title.includes(q) || desc.includes(q) || cat.includes(q);
    const matchesCategory =
      selectedCategory === "All Categories" ||
      cat === selectedCategory.toLowerCase();

    if (!matchesSearch || !matchesCategory) return false;
    if (selectedCity === `All over ${currentCountry}`) return true;
    if (selectedCity === "All Locations") return true;
    if (selectedCity === "Use my current location" && userCoords) return true;
    return (job.location_address ?? "") === selectedCity;
  });

  return (
    <div className="relative px-4 sm:px-6 md:px-10">
      {/* Filter Section */}
      <div className="bg-white rounded-xl shadow-md p-3 sm:p-6 mb-6">
        <div className="flex flex-col lg:flex-row flex-wrap gap-3 lg:items-center">
          {/* Search Bar */}
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search jobs..."
              className="pl-10 border rounded-lg w-full py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Category Dropdown */}
          <div className="relative w-full sm:w-auto">
            <div className="flex items-center w-full">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="appearance-none border rounded-lg py-2 pl-4 pr-8 w-full text-sm focus:outline-none focus:ring-2 focus:ring-blue-400 bg-white text-gray-700 sm:min-w-[160px]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
            </div>
          </div>

          {/* Location Dropdown */}
          <div className="min-w-[160px] w-full sm:w-auto">
            <ScrollableDropdown
              options={[`All over ${currentCountry}`, ...cities]}
              selected={selectedCity}
              onSelect={setSelectedCity}
              detectLocation={detectLocation}
            />
          </div>

          {/* View toggle (always right-aligned on large) */}
          <div className="flex justify-end items-center gap-2 flex-1 lg:flex-none">
            <button
              aria-label="Grid view"
              className={`p-2 rounded-md ${viewMode === "grid"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600"
                }`}
              onClick={() => setViewMode("grid")}
            >
              <Grid className="w-5 h-5" />
            </button>
            <button
              aria-label="List view"
              className={`p-2 rounded-md ${viewMode === "list"
                ? "bg-blue-600 text-white"
                : "bg-gray-100 text-gray-600"
                }`}
              onClick={() => setViewMode("list")}
            >
              <List className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Job Cards */}
      <div
        className={`grid gap-6 ${viewMode === "grid"
          ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
          : "grid-cols-1"
          }`}
      >
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job) => (
            <JobCard key={job.id} job={job} onClick={setSelectedJob} />
          ))
        ) : (
          <p className="text-gray-500 text-center col-span-full">No jobs found.</p>
        )}
      </div>

      {selectedJob && (
        <JobDetailsPage job={selectedJob} onClose={() => setSelectedJob(null)} />
      )}
    </div>
  );
};

export default JobBoard;
