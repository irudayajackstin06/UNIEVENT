import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Users, Star, TrendingUp, Clock, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const stats = [
    {
      title: "Events Attended",
      value: "12",
      icon: Calendar,
      color: "text-blue-600",
      bgColor: "bg-blue-50"
    },
    {
      title: "People Met",
      value: "89",
      icon: Users,
      color: "text-accent-green",
      bgColor: "bg-green-50"
    },
    {
      title: "Favorites",
      value: "7",
      icon: Star,
      color: "text-accent-orange",
      bgColor: "bg-blue-50"
    },
    {
      title: "Achievements",
      value: "4",
      icon: TrendingUp,
      color: "text-accent-green",
      bgColor: "bg-green-50"
    }
  ];

  const recentEvents = [
    {
      title: "Inter College Hackathon 2025",
      date: "Feb 22, 2025",
      time: "9:00 AM",
      location: "CS Building",
      status: "registered"
    },
    {
      title: "Cultural Fest - Harmony 2025",
      date: "Dec 20, 2025", 
      time: "6:00 PM",
      location: "Main Auditorium",
      status: "interested"
    },
    {
      title: "Basketball Championship",
      date: "Dec 22, 2025",
      time: "4:00 PM", 
      location: "Sports Complex",
      status: "registered"
    }
  ];

  const quickActions = [
    { title: "Create Event", action: "create" },
    { title: "Browse Events", action: "browse" },
    { title: "View Calendar", action: "calendar" },
    { title: "Settings", action: "settings" }
  ];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">Event Organizer Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Manage your events and track your campus involvement
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="border-0 bg-gradient-card shadow-card hover:shadow-elevated transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">
                        {stat.title}
                      </p>
                      <p className="text-2xl font-bold text-card-foreground">
                        {stat.value}
                      </p>
                    </div>
                    <div className={`p-3 rounded-full ${stat.bgColor}`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Events */}
          <Card className="border-0 bg-gradient-card shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Recent Events
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentEvents.map((event, index) => (
                <div key={index} className="flex items-start justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                  <div className="space-y-1 flex-1">
                    <h4 className="font-medium text-card-foreground">{event.title}</h4>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {event.date}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {event.time}
                      </div>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {event.location}
                      </div>
                    </div>
                  </div>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    event.status === 'registered' 
                      ? 'bg-primary/10 text-primary'
                      : 'bg-muted text-muted-foreground'
                  }`}>
                    {event.status}
                  </span>
                </div>
              ))}
              <Button variant="outline" className="w-full">
                View All Events
              </Button>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="border-0 bg-gradient-card shadow-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {quickActions.map((action, index) => (
                <Button 
                  key={index}
                  variant="outline"
                  className="w-full justify-start h-12 text-left hover:bg-primary/5 hover:border-primary/20"
                >
                  {action.title}
                </Button>
              ))}
              
              <div className="mt-6 p-4 rounded-lg bg-gradient-primary text-white">
                <h4 className="font-semibold mb-2">Create Your First Event</h4>
                <p className="text-sm opacity-90 mb-3">
                  Ready to organize an amazing event? Get started now!
                </p>
                <Button size="sm" className="bg-white text-primary hover:bg-gray-100">
                  Get Started
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;