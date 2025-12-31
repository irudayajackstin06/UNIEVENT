import Layout from "@/components/Layout";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  Users,
  Star,
  Clock,
  MapPin,
  Bell,
  Settings,
  BookOpen,
  Trophy,
  TrendingUp,
  Filter,
  Search,
  Zap, // New icon for Recommendations
  MessageSquare, // New icon for Messages
  ChevronRight, // For 'View All' buttons
  MessageCircle, // AI Chat icon
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { addRegistration, getRegistrationsByStudent } from "@/lib/approvals";
import { useState, useEffect } from "react";
import api, { EventItem, StatItem } from "@/lib/api";
import EventModal from "@/components/EventModal";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { getAuthUser } from "@/lib/auth"; // Assuming this is defined
import { AIChatDialog } from "@/components/AIChatDialog";

// --- Helper Functions (Expanded) ---

const getStatusColor = (status: string) => {
  switch (status) {
    case 'registered':
      return 'bg-green-100 text-green-800 hover:bg-green-200';
    case 'interested':
      return 'bg-blue-100 text-blue-800 hover:bg-blue-200';
    case 'open': // New status for open recommendations
      return 'bg-indigo-100 text-indigo-800 hover:bg-indigo-200';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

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
    case 'competition': // New category color
        return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// --- Main Component ---

const StudentDashboard = () => {
    // Simulated auth user for initial calculation
    const userEmail = getAuthUser()?.email;
    const userName = userEmail ? userEmail.split("@")[0] : 'Welcome';
  const navigate = useNavigate();

    // Mock functions for quick actions
    const handleQuickAction = (action: string) => {
        // In a real app, this would use react-router-dom's useNavigate
        console.log(`Navigating to ${action} route...`);
        alert(`Quick Action: ${action.charAt(0).toUpperCase() + action.slice(1)} functionality triggered!`);
    };

    // All original data structures
    const stats = [
        {
            title: "Events Attended",
            value: "12",
            icon: Calendar,
            color: "text-blue-600",
            bgColor: "bg-blue-50",
            change: "+3 this month"
        },
        {
            title: "People Met",
            value: "89",
            icon: Users,
            color: "text-green-600",
            bgColor: "bg-green-50",
            change: "+12 this month"
        },
        {
            title: "Favorites",
            value: "7",
            icon: Star,
            color: "text-yellow-600",
            bgColor: "bg-yellow-50",
            change: "+2 this month"
        },
        {
            title: "Achievements",
            value: "4",
            icon: Trophy,
            color: "text-purple-600",
            bgColor: "bg-purple-50",
            change: "+1 this month"
        }
    ];

  // fetch upcoming events, recommendations and stats from API
  const [upcomingEvents, setUpcomingEvents] = useState<EventItem[]>([]);
  const [recommendations, setRecommendations] = useState<EventItem[]>([]);
  const [loadingEvents, setLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);
  const [statsData, setStatsData] = useState<StatItem[] | null>(null);
  const [loadingStats, setLoadingStats] = useState(true);

  // modal state for event details
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

    useEffect(() => {
      let mounted = true;
      setLoadingEvents(true);
      setLoadingStats(true);

      api.getEvents()
        .then((data) => { if (!mounted) return; setUpcomingEvents(data); })
        .catch((e) => { console.error(e); if (!mounted) return; setEventsError(String(e)); })
        .finally(() => mounted && setLoadingEvents(false));

      api.getRecommendations()
        .then((data) => { if (!mounted) return; setRecommendations(data); })
        .catch((e) => { console.error(e); })

      api.getStats()
        .then((s) => { if (!mounted) return; setStatsData(s); })
        .catch((e) => { console.error(e); })
        .finally(() => mounted && setLoadingStats(false));

      return () => { mounted = false; };
    }, []);

    const recentActivity = [
        {
            action: "Registered for",
            event: "Web Development Workshop",
            time: "2 hours ago",
            type: "registration"
        },
        {
            action: "Favorited",
            event: "Cultural Fest - Harmony 2024",
            time: "1 day ago",
            type: "favorite"
        },
        {
            action: "Attended",
            event: "Tech Talk Series",
            time: "3 days ago",
            type: "attendance"
        },
        {
            action: "Earned achievement",
            event: "Event Enthusiast",
            time: "1 week ago",
            type: "achievement"
        }
    ];

    const quickActions = [
        { title: "Browse Events", icon: Calendar, action: "browse" },
        { title: "My Schedule", icon: Clock, action: "schedule" },
        { title: "Favorites", icon: Star, action: "favorites" },
        { title: "Achievements", icon: Trophy, action: "achievements" }
    ];

    const [registeredByUser, setRegisteredByUser] = useState(() => getRegistrationsByStudent(userEmail ?? ""));

    useEffect(() => {
      setRegisteredByUser(getRegistrationsByStudent(userEmail ?? ""));
    }, [userEmail]);

    const isClosed = (event: any) => {
      if (event.registrationClose) {
        const closeDate = new Date(event.registrationClose);
        if (closeDate.getTime() < Date.now()) return true;
      }
      if (typeof event.participants === 'number' && typeof event.maxParticipants === 'number') {
        if (event.participants >= event.maxParticipants) return true;
      }
      return false;
    };

    const handleRegister = (event: any) => {
      if (!userEmail) {
        alert('Please login to register');
        return;
      }

      if (isClosed(event)) {
        alert('Registration closed for this event');
        return;
      }

      const res = addRegistration({ event: event.title, eventId: event.id, student: userEmail, dept: '', year: '', time: new Date().toISOString(), status: 'Pending' });
      if (!res.ok) {
        alert(res.message || 'Could not register');
      } else {
        alert('Registration submitted. Waiting for approval.');
        // refresh local registrations for UI
        setRegisteredByUser(getRegistrationsByStudent(userEmail ?? ""));
      }
    };

    // Normalize stats source to always be an array to avoid runtime .map errors
    const statsList: any[] = (() => {
      if (statsData && !loadingStats) {
        if (Array.isArray(statsData)) return statsData as any[];
        if (statsData && typeof statsData === 'object' && Array.isArray((statsData as any).data)) return (statsData as any).data;
        return Array.isArray(statsData) ? statsData as any[] : [];
      }
      return stats;
    })();

    return (
      <Layout>
        {/* AI Chat Button */}
        <Button
          onClick={() => setChatOpen(true)}
          className="fixed bottom-6 right-6 rounded-full h-14 w-14 p-0 shadow-lg bg-gradient-primary hover:opacity-90 z-40"
          title="Chat with AI Assistant"
        >
          <MessageCircle className="h-6 w-6" />
        </Button>

        {/* AI Chat Dialog */}
        <AIChatDialog open={chatOpen} onOpenChange={setChatOpen} />

        <div className="space-y-8">
          
          {/* --- Polished Header & Search --- */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            
            {/* User Profile Info */}
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarFallback className="bg-primary text-primary-foreground">
                    {userName.split(" ").map(n => n[0]).join("").toUpperCase().substring(0, 2)}
                </AvatarFallback>
              </Avatar>

              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">Hello, {userName}! 👋</h1>
                <p className="text-sm text-muted-foreground mt-1">Ready to discover your next opportunity?</p>

                {/* Activity progress (profile completion) */}
                <div className="mt-3 w-72">
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-xs text-muted-foreground">Profile Completion</div>
                    <div className="text-xs font-medium">72%</div>
                  </div>
                  <div className="w-full">
                    <div className="h-2 rounded-full bg-muted/30 overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-purple-400 to-indigo-500" style={{ width: '72%' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions: Search, Notifications, Settings */}
            <div className="flex flex-col md:flex-row items-center gap-3 w-full md:w-auto">
                {/* Search Bar (New Feature) */}
                <div className="relative w-full md:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Find events, people, or topics..." className="pl-10" />
                </div>
                <Link to="/Notification">
                {/* Notification and Settings Buttons (Enhanced) */}
                <Button variant="outline" size="icon" className="h-10 w-10 relative">
                    <Bell className="h-5 w-5" />
                    <Badge variant="destructive" className="absolute top-0 right-0 h-3 w-3 p-0 flex items-center justify-center text-[8px] transform translate-x-1 -translate-y-1">3</Badge>
                </Button>
                </Link>
                <Link to="/setting">
                <Button variant="outline" size="icon" className="h-10 w-10">
                    <Settings className="h-5 w-5" />
                </Button>
                </Link>
            </div>
          </div>
          
          {/* --- Stats Grid --- */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {statsList.map((stat: any, index: number) => {
              const Icon = stat.icon || (stat.title && {
                'Total Events': Calendar,
                'Approved Events': Users,
                'Pending Approvals': Bell,
                'Avg. Participants': TrendingUp,
              }[stat.title]) || Calendar;
              const displayValue = typeof stat.value === 'number' ? String(stat.value) : stat.value;
              return (
                <Card key={index} className="border-0 bg-gradient-card shadow-card hover:shadow-elevated transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">
                          {stat.title}
                        </p>
                        <p className="text-3xl font-bold text-card-foreground">
                          {displayValue}
                        </p>
                        {stat.change && (
                          <p className="text-xs font-medium text-green-500 mt-1">
                            {stat.change}
                          </p>
                        )}
                      </div>
                      <div className={`p-3 rounded-full bg-muted/10 shadow-md`}>
                        <Icon className={`h-6 w-6 text-muted-foreground`} />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* --- Main Content Area: Upcoming, Recommendations, Activity/Actions --- */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* --- Upcoming Events (Registered/Interested) - Col 1/3 --- */}
            <div className="lg:col-span-2 space-y-8"> 
                <Card className="border-0 bg-gradient-card shadow-card">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5 text-primary" />
                                My Calendar: Upcoming Events
                            </CardTitle>
              <Button variant="link" size="sm" className="text-primary hover:text-primary/80" onClick={() => navigate('/events')}>
                View Full Schedule <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {loadingEvents ? (
                          // simple loading placeholders
                          [1,2,3].map(n => (
                            <div key={n} className="animate-pulse flex items-center gap-4 p-4 rounded-xl border border-border bg-background">
                              <div className="w-20 h-20 bg-muted/20 rounded-lg" />
                              <div className="flex-1">
                                <div className="h-4 bg-muted/20 rounded w-1/3 mb-2"></div>
                                <div className="h-3 bg-muted/20 rounded w-1/2 mb-1"></div>
                                <div className="h-3 bg-muted/20 rounded w-1/4"></div>
                              </div>
                            </div>
                          ))
                        ) : eventsError ? (
                          <div className="p-4 text-sm text-red-600">Failed to load events: {eventsError}</div>
                        ) : upcomingEvents.length === 0 ? (
                          <div className="p-4 text-sm text-muted-foreground">No upcoming events at the moment.</div>
                        ) : (
                          upcomingEvents.map((event) => (
                            <div key={event.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border border-border bg-background hover:bg-muted/50 transition-colors">
                                <img
                                    src={event.image}
                                    alt={event.title}
                                    className="w-full sm:w-20 h-20 object-cover rounded-lg"
                                />
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-card-foreground">{event.title}</h4>
                                        <Badge className={getStatusColor(event.status)}>
                                            {event.status}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {event.date}</div>
                                        <div className="flex items-center gap-1"><Clock className="h-3 w-3" /> {event.time}</div>
                                        <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {event.location}</div>
                                    </div>
                                    <div className="flex items-center justify-between pt-2">
                                        <Badge className={getCategoryColor(event.category)}>
                                            {String(event.category).toUpperCase()}
                                        </Badge>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => { setSelectedEvent(event); setModalOpen(true); }}>Details</Button>
                      {registeredByUser.find(r => r.event === event.title) ? (
                        <Button size="sm" disabled className="bg-gray-200 text-gray-700">Registered</Button>
                      ) : isClosed(event) ? (
                        <Button size="sm" disabled className="bg-red-100 text-red-700">Registration Closed</Button>
                      ) : (
                        <Button size="sm" className="bg-green-600 hover:bg-green-700" onClick={() => handleRegister(event)}>Register</Button>
                      )}
                    </div>
                                    </div>
                                </div>
                            </div>
                          ))
                        )}
                    </CardContent>
                </Card>

                {/* --- Event Recommendations (New Feature) --- */}
                <Card className="border-0 bg-gradient-card shadow-card">
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle className="flex items-center gap-2">
                                <Zap className="h-5 w-5 text-red-500" />
                                Recommendations Just For You
                            </CardTitle>
                            <Button variant="link" size="sm" className="text-primary hover:text-primary/80">
                                Browse All <ChevronRight className="h-4 w-4 ml-1" />
                            </Button>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {recommendations.map((event) => (
                            <div key={event.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-xl border border-primary/20 bg-primary/5 hover:bg-primary/10 transition-colors">
                                <img
                                    src={event.image}
                                    alt={event.title}
                                    className="w-full sm:w-20 h-20 object-cover rounded-lg"
                                />
                                <div className="flex-1 space-y-1">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-card-foreground">{event.title}</h4>
                                        <Badge variant="default" className="bg-red-500 hover:bg-red-600">
                                            {event.tag}
                                        </Badge>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {event.date}</div>
                                        <div className="flex items-center gap-1"><MapPin className="h-3 w-3" /> {event.location}</div>
                                    </div>
                                    <div className="pt-2">
                                        <Button size="sm">Register Now</Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </CardContent>
                </Card>
            </div>


            {/* --- Sidebar Content: Activity & Quick Actions - Col 4 --- */}
            <div className="space-y-8 lg:col-span-1">
              
              {/* --- Quick Actions (Enhanced functionality) --- */}
              <Card className="border-0 bg-gradient-card shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-3">
                    {quickActions.map((action, index) => {
                      const Icon = action.icon;
                      return (
                        <Button 
                            key={index}
                            onClick={() => handleQuickAction(action.action)}
                            variant="outline"
                            className="w-full h-auto py-3 px-4 flex items-center justify-start gap-4 hover:bg-primary/10 transition-all border-dashed"
                        >
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                                <Icon className="h-5 w-5 text-primary" />
                            </div>
                            <div className="flex-1 text-left">
                                <div className="font-medium text-card-foreground">{action.title}</div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                        </Button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* --- Recent Activity --- */}
              <Card className="border-0 bg-gradient-card shadow-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Recent Activity
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {recentActivity.map((activity, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0"></div>
                      <div className="flex-1">
                        <p className="text-sm text-card-foreground leading-snug">
                          <span className="font-medium">{activity.action}</span> <span className="text-primary hover:underline">{activity.event}</span>
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {activity.time}
                        </p>
                      </div>
                    </div>
                  ))}
                  <Button variant="link" className="w-full text-primary hover:text-primary/80">
                    View All Activity <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>

              {/* --- Message/Connect Prompt (New Feature) --- */}
              <Card className="border-0 bg-gradient-to-br from-indigo-500 to-purple-600 text-white shadow-xl">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                        <MessageSquare className="h-5 w-5" />
                        Network Corner
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <p className="text-sm opacity-90">
                        Connect with attendees and organizers from your past events. Start networking today!
                    </p>
                    <Button variant="secondary" className="w-full bg-white text-indigo-600 hover:bg-gray-100">
                        Find Connections
                    </Button>
                </CardContent>
              </Card>

            </div>
          </div>
          {/* Event details modal */}
          <EventModal
            event={selectedEvent}
            isOpen={modalOpen}
            onClose={() => { setModalOpen(false); setSelectedEvent(null); }}
          />
        </div>
      </Layout>
    );
};

export default StudentDashboard;