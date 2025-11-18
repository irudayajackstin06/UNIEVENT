import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const SuperAdminRegistrations = () => {
  const rows = [
    { event: "Inter-College Hackathon 2024", student: "John Doe", college: "Tech University", status: "Approved" },
    { event: "Cultural Fest - Harmony 2024", student: "Alice Lee", college: "Arts College", status: "Pending" },
  ];

  const approvedRows = rows.filter(r => r.status === "Approved");
  const pendingRows = rows.filter(r => r.status === "Pending");

  return (
    <Layout>
      <div className="space-y-8">
        <Card className="border-0 bg-gradient-card shadow-card">
          <CardHeader>
            <CardTitle>Approved Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>College</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {approvedRows.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{r.event}</TableCell>
                    <TableCell>{r.student}</TableCell>
                    <TableCell>{r.college}</TableCell>
                    <TableCell>{r.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-card shadow-card">
          <CardHeader>
            <CardTitle>Pending Registrations</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Event</TableHead>
                  <TableHead>Student</TableHead>
                  <TableHead>College</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {pendingRows.map((r, i) => (
                  <TableRow key={i}>
                    <TableCell>{r.event}</TableCell>
                    <TableCell>{r.student}</TableCell>
                    <TableCell>{r.college}</TableCell>
                    <TableCell>{r.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default SuperAdminRegistrations;


