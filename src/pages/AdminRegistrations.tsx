import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { exportRegistrationsCSV } from "@/lib/approvals";
import { useToast } from "@/hooks/use-toast";
import api from "@/lib/api";
import * as XLSX from 'xlsx';

type RegistrationWithEvent = {
  id: string;
  event: string;
  eventTitle?: string;
  student: string;
  studentName?: string;
  studentEmail?: string;
  dept?: string;
  year?: string;
  time: string;
  status: string;
  updatedAt?: string;
  reason?: string;
  requirements?: string[];
};

const AdminRegistrations = () => {
  const [registrations, setRegistrations] = useState<RegistrationWithEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<Record<string, boolean>>({});
  const { toast } = useToast();
  const [events, setEvents] = useState<any[]>([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const [evs, regs] = await Promise.all([
          api.getAdminEvents().catch(() => []),
          api.getApprovals().catch(() => [])
        ]);
        if (!mounted) return;
        setEvents(evs);
        // filter to registration approvals and combine with event titles
        const regApprovals = (regs || [])
          .filter(r => r.type === 'registration')
          .map(r => {
            const ev = evs.find(e => String(e.id) === String(r.eventId));
            return {
              id: String(r.id),
              event: String(r.eventId),
              eventTitle: ev?.title || ev?.name || `Event ${r.eventId}`,
              student: r.student || "",
              studentName: r.studentName || r.student || "",
              studentEmail: r.studentEmail || "",
              dept: r.dept || "",
              year: r.year || "",
              time: r.createdAt || new Date().toISOString(),
              status: r.status || "pending",
              updatedAt: r.updatedAt || r.createdAt || new Date().toISOString(),
              reason: r.reason || "",
              requirements: ev?.requirements || [],
            };
          });
        setRegistrations(regApprovals);
      } catch (e) {
        console.error(e);
        toast({ title: 'Error', description: 'Failed to load registrations' });
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => { mounted = false; };
  }, [toast]);

  const handleApprove = async (id: string) => {
    setProcessing(prev => ({ ...prev, [id]: true }));
    try {
      await api.updateApproval(id, { status: "approved", type: "registration" });
      // Refresh registrations — keep them visible and update the list
      const [evs, regs] = await Promise.all([
        api.getAdminEvents(),
        api.getApprovals()
      ]);
      const regApprovals = (regs || [])
        .filter(r => r.type === 'registration')
        .map(r => {
          const ev = evs.find(e => String(e.id) === String(r.eventId));
          return {
            id: String(r.id),
            event: String(r.eventId),
            eventTitle: ev?.title || ev?.name || `Event ${r.eventId}`,
            student: r.student || "",
            studentName: r.studentName || r.student || "",
            studentEmail: r.studentEmail || "",
            dept: r.dept || "",
            year: r.year || "",
            time: r.createdAt || "",
            status: r.status || "pending",
            updatedAt: r.updatedAt || r.createdAt || "",
            reason: r.reason || "",
            requirements: ev?.requirements || [],
          };
        });
      setRegistrations(regApprovals);
      toast({ title: 'Approved', description: `Registration #${id} approved.` });
    } catch (error) {
      toast({ title: 'Error', description: `Failed to approve registration #${id}.` });
    } finally {
      setProcessing(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleReject = async (id: string) => {
    setProcessing(prev => ({ ...prev, [id]: true }));
    try {
      await api.updateApproval(id, { status: "rejected", type: "registration" });
      // Refresh registrations — keep them visible and update the list
      const [evs, regs] = await Promise.all([
        api.getAdminEvents(),
        api.getApprovals()
      ]);
      const regApprovals = (regs || [])
        .filter(r => r.type === 'registration')
        .map(r => {
          const ev = evs.find(e => String(e.id) === String(r.eventId));
          return {
            id: String(r.id),
            event: String(r.eventId),
            eventTitle: ev?.title || ev?.name || `Event ${r.eventId}`,
            student: r.student || "",
            studentName: r.studentName || r.student || "",
            studentEmail: r.studentEmail || "",
            dept: r.dept || "",
            year: r.year || "",
            time: r.createdAt || "",
            status: r.status || "pending",
            updatedAt: r.updatedAt || r.createdAt || "",
            reason: r.reason || "",
            requirements: ev?.requirements || [],
          };
        });
      setRegistrations(regApprovals);
      toast({ title: 'Rejected', description: `Registration #${id} rejected.` });
    } catch (error) {
      toast({ title: 'Error', description: `Failed to reject registration #${id}.` });
    } finally {
      setProcessing(prev => ({ ...prev, [id]: false }));
    }
  };

  const handleExport = () => {
    if (!registrations.length) return;

    // Create data for Excel export with status and dates
    const excelData = registrations.map(r => ({
      "Event": r.eventTitle || r.event,
      "Student Name": r.studentName || r.student,
      "Student Email": r.studentEmail || "",
      "Department": r.dept || "N/A",
      "Year": r.year || "N/A",
      "Submitted Date": new Date(r.time).toLocaleDateString(),
      "Submitted Time": new Date(r.time).toLocaleTimeString(),
      "Approval Status": r.status.charAt(0).toUpperCase() + r.status.slice(1),
      "Updated Date": r.updatedAt ? new Date(r.updatedAt).toLocaleDateString() : "",
      "Updated Time": r.updatedAt ? new Date(r.updatedAt).toLocaleTimeString() : "",
    }));

    // Create workbook and sheet
    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Registrations");

    // Auto-size columns
    const columnWidths = [
      { wch: 20 }, // Event
      { wch: 18 }, // Student Name
      { wch: 25 }, // Student Email
      { wch: 15 }, // Department
      { wch: 10 }, // Year
      { wch: 15 }, // Submitted Date
      { wch: 15 }, // Submitted Time
      { wch: 15 }, // Approval Status
      { wch: 15 }, // Updated Date
      { wch: 15 }, // Updated Time
    ];
    worksheet['!cols'] = columnWidths;

    // Download the file
    XLSX.writeFile(workbook, `registrations-${new Date().toISOString().split("T")[0]}.xlsx`);
  };

  return (
    <Layout>
      <Card className="border-0 bg-gradient-card shadow-card">
        <CardHeader className="flex items-center justify-between">
          <CardTitle>Registrations</CardTitle>
          <div>
            <Button size="sm" onClick={handleExport} disabled={loading || registrations.length === 0}>Export as Excel</Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Student</TableHead>
                <TableHead>Department</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">Loading...</TableCell>
                </TableRow>
              ) : registrations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-8">No registrations found.</TableCell>
                </TableRow>
              ) : (
                registrations.map((r) => (
                  <TableRow key={r.id} className="group">
                    <TableCell>
                      <div>
                        <div className="font-medium">{r.eventTitle || r.event}</div>
                        {r.requirements?.length > 0 && (
                          <div className="text-xs text-muted-foreground mt-1">
                            Requirements: {r.requirements.join(", ")}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{r.studentName || r.student}</div>
                        {r.studentEmail && (
                          <div className="text-xs text-muted-foreground">{r.studentEmail}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{r.dept || "N/A"}</TableCell>
                    <TableCell>{r.year || "N/A"}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {new Date(r.time).toLocaleDateString()}
                        <div className="text-xs text-muted-foreground">
                          {new Date(r.time).toLocaleTimeString()}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        r.status.toLowerCase() === 'approved' ? 'bg-green-100 text-green-800' :
                        r.status.toLowerCase() === 'rejected' ? 'bg-red-100 text-red-800' :
                        'bg-yellow-100 text-yellow-800'
                      }`}>
                        {r.status}
                      </span>
                      {r.reason && (
                        <div className="text-xs text-muted-foreground mt-1">{r.reason}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      {r.updatedAt && (
                        <div className="text-sm">
                          {new Date(r.updatedAt).toLocaleDateString()}
                          <div className="text-xs text-muted-foreground">
                            {new Date(r.updatedAt).toLocaleTimeString()}
                          </div>
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2 opacity-80 group-hover:opacity-100">
                        <Button 
                          size="sm" 
                          onClick={() => handleApprove(r.id)} 
                          disabled={processing[r.id] || r.status.toLowerCase() === 'approved'}
                        >
                          {processing[r.id] ? '...' : 'Approve'}
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive" 
                          onClick={() => handleReject(r.id)} 
                          disabled={processing[r.id] || r.status.toLowerCase() === 'rejected'}
                        >
                          {processing[r.id] ? '...' : 'Reject'}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Layout>
  );
};

export default AdminRegistrations;


