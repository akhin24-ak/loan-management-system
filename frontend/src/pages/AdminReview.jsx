import { useEffect, useState } from "react";
import api from "../api/axios";
import {
  Container,
  Typography,
  Table,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Paper,
  Button,
  TextField,
  Box,
} from "@mui/material";

const AdminReview = () => {
  const [loans, setLoans] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/loans/review").then((res) => setLoans(res.data));
  }, []);

  return (
    <Container maxWidth={false} sx={{ mt: 6 }}>
      <Typography variant="h4" gutterBottom>
        Pending Loan Reviews
      </Typography>

      {loans.length === 0 ? (
        <Typography color="text.primary">
          No pending loans for review.
        </Typography>
      ) : (
        <Paper sx={{ width: "100%", overflowX: "auto" }}>
          <Box sx={{ minWidth: 1600 }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>User</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Annual Income</TableCell>
                  <TableCell>DTI</TableCell>
                  <TableCell>Delinquencies</TableCell>
                  <TableCell>Inquiries (6M)</TableCell>
                  <TableCell>Employment</TableCell>
                  <TableCell>Purpose</TableCell>
                  <TableCell>Grade</TableCell>
                  <TableCell>Risk %</TableCell>
                  <TableCell>Action</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {loans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {loan.user_email}
                    </TableCell>
                    <TableCell>₹{loan.amount}</TableCell>
                    <TableCell>₹{loan.annual_inc}</TableCell>
                    <TableCell>{loan.dti}</TableCell>
                    <TableCell>{loan.delinq_2yrs}</TableCell>
                    <TableCell>{loan.inq_last_6mths}</TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {loan.emp_length}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {loan.purpose}
                    </TableCell>
                    <TableCell>{loan.grade}</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>
                      {loan.risk_score}%
                    </TableCell>

                    <TableCell sx={{ minWidth: 260 }}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Message to user"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        sx={{ mb: 1 }}
                      />

                      <Button
                        variant="contained"
                        color="success"
                        size="small"
                        sx={{ mr: 1 }}
                        onClick={async () => {
                          if (!message.trim()) {
                            alert("Please enter a message");
                            return;
                          }

                          await api.put(`/loans/approve/${loan.id}`, {
                            message,
                          });

                          window.location.reload();
                        }}
                      >
                        Approve
                      </Button>

                      <Button
                        variant="contained"
                        color="error"
                        size="small"
                        onClick={async () => {
                          if (!message.trim()) {
                            alert("Please enter a message");
                            return;
                          }

                          await api.put(`/loans/reject/${loan.id}`, {
                            message,
                          });

                          window.location.reload();
                        }}
                      >
                        Reject
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Paper>
      )}
    </Container>
  );
};

export default AdminReview;
