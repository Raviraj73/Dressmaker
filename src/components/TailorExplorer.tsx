import React, { useState } from "react";
import { Star, MapPin, Feather, Sparkles, Filter, ChevronRight, MessageCircle, Ruler, Navigation, Search, HelpCircle } from "lucide-react";
import { Tailor, Measurements } from "../types";

interface TailorExplorerProps {
  tailors: Tailor[];
  onSelectTailorChat: (tailor: Tailor) => void;
  onPlaceOrder: (tailor: Tailor) => void;
  savedMeasurements: Measurements | null;
}

const SPECIALTY_FILTERS = ["All Specialties", "Suits & Tuxedos", "Bridal Gowns", "Sherwanis & Lehengas", "Nehru Jackets & Kurtas", "Evening Gowns"];
const CITY_FILTERS = ["All Cities", "Mumbai", "New Delhi", "Jaipur", "Bengaluru"];

export default function TailorExplorer({ tailors, onSelectTailorChat, onPlaceOrder, savedMeasurements }: TailorExplorerProps) {
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>("All Specialties");
  const [selectedCity, setSelectedCity] = useState<string>("All Cities");
  const [hoveredTailorId, setHoveredTailorId] = useState<string | null>(null);

  // Near me geolocation states
  const [searchCityQuery, setSearchCityQuery] = useState<string>("");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number; name: string } | null>(null);
  const [gpsLoading, setGpsLoading] = useState<boolean>(false);
  const [sortNearest, setSortNearest] = useState<boolean>(false);

  // Haversine formula for calculating distance in km
  const calculateDistance = (lat1: number, lng1: number, lat2?: number, lng2?: number): number | null => {
    if (lat2 === undefined || lng2 === undefined) return null;
    const R = 6371; // km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLng = ((lng2 - lng1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      console.warn("Geolocation is not supported by your browser interface.");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          name: "My GPS Coordinates"
        });
        setSortNearest(true);
        setGpsLoading(false);
      },
      (error) => {
        console.warn("GPS lookup was blocked or unsuccessful, simulating coordinate for New Delhi:", error);
        // Fallback simulated coordinate for customer in New Delhi (Connaught Place area)
        setUserLocation({
          lat: 28.6304,
          lng: 77.2177,
          name: "New Delhi Area (Simulated GPS)"
        });
        setSortNearest(true);
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const handleSearchCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchCityQuery.trim()) return;

    const query = searchCityQuery.toLowerCase().trim();
    if (query.includes("mumbai") || query.includes("bombay") || query.includes("bandra")) {
      setUserLocation({ lat: 19.0760, lng: 72.8777, name: "Mumbai, MH" });
      setSortNearest(true);
    } else if (query.includes("delhi") || query.includes("gurgaon") || query.includes("noida") || query.includes("ncr")) {
      setUserLocation({ lat: 28.6139, lng: 77.2090, name: "New Delhi, NCR" });
      setSortNearest(true);
    } else if (query.includes("jaipur") || query.includes("rajasthan") || query.includes("pink city")) {
      setUserLocation({ lat: 26.9124, lng: 75.7873, name: "Jaipur, RJ" });
      setSortNearest(true);
    } else if (query.includes("bengaluru") || query.includes("bangalore") || query.includes("karnataka")) {
      setUserLocation({ lat: 12.9716, lng: 77.5946, name: "Bengaluru, KA" });
      setSortNearest(true);
    } else {
      // Create a deterministic randomized coordinate for typing variation
      const randLat = 15.0 + (query.charCodeAt(0) % 15);
      const randLng = 72.0 + (query.charCodeAt(query.length - 1) % 8);
      setUserLocation({ lat: randLat, lng: randLng, name: searchCityQuery });
      setSortNearest(true);
    }
  };

  const handleClearLocation = () => {
    setUserLocation(null);
    setSearchCityQuery("");
    setSortNearest(false);
  };

  const processedTailors = tailors.map(tailor => {
    let distance: number | null = null;
    if (userLocation) {
      distance = calculateDistance(userLocation.lat, userLocation.lng, tailor.lat, tailor.lng);
    }
    return { ...tailor, distance };
  }).filter(tailor => {
    const cityMatch = selectedCity === "All Cities" || tailor.city.toLowerCase().includes(selectedCity.toLowerCase());
    
    let specialtyMatch = selectedSpecialty === "All Specialties";
    if (selectedSpecialty === "Suits & Tuxedos") {
      specialtyMatch = tailor.specialty.toLowerCase().includes("suits") || tailor.specialty.toLowerCase().includes("tuxedos");
    } else if (selectedSpecialty === "Bridal Gowns") {
      specialtyMatch = tailor.specialty.toLowerCase().includes("bridal") || tailor.specialty.toLowerCase().includes("gowns");
    } else if (selectedSpecialty === "Sherwanis & Lehengas") {
      specialtyMatch = tailor.specialty.toLowerCase().includes("sherwanis") || tailor.specialty.toLowerCase().includes("lehengas");
    } else if (selectedSpecialty === "Nehru Jackets & Kurtas") {
      specialtyMatch = tailor.specialty.toLowerCase().includes("kurta") || tailor.specialty.toLowerCase().includes("nehru");
    } else if (selectedSpecialty === "Evening Gowns") {
      specialtyMatch = tailor.specialty.toLowerCase().includes("evening") || tailor.supportedStyles.includes("Evening Gown");
    }

    return cityMatch && specialtyMatch;
  });

  // Sort by geographic distance if sortNearest is toggled on
  if (sortNearest && userLocation) {
    processedTailors.sort((a, b) => {
      if (a.distance === null) return 1;
      if (b.distance === null) return -1;
      return a.distance - b.distance;
    });
  }

  return (
    <div id="tailor-explorer" className="space-y-6">
      
      {/* Geolocation Proximity Search Console Widget */}
      <div className="bg-gradient-to-br from-amber-500/10 via-slate-900 to-slate-900 border border-amber-500/20 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-amber-500/15 text-amber-500 rounded-xl">
              <Navigation className="w-4.5 h-4.5 animate-pulse" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-100 font-sans">Find Tailors Near You</h4>
              <p className="text-[10px] text-slate-400">Search by city, zipcode, or fetch precise GPS distance parameters.</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={handleUseMyLocation}
              disabled={gpsLoading}
              className="bg-amber-500 font-bold hover:bg-amber-600 disabled:bg-amber-500/50 text-slate-950 text-xs py-1.5 px-3.5 rounded-xl transition flex items-center space-x-1.5 shadow-md cursor-pointer disabled:cursor-not-allowed"
            >
              <Navigation className="w-3.5 h-3.5 fill-current" />
              <span>{gpsLoading ? "Acquiring coordinates..." : "Use My Location"}</span>
            </button>
            {userLocation && (
              <button
                onClick={handleClearLocation}
                className="bg-slate-800 text-slate-300 hover:text-white border border-slate-750 text-[10px] py-1 px-2.5 rounded-lg transition hover:bg-slate-700 cursor-pointer"
              >
                Clear Location
              </button>
            )}
          </div>
        </div>

        {/* Location Enter Text Input Form */}
        <form onSubmit={handleSearchCity} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchCityQuery}
              onChange={(e) => setSearchCityQuery(e.target.value)}
              placeholder="Type your state or nearby city (e.g. Mumbai, New Delhi, Jaipur, Bengaluru)..."
              className="w-full bg-slate-950/80 hover:bg-slate-950 border border-slate-800 focus:border-amber-500 outline-none p-2.5 pl-10 rounded-xl text-xs text-slate-100 placeholder-slate-500 transition"
            />
          </div>
          <button
            type="submit"
            className="bg-slate-800 hover:bg-slate-705 border border-slate-700 hover:border-slate-500 text-xs text-slate-200 hover:text-white px-4 rounded-xl font-medium transition cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Proximity status feedback alignment badge */}
        {userLocation && (
          <div className="bg-slate-950 p-2.5 rounded-xl border border-slate-850 flex items-center justify-between text-xs leading-normal">
            <div className="flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-ping" />
              <span className="text-slate-400">Centered Location:</span>
              <span className="text-amber-400 font-bold">{userLocation.name}</span>
              <span className="text-slate-500 text-[10px] font-mono">({userLocation.lat.toFixed(3)}°N, {userLocation.lng.toFixed(3)}°E)</span>
            </div>
            
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 text-[11px]">Sort Nearest:</span>
              <button 
                onClick={() => setSortNearest(!sortNearest)}
                className={`text-[10px] uppercase font-mono px-2 py-0.5 rounded font-bold border transition ${
                  sortNearest 
                    ? "bg-amber-500/10 text-amber-400 border-amber-500/30" 
                    : "bg-slate-900 text-slate-500 border-transparent hover:border-slate-750"
                }`}
              >
                {sortNearest ? "Enabled" : "Disabled"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Search Filter Strip */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-slate-800 rounded-lg text-amber-500">
            <Filter className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-200">Refine Your Search</h4>
            <p className="text-[10px] text-slate-400">Discover premium custom couturiers across India</p>
          </div>
        </div>

        {/* Filter Badges */}
        <div className="flex flex-col space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {SPECIALTY_FILTERS.map(spec => (
              <button
                key={spec}
                onClick={() => setSelectedSpecialty(spec)}
                className={`px-3 py-1 rounded-full text-[10px] font-medium transition cursor-pointer ${
                  selectedSpecialty === spec
                    ? "bg-amber-500 text-slate-950 font-semibold"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CITY_FILTERS.map(city => (
              <button
                key={city}
                onClick={() => setSelectedCity(city)}
                className={`px-3 py-0.5 rounded-full text-[10px] font-medium transition cursor-pointer ${
                  selectedCity === city
                    ? "bg-amber-500/20 text-amber-400 border border-amber-500/30"
                    : "bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200 hover:border-slate-700"
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>
      </div>

      {savedMeasurements && (
        <div className="bg-gradient-to-r from-emerald-500/10 to-transparent border border-emerald-500/20 rounded-xl p-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-2 rounded-lg">
              <Ruler className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-400 block font-bold">Smart Profiling Active</span>
              <p className="text-xs text-slate-300">
                Extracted measurements (Chest: <strong className="text-slate-100">{savedMeasurements.chest}</strong>, Waist: <strong className="text-slate-100">{savedMeasurements.waist}</strong>) can be instantly passed down to any of these designers.
              </p>
            </div>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded border border-emerald-500/15 font-mono">Ready to stitch</span>
        </div>
      )}

      {/* Tailor Grid cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {processedTailors.map(tailor => (
          <div
            key={tailor.id}
            onMouseEnter={() => setHoveredTailorId(tailor.id)}
            onMouseLeave={() => setHoveredTailorId(null)}
            className={`bg-slate-900 border rounded-2xl overflow-hidden shadow-xl transition-all duration-300 transform ${
              hoveredTailorId === tailor.id
                ? "border-amber-500/30 bg-gradient-to-b from-slate-900 via-slate-900 to-amber-500/5 -translate-y-1 shadow-2xl shadow-amber-500/5"
                : "border-slate-800"
            }`}
          >
            {/* Portfolio Header Mock */}
            <div className="relative h-44 bg-slate-950 overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-950/40 to-transparent z-10" />
              <img
                src={
                  tailor.id === "tailor-1"
                    ? "https://images.unsplash.com/photo-1594552072238-b8a33785b261?w=500&q=80"
                    : tailor.id === "tailor-2"
                    ? "https://images.unsplash.com/photo-1593032465175-481ac7f401a0?w=500&q=80"
                    : tailor.id === "tailor-3"
                    ? "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=500&q=80"
                    : "https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&q=80"
                }
                alt="Studio Showcase"
                className="w-full h-full object-cover opacity-60 transition-transform duration-500 transform hover:scale-105"
              />
              
              {/* Star Rating & Distance Indicator Badge overlays */}
              <div className="absolute top-4 right-4 z-20 flex flex-col items-end space-y-1.5">
                <div className="flex items-center space-x-1 bg-slate-900/90 backdrop-blur-md px-2.5 py-1 rounded-full border border-slate-800 shadow">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-current" />
                  <span className="text-xs font-bold text-slate-100">{tailor.rating}</span>
                </div>
                {tailor.distance !== null && tailor.distance !== undefined && (
                  <div className="bg-amber-500 text-slate-950 text-[10px] font-bold px-2 py-0.5 rounded-full select-none shadow">
                    {tailor.distance < 1 
                      ? "Within 1 km" 
                      : `${tailor.distance.toFixed(1)} km away`}
                  </div>
                )}
              </div>

              {/* Specialty Tag overlay */}
              <div className="absolute bottom-4 left-4 z-20">
                <span className="inline-flex items-center space-x-1.5 text-[9px] uppercase tracking-wider font-mono bg-amber-500 text-slate-950 px-2.5 py-1 rounded-md font-extrabold shadow-lg">
                  <Feather className="w-3 h-3" />
                  <span>{tailor.specialty.split(",")[0]}</span>
                </span>
              </div>
            </div>

            {/* Core Info */}
            <div className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-100 hover:text-amber-400 transition cursor-pointer">{tailor.name}</h3>
                  <div className="flex items-center space-x-1 text-slate-400 mt-1">
                    <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-amber-500" />
                    <span className="text-xs">{tailor.city}</span>
                  </div>
                </div>

                <span className="font-mono text-xs text-amber-500 font-bold bg-amber-500/15 py-1 px-2.5 rounded border border-amber-500/20">
                  {tailor.pricing}
                </span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">{tailor.bio}</p>

              {/* Supported garment styles tags */}
              <div className="space-y-2">
                <span className="text-[9px] font-mono tracking-wider uppercase text-slate-500 block">Stitching Catalogs:</span>
                <div className="flex flex-wrap gap-1">
                  {tailor.supportedStyles.map(style => (
                    <span
                      key={style}
                      className="text-[10px] bg-slate-950 text-slate-300 font-sans border border-slate-800/80 px-2.5 py-0.5 rounded"
                    >
                      {style}
                    </span>
                  ))}
                </div>
              </div>

              {/* Proximity Detail Badge */}
              {tailor.distance !== null && tailor.distance !== undefined && (
                <div className="bg-slate-950/60 p-2 rounded-xl border border-slate-850/65 flex justify-between items-center text-[10px] text-slate-400">
                  <span>Proximity Range:</span>
                  <span className="text-amber-400 font-mono font-bold">{tailor.distance.toFixed(2)} kilometers away</span>
                </div>
              )}

              {/* Row of interactions */}
              <div className="flex gap-2 pt-4 border-t border-slate-800/60">
                <button
                  onClick={() => onSelectTailorChat(tailor)}
                  className="flex-1 border border-slate-800 hover:border-slate-700 hover:bg-slate-850 px-3 py-2 text-slate-300 font-sans text-xs rounded-xl flex items-center justify-center space-x-2 transition cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-amber-500" />
                  <span>Consult Stylist</span>
                </button>
                <button
                  onClick={() => onPlaceOrder(tailor)}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-3 py-2 text-xs rounded-xl shadow-lg transition flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  <span>Book Custom Fitting</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {processedTailors.length === 0 && (
          <div className="col-span-2 text-center py-16 bg-slate-900 border border-slate-800 rounded-2xl">
            <Sparkles className="w-8 h-8 text-slate-600 mx-auto mb-3" />
            <span className="text-xs text-slate-400 block">No master couturiers match references in this coordinate.</span>
            <button
              onClick={() => {
                setSelectedSpecialty("All Specialties");
                setSelectedCity("All Cities");
                handleClearLocation();
              }}
              className="text-amber-500 text-[11px] underline mt-1.5 focus:outline-none"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
