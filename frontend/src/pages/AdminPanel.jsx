import { useEffect, useState } from "react";
import api from "../api/axios";
import {
  Container,
  Typography,
  Box,
  Paper,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
} from "recharts";

const COLORS = {
  approved: "#16a34a",
  rejected: "#dc2626",
  pending: "#f59e0b",
};

const AdminPanel = () => {
  const [loans, setLoans] = useState([]);

  useEffect(() => {
    api
      .get("/loans/analytics")
      .then((res) => setLoans(res.data))
      .catch((err) => console.error("Failed to load analytics", err));
  }, []);

  /* ================= PIE DATA ================= */
  const statusCount = loans.reduce(
    (acc, loan) => {
      acc[loan.status] = (acc[loan.status] || 0) + 1;
      return acc;
    },
    { approved: 0, rejected: 0, pending: 0 }
  );

  const pieData = Object.keys(statusCount).map((key) => ({
    name: key,
    value: statusCount[key],
  }));

  /* ================= BAR DATA ================= */
  const barData = loans.map((loan) => ({
    id: `Loan ${loan.id}`,
    amount: loan.amount,
  }));

  return (
    <Container maxWidth="xl" sx={{ mt: 6 }}>
      <Typography variant="h4" gutterBottom>
        Loan Analytics Dashboard
      </Typography>

      {/* ===================== CHARTS ===================== */}
      <Box display="flex" gap={4} flexWrap="wrap" mb={6}>
        {/* PIE CHART */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Loan Status Distribution
          </Typography>

          <PieChart width={400} height={350}>
            <Pie
              data={pieData}
              dataKey="value"
              nameKey="name"
              label
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={index}
                  fill={COLORS[entry.name]}
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </Paper>

        {/* BAR CHART */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Loan Amounts
          </Typography>

          <BarChart width={500} height={350} data={barData}>
            <XAxis dataKey="id" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="amount" />
          </BarChart>
        </Paper>
      </Box>

      {/* ===================== LOANS TABLE ===================== */}
      <Typography variant="h5" gutterBottom>
        All Loan Applications
      </Typography>

      {loans.length === 0 ? (
        <Typography color="text.primary">
          No loan records found.
        </Typography>
      ) : (
        <Paper>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>User Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loans.map((loan) => (
                <TableRow key={loan.id}>
                  <TableCell>{loan.id}</TableCell>
                  <TableCell>{loan.user_name}</TableCell>
                  <TableCell>{loan.user_email}</TableCell>
                  <TableCell>
                    ₹{loan.amount.toFixed(2)}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      color:
                        loan.status === "approved"
                          ? "green"
                          : loan.status === "rejected"
                          ? "red"
                          : "orange",
                    }}
                  >
                    {loan.status.toUpperCase()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Paper>
      )}
    </Container>
  );
};

export default AdminPanel;
