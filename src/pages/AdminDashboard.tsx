import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Users, BarChart3, Plus, Download, ChevronRight, Clock, Filter, LineChart, ArrowUp } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api, { EventItem, StatItem } from "@/lib/api";
import { exportRegistrationsCSV } from "@/lib/approvals";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { LucideIcon } from "lucide-react";
import { getAuthUser } from "@/lib/auth";

// Default icons for stats if none provided
const defaultIcons: Record<string, LucideIcon> = {
  "Total Events": Calendar,
  "Active Events": BarChart3,
  "Total Registrations": Users,
  "Growth": LineChart,
  "default": ArrowUp
};
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ApprovalBadge } from "@/components/ui/approval-badge";
import { ApprovalTimeline } from "@/components/ui/approval-timeline";
// Assuming you have a Select component for filtering
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"; 

// --- Dynamic data (fetched) ---
// stats and recent events will be loaded from the API
// registrationChartData kept as a small static fallback for the chart display
const registrationChartData = [
    { month: "Jan", registrations: 120 },
    { month: "Feb", registrations: 150 },
    { month: "Mar", registrations: 200 },
    { month: "Apr", registrations: 180 },
    { month: "May", registrations: 250 },
    { month: "Jun", registrations: 300 },
];
// ------------------------------------------

const Sparkline = ({ points = [4,6,3,7,5] as number[] }: { points?: number[] }) => {
  const max = Math.max(...points);
  // Ensure we don't divide by zero if max is 0
  const normalizedMax = max > 0 ? max : 1; 
  const path = points
    .map((p, i) => {
      // X coordinate: normalized index (0 to 100)
      const x = (i / (points.length - 1)) * 100;
      // Y coordinate: normalized value (100 is bottom, 0 is top)
      const y = 100 - (p / normalizedMax) * 100; 
      return `${i === 0 ? 'M' : 'L'} ${x},${y}`;
    })
    .join(' ');
  return (
    <svg viewBox="0 0 100 100" className="w-24 h-8">
      <path d={path} fill="none" stroke="rgba(99,102,241,0.9)" strokeWidth={3} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
};

// Simple Bar Chart for Registration Trend
const BarChart = ({ data }: { data: typeof registrationChartData }) => {
    const max = Math.max(...data.map(d => d.registrations)) * 1.1; // 10% padding
    const normalizedMax = max > 0 ? max : 1; 

    return (
        <div className="flex justify-between items-end h-40 space-x-2 p-2">
            {data.map((item, index) => (
                <div key={index} className="flex flex-col items-center h-full justify-end w-1/6">
                    {/* Bar */}
                    <div 
                        className="w-full bg-primary rounded-t-sm transition-all duration-300 hover:opacity-80"
                        style={{ height: `${(item.registrations / normalizedMax) * 100}%` }}
                        title={`${item.month}: ${item.registrations}`}
                    />
                    {/* Label */}
                    <span className="text-xs text-muted-foreground mt-1">{item.month}</span>
                </div>
            ))}
        </div>
    );
};


const AdminDashboard = () => {
        const user = getAuthUser();
        
        // Redirect non-admin users
        if (!user || user.role !== 'admin') {
            return <Navigate to="/login" replace />;
        }

        const [stats, setStats] = useState<StatItem[]>([]);
        const [recentEvents, setRecentEvents] = useState<EventItem[]>([]);
        const [loading, setLoading] = useState(true);
        const [error, setError] = useState<string | null>(null);
        const [approvals, setApprovals] = useState<any[]>([]);
        const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
        const [processing, setProcessing] = useState<Record<string, boolean>>({});

        useEffect(() => {
            let mounted = true;
            setLoading(true);
            Promise.all([
              api.getStats().catch((e) => { console.error(e); return []; }),
              api.getAdminEvents().catch((e) => { console.error(e); return []; }),
              api.getApprovals().catch((e) => { console.error(e); return []; }),
            ])
                .then(([s, evs, appr]) => {
                    if (!mounted) return;
                    setStats(Array.isArray(s) ? s : []);
                    setRecentEvents(Array.isArray(evs) ? evs : []);
                    setApprovals(Array.isArray(appr) ? appr : []);
                })
                .catch((e) => { console.error(e); if (!mounted) return; setError(String(e)); })
                .finally(() => mounted && setLoading(false));

            return () => { mounted = false; };
        }, []);

                const handleApprove = async (eventId: string) => {
                    try {
                        setProcessing(prev => ({ ...prev, [eventId]: true }));
                        // use adminApproveEvent which handles creating the superadmin approval in local mode
                        await api.adminApproveEvent(eventId);
                        // refresh data
                        const [s, evs, appr] = await Promise.all([api.getStats().catch(() => []), api.getAdminEvents().catch(() => []), api.getApprovals().catch(() => [])]);
                        setStats(Array.isArray(s) ? s : []);
                        setRecentEvents(Array.isArray(evs) ? evs : []);
                        setApprovals(Array.isArray(appr) ? appr : []);
                    } catch (e: any) {
                        console.error(e);
                        alert(e?.message || 'Failed to approve');
                    } finally {
                        setProcessing(prev => ({ ...prev, [eventId]: false }));
                    }
                };


  return (
    <Layout>
      <div className="space-y-8">
        
        {/* --- Hero & Controls --- */}
        <div className="flex items-start justify-between">
            {/* Hero Section */}
            <div className="bg-gradient-hero rounded-lg p-6 text-white flex-1 min-w-0 mr-4">
                <h1 className="text-3xl font-bold">Organizer Dashboard 🚀</h1>
                <p className="opacity-90 mt-1">Create and manage your events — insights and quick actions at your fingertips</p>
            </div>
            
            {/* Control Group: Filter & Create */}
            <div className="flex flex-col gap-3">
                {/* Filter Control (New Feature) */}
                <div className="flex items-center gap-2">
                    <Filter className="h-4 w-4 text-muted-foreground"/>
                    <Select defaultValue="last30days">
                        <SelectTrigger className="w-[180px] bg-white text-gray-700">
                            <SelectValue placeholder="Time Period" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="today">Today</SelectItem>
                            <SelectItem value="last7days">Last 7 Days</SelectItem>
                            <SelectItem value="last30days">Last 30 Days</SelectItem>
                            <SelectItem value="alltime">All Time</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                {/* Create Event Button */}
                <Link to="/create-event">
                    <Button className="w-full bg-primary hover:bg-primary/90 text-white px-4 py-2 flex items-center gap-2 shadow-lg transition-shadow duration-300">
                        <Plus className="h-4 w-4"/>Create New Event
                    </Button>
                </Link>
            </div>
        </div>
        
        {/* --- KPI Cards (Updated with dynamic data) --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <Card key={i} className="border-0 bg-gradient-card shadow-card">
                <CardContent className="p-6">
                  <div className="animate-pulse flex space-x-4">
                    <div className="flex-1 space-y-4">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                    </div>
                    <div className="rounded-lg h-12 w-12 bg-gray-200"></div>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : error ? (
            <Card className="col-span-4 border-0 bg-red-50">
              <CardContent className="p-6 text-center text-red-600">
                {error}
              </CardContent>
            </Card>
          ) : stats.map((s, i) => {
            const IconComponent = defaultIcons[s.title] || defaultIcons.default;
            return (
              <Card key={i} className="border-0 bg-gradient-card shadow-card hover:shadow-elevated transition-shadow">
                <CardContent className="p-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{s.title}</p>
                    <p className="text-3xl font-bold text-card-foreground mt-1">{s.value?.toLocaleString?.() ?? String(s.value)}</p>
                    <div className="mt-3">
                      <Sparkline points={s.sparklineData || []} />
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-primary/10 self-start">
                    <IconComponent className="h-6 w-6 text-primary"/>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

    {/* --- Main Content Area: Charts, Events, Actions --- */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* --- Registration Trend Chart (New Feature) --- */}
            <Card className="lg:col-span-2 border-0 bg-gradient-card shadow-card">
                <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="text-xl">Registration Trend (Past 6 Months)</CardTitle>
                    <Link to="/AdminAnalytics">
                        <Button variant="ghost" className="text-primary hover:text-primary/80">
                            Full Analytics <ChevronRight className="w-4 h-4 ml-1" />
                        </Button>
                    </Link>
                </CardHeader>
                <CardContent>
                    <BarChart data={registrationChartData} />
                </CardContent>
            </Card>

            {/* --- Quick Actions (Refined) --- */}
            <Card className="border-0 bg-gradient-card shadow-card">
                <CardHeader>
                    <CardTitle>Quick Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                    <Link to="/create-event">
                        <Button className="w-full py-6 text-base font-semibold justify-start" variant="secondary">
                           <Plus className="h-5 w-5 mr-3" /> Create New Event
                        </Button>
                    </Link>
                    <Link to="/admin-registrations">
                        <Button className="w-full py-6 text-base font-semibold justify-start" variant="secondary">
                           <Users className="h-5 w-5 mr-3" /> View All Registrations
                        </Button>
                    </Link>
                    <Button className="w-full py-6 text-base font-semibold justify-start" variant="secondary" onClick={() => {
                        const data = exportRegistrationsCSV();
                        if (!data) return;
                        const a = document.createElement('a');
                        a.href = data.url;
                        a.download = data.name;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                        URL.revokeObjectURL(data.url);
                    }}>
                        <Download className="h-5 w-5 mr-3" /> Export Dashboard Data
                    </Button>
                </CardContent>
            </Card>

            {/* --- Pending Approvals --- */}
            <Card className="border-0 bg-gradient-card shadow-card">
                <CardHeader>
                    <CardTitle>Pending Approvals</CardTitle>
                </CardHeader>
                <CardContent>
                        {loading ? (
                        <div className="space-y-3">
                            {[1,2,3].map(i => (
                                <div key={i} className="animate-pulse">
                                    <div className="h-16 bg-gray-200 rounded"></div>
                                </div>
                            ))}
                        </div>
                    ) : approvals.length === 0 ? (
                        <p className="text-sm text-muted-foreground">No pending approvals</p>
                    ) : (
                        <div className="space-y-3">
                            {approvals
                                .filter(a => (a.status||'').toLowerCase() === 'pending')
                                                .map((a) => {
                                                    const ev = recentEvents.find(e => String(e.id) === String(a.eventId));
                                    return (
                                        <div key={a.id} className="flex items-center justify-between p-3 bg-muted/10 rounded">
                                            <div>
                                                <div className="font-medium">{ev ? (ev.title || ev.name) : `Event ${a.eventId}`}</div>
                                                <div className="text-xs text-muted-foreground">
                                                    {a.type} • {new Date(a.createdAt).toLocaleString()}
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button 
                                                    size="sm" 
                                                    onClick={() => {
                                                        if (!a.eventId) { alert('Missing event id for approval'); return; }
                                                        handleApprove(a.eventId);
                                                    }}
                                                    disabled={loading}
                                                >
                                                    {loading ? '...' : 'Approve'}
                                                </Button>
                                                {a.eventId && (
                                                    <Button size="sm" variant="destructive" onClick={async () => {
                                                        if (!confirm('Remove this event and its approvals?')) return;
                                                        try {
                                                            await api.deleteEvent(String(a.eventId));
                                                            const [s, evs, appr] = await Promise.all([api.getStats().catch(() => []), api.getAdminEvents().catch(() => []), api.getApprovals().catch(() => [])]);
                                                            setStats(Array.isArray(s) ? s : []);
                                                            setRecentEvents(Array.isArray(evs) ? evs : []);
                                                            setApprovals(Array.isArray(appr) ? appr : []);
                                                        } catch (err) {
                                                            console.error(err);
                                                            alert('Failed to remove event');
                                                        }
                                                    }}>Remove</Button>
                                                )}
                                            </div>
                                        </div>
                                    );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>

    </div>
        {/* --- Recent Events Table --- */}
        <Card className="border-0 bg-gradient-card shadow-card">
            <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-xl">Recent Events</CardTitle>
                <Link to="/Events">
                    <Button variant="ghost" className="text-primary hover:text-primary/80">
                        View All Events <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                </Link>
            </CardHeader>
            <CardContent>
                {loading ? (
                    <div className="animate-pulse space-y-4">
                        <div className="h-10 bg-gray-200 rounded w-full"></div>
                        {[1,2,3].map(i => (
                            <div key={i} className="h-16 bg-gray-200 rounded w-full"></div>
                        ))}
                    </div>
                ) : error ? (
                    <div className="text-center py-4 text-red-600">{error}</div>
                ) : (
                    <>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[40%]">Event Name</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Registrations</TableHead>
                                    <TableHead className="text-right">Status</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {recentEvents.map((event) => (
                                    <TableRow key={event.id}>
                                        <TableCell className="font-medium">
                                            <Link to={`/admin-event/${event.id}`} className="text-primary hover:underline">
                                                {event.title || event.name}
                                            </Link>
                                        </TableCell>
                                        <TableCell className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="w-4 h-4" />
                                            {new Date(event.date).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>{(event.attendees ?? event.registrations ?? 0).toLocaleString()}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button 
                                                    onClick={() => setSelectedEvent(event)}
                                                    className="text-muted-foreground hover:text-foreground"
                                                >
                                                    <ApprovalBadge status={event.status || 'pending'} />
                                                </button>
                                                {event.status === 'pending_admin' && (
                                                    <Button 
                                                        size="sm"
                                                        onClick={() => handleApprove(event.id)}
                                                        disabled={processing[event.id]}
                                                        className="ml-2"
                                                    >
                                                        {processing[event.id] ? '...' : 'Approve'}
                                                    </Button>
                                                )}
                                                <Button size="sm" variant="destructive" onClick={async () => {
                                                    if (!confirm('Remove this event?')) return;
                                                    try {
                                                        await api.deleteEvent(String(event.id));
                                                        const [s, evs, appr] = await Promise.all([api.getStats().catch(() => []), api.getAdminEvents().catch(() => []), api.getApprovals().catch(() => [])]);
                                                        setStats(Array.isArray(s) ? s : []);
                                                        setRecentEvents(Array.isArray(evs) ? evs : []);
                                                        setApprovals(Array.isArray(appr) ? appr : []);
                                                    } catch (err) {
                                                        console.error(err);
                                                        alert('Failed to remove event');
                                                    }
                                                }} className="ml-2">Remove</Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                        {recentEvents.length === 0 && (
                            <p className="text-center py-4 text-muted-foreground">No recent events found.</p>
                        )}

                        {/* Approval Timeline Dialog */}
                        <Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
                            <DialogContent className="max-w-md">
                                <DialogHeader>
                                    <DialogTitle>{selectedEvent?.title || ''}</DialogTitle>
                                </DialogHeader>
                                {selectedEvent && (
                                    <ApprovalTimeline 
                                        status={selectedEvent.status || 'pending'}
                                        createdAt={selectedEvent.createdAt || new Date().toISOString()}
                                        adminApprovedAt={selectedEvent.adminApprovedAt}
                                        superAdminApprovedAt={selectedEvent.superAdminApprovedAt}
                                    />
                                )}
                            </DialogContent>
                        </Dialog>
                    </>
                )}
            </CardContent>
        </Card>
        
      </div>
    </Layout>
  );
};

export default AdminDashboard;