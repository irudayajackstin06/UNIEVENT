import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ApprovalBadge } from "@/components/ui/approval-badge";
import { ApprovalTimeline } from "@/components/ui/approval-timeline";
import { Users, BarChart3, Plus, ChevronRight, Clock, ShieldCheck, UserPlus, AlertTriangle, Database } from "lucide-react";
import { Link } from "react-router-dom";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import * as React from "react";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";

// Use the Approval type from lib/approvals
import type { Approval } from "@/lib/approvals";

// --- Mock data specialized for SuperAdmin view ---
const systemStats = [
    { title: "Total Users", value: 8421, icon: Users, sparklineData: [200, 450, 700, 1200, 1600, 3000, 8421] },
    { title: "Total Admins", value: 24, icon: ShieldCheck, sparklineData: [2,3,4,4,6,10,24] },
    { title: "Active Events", value: 114, icon: BarChart3, sparklineData: [20, 35, 50, 60, 80, 95, 114] },
    { title: "Pending Approvals", value: 9, icon: AlertTriangle, sparklineData: [0,1,0,2,1,3,9] },
];

const initialPendingApprovals = [
    { id: 1, name: "AI Research Symposium", submittedBy: "alice@example.edu", date: "Oct 10, 2025", type: "Event", status: "Pending" },
    { id: 2, name: "Club Registration: Robotics", submittedBy: "bob@example.edu", date: "Oct 12, 2025", type: "Club", status: "Pending" },
    { id: 3, name: "New Admin Request", submittedBy: "charlie@example.edu", date: "Oct 13, 2025", type: "Admin", status: "Pending" },
];

const recentAudits = [
    { id: 1, message: "User alice updated event: AI Research Symposium", time: "2h ago" },
    { id: 2, message: "New admin requested by charlie@example.edu", time: "6h ago" },
    { id: 3, message: "System backup completed", time: "1d ago" },
];

const Sparkline = ({ points = [4,6,3,7,5] as number[] }: { points?: number[] }) => {
    const max = Math.max(...points);
    const normalizedMax = max > 0 ? max : 1;
    const path = points
        .map((p, i) => {
            const x = (i / (points.length - 1)) * 100;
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

const MiniBar = ({ data }: { data: { label: string; value: number }[] }) => {
    const max = Math.max(...data.map(d => d.value)) || 1;
    return (
        <div className="flex items-end gap-2 h-28">
            {data.map((d, i) => (
                <div key={i} className="flex flex-col items-center w-6">
                    <div className="bg-primary w-full rounded-t-sm" style={{ height: `${(d.value / max) * 100}%` }} title={`${d.label}: ${d.value}`} />
                    <span className="text-xs text-muted-foreground mt-1">{d.label}</span>
                </div>
            ))}
        </div>
    );
};

const SuperAdminDashboard = () => {
    // Replace with real fetches in production
    const stats = systemStats;
    const { toast } = useToast();

    const [approvals, setApprovals] = React.useState<Approval[]>([]);
    // track processing state per approval id
    const [processing, setProcessing] = React.useState<Record<string, boolean>>({});
    const [autoReset, setAutoReset] = React.useState(false);
    const [selectedApproval, setSelectedApproval] = React.useState<Approval | null>(null);

    React.useEffect(() => {
        let mounted = true;
        (async () => {
            try {
                const res = await api.getApprovals();
                if (!mounted) return;
                setApprovals(Array.isArray(res) ? res : []);
            } catch (err) {
                console.error('Failed to load approvals', err);
            }
        })();
        return () => { mounted = false };
    }, []);

    // Auto-reset approvals on interval when enabled
    React.useEffect(() => {
        if (!autoReset) return;
        const id = setInterval(async () => {
            try {
                api.resetApprovals();
                const res = await api.getApprovals();
                setApprovals(Array.isArray(res) ? res : []);
                toast({ title: 'Approvals reset', description: 'Approvals have been cleared by auto-reset.' });
            } catch (err) {
                console.error('Failed to reset approvals', err);
            }
        }, 10000); // every 10s
        return () => clearInterval(id);
    }, [autoReset]);

    const handleApprove = async (id: string) => {
        setProcessing(prev => ({ ...prev, [id]: true }));
        try {
            const approval = approvals.find(a => a.id === id);
            if (!approval) throw new Error('Approval not found');

            if (approval?.eventId) {
                // Finalize event approval and mark this approval record as approved
                await api.superAdminApproveEvent(String(approval.eventId));
                await api.updateApproval(String(approval.id), { status: 'approved', type: approval.type ?? 'event' });
                toast({ 
                    title: 'Event Approved', 
                    description: `Event has been fully approved and is now active.` 
                });
            } else {
                await api.updateApproval(String(approval.id), { status: 'approved', type: approval.type ?? 'other' });
                toast({ 
                    title: 'Approved', 
                    description: `Item #${id} has been approved.` 
                });
            }

            const fresh = await api.getApprovals();
            setApprovals(Array.isArray(fresh) ? fresh : []);
        } catch (err) {
            console.error(err);
            toast({ 
                title: 'Error', 
                description: `Failed to approve item #${id}. Please try again.` 
            });
        } finally {
            setProcessing(prev => ({ ...prev, [id]: false }));
        }
    };

    const handleReject = async (id: string) => {
        setProcessing(prev => ({ ...prev, [id]: true }));
        try {
            const approval = approvals.find(a => a.id === id);
            if (!approval) throw new Error('Approval not found');
            await api.updateApproval(String(approval.id), { status: 'rejected', type: approval.type ?? 'other' });
            const fresh = await api.getApprovals();
            setApprovals(Array.isArray(fresh) ? fresh : []);
            toast({ title: 'Rejected', description: `Item #${id} rejected.` });
        } catch (err) {
            console.error(err);
            toast({ title: 'Error', description: `Failed to reject item #${id}.` });
        } finally {
            setProcessing(prev => ({ ...prev, [id]: false }));
        }
    };

    return (
        <Layout>
            <div className="space-y-8">

                {/* Hero */}
                <div className="flex items-start justify-between">
                    <div className="bg-gradient-to-r from-sky-600 to-indigo-600 rounded-lg p-6 text-white flex-1 min-w-0 mr-4">
                        <h1 className="text-3xl font-bold">Super Admin Console</h1>
                        <p className="opacity-90 mt-1">System-level overview: users, admins, approvals and system health.</p>
                    </div>

                    <div className="flex flex-col gap-3 w-52">
                        <Link to="/super-admin/users">
                            <Button className="w-full bg-white/95 text-gray-800 flex items-center gap-2 justify-center">
                                <UserPlus className="h-4 w-4" /> Manage Users
                            </Button>
                        </Link>
                        <Link to="/super-admin/settings">
                            <Button className="w-full bg-white/95 text-gray-800 flex items-center gap-2 justify-center">
                                <Database className="h-4 w-4" /> System Settings
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {stats.map((s, i) => {
                        const Icon = s.icon as any;
                        return (
                            <Card key={i} className="border-0 shadow-sm">
                                <CardContent className="p-4 flex items-center justify-between">
                                    <div>
                                        <p className="text-sm text-muted-foreground">{s.title}</p>
                                        <p className="text-2xl font-bold mt-1">{s.value.toLocaleString()}</p>
                                        <div className="mt-2"><Sparkline points={s.sparklineData} /></div>
                                    </div>
                                    <div className="p-3 rounded-lg bg-primary/10 self-start">
                                        <Icon className="h-6 w-6 text-primary" />
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Pending Approvals */}
                    <Card className="lg:col-span-2">
                        <CardHeader className="flex items-center justify-between">
                            <CardTitle>Pending Approvals</CardTitle>
                            <div className="flex items-center gap-2">
                                <Button size="sm" variant="outline" onClick={async () => { await api.resetApprovals(); const res = await api.getApprovals(); setApprovals(Array.isArray(res) ? res : []); toast({ title: 'Approvals reset', description: 'Approvals cleared.' }); }}>Reset Approvals</Button>
                                <label className="flex items-center gap-2 text-sm">
                                    <input type="checkbox" checked={autoReset} onChange={(e) => setAutoReset(e.target.checked)} />
                                    Auto Reset
                                </label>
                                <Link to="/super-admin/approvals">
                                    <Button variant="ghost" className="text-primary">View All <ChevronRight className="w-4 h-4 ml-1" /></Button>
                                </Link>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-[40%]">Name</TableHead>
                                        <TableHead>Type</TableHead>
                                        <TableHead>Submitted By</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {approvals.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-medium">{item.name}</TableCell>
                                            <TableCell>{item.sourceType}</TableCell>
                                            <TableCell className="text-sm text-muted-foreground">{item.submittedBy} • {(item.date || item.createdAt) || 'Invalid Date'}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex items-center justify-end gap-3">
                                                    <div className="mr-2">
                                                        <button 
                                                            onClick={() => setSelectedApproval(item)}
                                                            className="text-muted-foreground hover:text-foreground"
                                                        >
                                                            <ApprovalBadge status={(item.status || '').toLowerCase()} />
                                                        </button>
                                                    </div>
                                                    <div className="flex justify-end gap-2">
                                                        <Button size="sm" variant="ghost" className="text-green-600" disabled={!!processing[item.id] || (item.status || '').toLowerCase() !== 'pending'} onClick={() => handleApprove(item.id)}>
                                                            {processing[item.id] ? 'Processing...' : 'Approve'}
                                                        </Button>
                                                        <Button size="sm" variant="ghost" className="text-red-600" disabled={!!processing[item.id] || (item.status || '').toLowerCase() !== 'pending'} onClick={() => handleReject(item.id)}>
                                                            {processing[item.id] ? 'Processing...' : 'Reject'}
                                                        </Button>
                                                            {item.eventId && (
                                                                <Button size="sm" variant="destructive" onClick={async () => {
                                                                    if (!confirm('Remove this event and its approvals?')) return;
                                                                    try {
                                                                        await api.deleteEvent(String(item.eventId));
                                                                        const res = await api.getApprovals();
                                                                        setApprovals(Array.isArray(res) ? res : []);
                                                                        toast({ title: 'Event removed', description: 'Event and related approvals deleted.' });
                                                                    } catch (err) {
                                                                        console.error(err);
                                                                        toast({ title: 'Error', description: 'Failed to remove event.' });
                                                                    }
                                                                }}>Remove</Button>
                                                            )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            {approvals.length === 0 && <p className="text-center py-4 text-muted-foreground">No pending approvals.</p>}

                            {/* Approval Timeline Dialog */}
                            <Dialog open={!!selectedApproval} onOpenChange={() => setSelectedApproval(null)}>
                                <DialogContent className="max-w-md">
                                    <DialogHeader>
                                        <DialogTitle>{selectedApproval?.name || ''}</DialogTitle>
                                    </DialogHeader>
                                    {selectedApproval && (
                                        <ApprovalTimeline 
                                            status={(selectedApproval.status || '').toLowerCase()}
                                            createdAt={(selectedApproval.createdAt || selectedApproval.date) ?? new Date().toISOString()}
                                            adminApprovedAt={(selectedApproval.status || '').toLowerCase() === 'approved' && selectedApproval.level === 'admin' ? (selectedApproval.createdAt || selectedApproval.date) : undefined}
                                            superAdminApprovedAt={(selectedApproval.status || '').toLowerCase() === 'approved' && selectedApproval.level === 'superadmin' ? (selectedApproval.createdAt || selectedApproval.date) : undefined}
                                        />
                                    )}
                                </DialogContent>
                            </Dialog>
                        </CardContent>
                    </Card>

                    {/* System Health / Quick */}
                    <Card>
                        <CardHeader>
                            <CardTitle>System Health</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-muted-foreground">Uptime</p>
                                    <p className="text-lg font-semibold">99.99%</p>
                                </div>
                                <div>
                                    <p className="text-sm text-muted-foreground">DB Size</p>
                                    <p className="text-lg font-semibold">42 GB</p>
                                </div>
                            </div>

                            <div>
                                <p className="text-sm text-muted-foreground mb-2">Registrations (last 6 months)</p>
                                <MiniBar data={[{label:'Jan',value:120},{label:'Feb',value:150},{label:'Mar',value:200},{label:'Apr',value:180},{label:'May',value:250},{label:'Jun',value:300}]} />
                            </div>

                            <div className="space-y-2">
                                <Button className="w-full" variant="secondary">Export System Report</Button>
                                <Link to="/super-admin/audit">
                                    <Button className="w-full" variant="ghost">View Audit Logs</Button>
                                </Link>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Recent Audit Logs */}
                <Card>
                    <CardHeader className="flex items-center justify-between">
                        <CardTitle>Recent Audit Logs</CardTitle>
                        <div className="text-sm text-muted-foreground">Latest system events</div>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-2">
                            {recentAudits.map(a => (
                                <div key={a.id} className="flex items-start gap-3">
                                    <div className="p-2 rounded-md bg-muted/50"><Clock className="w-4 h-4 text-muted-foreground" /></div>
                                    <div>
                                        <div className="text-sm">{a.message}</div>
                                        <div className="text-xs text-muted-foreground">{a.time}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>

            </div>
        </Layout>
    );
};

export default SuperAdminDashboard;
