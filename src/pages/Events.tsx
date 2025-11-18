import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Calendar, 
  Users, 
  MapPin, 
  Clock,
  Search,
  Filter,
  Star,
  Share2
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState, useEffect } from "react";
import api, { EventItem } from "@/lib/api";
import EventModal from "@/components/EventModal";
import EventCard from "@/components/EventCard";

const Events = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [collegeFilter, setCollegeFilter] = useState("all");
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    api.getEvents()
      .then((data) => {
        if (!mounted) return;
        setEvents(data);
      })
      .catch((err) => {
        console.error(err);
        if (!mounted) return;
        setError(err.message || "Failed to fetch events");
      })
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, []);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'hackathon':
        return 'bg-purple-100 text-purple-800';
      case 'cultural':
        return 'bg-pink-100 text-pink-800';
      case 'sports':
        return 'bg-orange-100 text-orange-800';
      case 'workshop':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredEvents = events.filter(event => {
    const matchesSearch = event.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         event.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === "all" || event.category === categoryFilter;
    const matchesDate = dateFilter === "all" ||
                       (dateFilter === "upcoming" && new Date(event.date) >= new Date()) ||
                       (dateFilter === "past" && new Date(event.date) < new Date());
    const matchesCollege = collegeFilter === "all" || event.college === collegeFilter;

    return matchesSearch && matchesCategory && matchesDate && matchesCollege;
  });

  const handleEventClick = (event: any) => {
    setSelectedEvent(event);
    setIsModalOpen(true);
  };

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Campus Events</h1>
            <p className="text-muted-foreground mt-2">
              Discover and join exciting events happening across campus
            </p>
          </div>
        </div>

        {/* Filters */}
        <Card className="border-0 bg-gradient-card shadow-card">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search events..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="hackathon">Hackathon</SelectItem>
                  <SelectItem value="cultural">Cultural</SelectItem>
                  <SelectItem value="sports">Sports</SelectItem>
                  <SelectItem value="workshop">Workshop</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="upcoming">Upcoming</SelectItem>
                  <SelectItem value="past">Past</SelectItem>
                </SelectContent>
              </Select>
              <Select value={collegeFilter} onValueChange={setCollegeFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="Filter by college" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Colleges</SelectItem>
                  <SelectItem value="Tech University">Tech University</SelectItem>
                  <SelectItem value="Arts College">Arts College</SelectItem>
                  <SelectItem value="Sports University">Sports University</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Events Grid - featured first */}
        {filteredEvents.length > 0 && (
          <div className="space-y-6">
            <div>
              {/* Featured */}
              <div className="hidden lg:block">
                <div onClick={() => handleEventClick(filteredEvents[0])}>
                  <EventCard {...filteredEvents[0]} onClick={() => handleEventClick(filteredEvents[0])} featured />
                </div>
              </div>
              {/* Grid for the rest */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
                {filteredEvents.slice(filteredEvents[0] ? 1 : 0).map((event) => (
                  <EventCard key={event.id} {...event} onClick={() => handleEventClick(event)} />
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {filteredEvents.length === 0 && (
          <Card className="border-0 bg-gradient-card shadow-card">
            <CardContent className="p-12 text-center">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-card-foreground mb-2">No events found</h3>
              <p className="text-muted-foreground">
                {searchTerm || categoryFilter !== "all" || dateFilter !== "all" || collegeFilter !== "all"
                  ? "Try adjusting your filters to see more events."
                  : "No events are currently available."}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Event Modal */}
        <EventModal
          event={selectedEvent}
          isOpen={isModalOpen}
          onClose={() => {
            setIsModalOpen(false);
            setSelectedEvent(null);
          }}
        />
      </div>
    </Layout>
  );
};

export default Events;
