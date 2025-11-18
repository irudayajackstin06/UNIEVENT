import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const SuperAdminUsers = () => {
  const users = [
    { name: "John Doe", email: "john.doe@example.edu", role: "Student", college: "Tech University", lastActive: "2 hours ago", status: "Active" },
    { name: "Sarah Wilson", email: "sarah.wilson@example.edu", role: "Organizer", college: "Arts College", lastActive: "1 day ago", status: "Active" },
  ];

  return (
    <Layout>
      <Card className="border-0 bg-gradient-card shadow-card">
        <CardHeader>
          <CardTitle>User Management</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Login Email</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>College</TableHead>
                <TableHead>Last Active</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((u, i) => (
                <TableRow key={i}>
                  <TableCell>{u.name}</TableCell>
                  <TableCell>
                    <a href={`mailto:${u.email}`} className="text-blue-600 hover:underline">{u.email}</a>
                  </TableCell>
                  <TableCell>{u.role}</TableCell>
                  <TableCell>{u.college}</TableCell>
                  <TableCell>{u.lastActive}</TableCell>
                  <TableCell>{u.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </Layout>
  );
};

export default SuperAdminUsers;


