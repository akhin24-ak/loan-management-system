import React, { useState } from "react";
import {
  TextField,
  Button,
  Grid,
  Typography,
  MenuItem,
  Select,
  InputLabel,
  FormControl,
  Container,
  Paper,
} from "@mui/material";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";

/* =========================
   CONSTANTS
========================= */

const gradeToRate = {
  A: 0.06,
  B: 0.1,
  C: 0.15,
  D: 0.2,
  E: 0.25,
  F: 0.3,
  G: 0.35,
};

const validationSchema = Yup.object({
  term: Yup.string().required("Required"),
  grade: Yup.string().required("Required"),
  amount: Yup.number().min(0).required("Required"),
  home_ownership: Yup.string().required("Required"),
  annual_inc: Yup.number().min(0).required("Required"),
  dti: Yup.number().min(0).required("Required"),
  delinq_2yrs: Yup.number().min(0).integer().required("Required"),
  inq_last_6mths: Yup.number().min(0).integer().required("Required"),
  purpose: Yup.string().required("Required"),
  emp_length: Yup.string().required("Required"),
});

const calculateInstallment = (amount, rate, months) => {
  const monthlyRate = rate / 12;
  return (
    (amount * monthlyRate * Math.pow(1 + monthlyRate, months)) /
    (Math.pow(1 + monthlyRate, months) - 1)
  );
};

/* =========================
   COMPONENT
========================= */

const ApplyLoan = () => {
  const navigate = useNavigate();

  const [calculatedInstallment, setCalculatedInstallment] = useState(0);
  const [calculatedRate, setCalculatedRate] = useState(0);

  // ✅ WHAT-IF SIMULATOR STATE
  const [simulatedRisk, setSimulatedRisk] = useState(null);
  const [simulating, setSimulating] = useState(false);

  const formik = useFormik({
    initialValues: {
      term: "",
      grade: "",
      amount: "",
      home_ownership: "",
      annual_inc: "",
      dti: "",
      delinq_2yrs: "",
      inq_last_6mths: "",
      purpose: "",
      emp_length: "",
    },
    validationSchema,
    onSubmit: async (values, { setSubmitting }) => {
      try {
        const rate = gradeToRate[values.grade];
        const months = parseInt(values.term.split(" ")[0]);
        const amount = parseFloat(values.amount);
        const installment = calculateInstallment(amount, rate, months);

        const payload = {
          ...values,
          amount,
          annual_inc: parseFloat(values.annual_inc),
          dti: parseFloat(values.dti),
          delinq_2yrs: parseInt(values.delinq_2yrs),
          inq_last_6mths: parseInt(values.inq_last_6mths),
          int_rate: rate,
          installment,
        };

        await api.post("/loans/apply", payload);
        navigate("/dashboard");
      } catch (err) {
        console.error(err);
        alert("Error applying loan");
      } finally {
        setSubmitting(false);
      }
    },
  });

  /* =========================
     INSTALLMENT CALC
  ========================= */
  const handleChange = (e) => {
    const { name, value } = e.target;
    formik.setFieldValue(name, value);

    const values = { ...formik.values, [name]: value };
    const rate = gradeToRate[values.grade] || 0;
    const months = parseInt(values.term?.split(" ")[0] || 0);
    const amount = parseFloat(values.amount) || 0;

    if (amount > 0 && months && rate) {
      setCalculatedInstallment(
        calculateInstallment(amount, rate, months).toFixed(2)
      );
      setCalculatedRate((rate * 100).toFixed(2));
    } else {
      setCalculatedInstallment(0);
      setCalculatedRate(0);
    }
  };

  /* =========================
     WHAT-IF SIMULATOR
  ========================= */
const simulateRisk = async () => {
  if (
    !formik.values.amount ||
    !formik.values.annual_inc ||
    !formik.values.grade
  ) {
    alert("Please fill minimum fields to simulate");
    return;
  }

  setSimulating(true);

  try {
    const payload = {
      amount: Number(formik.values.amount),
      annual_inc: Number(formik.values.annual_inc),
      dti: Number(formik.values.dti || 0),
      delinq_2yrs: Number(formik.values.delinq_2yrs || 0),
      inq_last_6mths: Number(formik.values.inq_last_6mths || 0),
      emp_length: formik.values.emp_length || "0 years",
      purpose: formik.values.purpose || "other",
      grade: formik.values.grade,
    };

    const res = await api.post("/loans/simulate", payload);
    setSimulatedRisk(res.data.risk_score);
  } catch (err) {
    console.error(err.response?.data || err);
    alert("Simulation failed (check backend logs)");
  } finally {
    setSimulating(false);
  }
};

  /* =========================
     UI
  ========================= */
  return (
    <Container maxWidth="md">
      <Paper elevation={3} sx={{ p: 4, mt: 6 }}>
        <Typography variant="h4" gutterBottom>
          Apply for Loan
        </Typography>

        <form onSubmit={formik.handleSubmit}>
          <Grid container spacing={3}>
            {/* TERM */}
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Term</InputLabel>
                <Select name="term" value={formik.values.term} onChange={handleChange}>
                  <MenuItem value="36 months">36 months</MenuItem>
                  <MenuItem value="60 months">60 months</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* GRADE */}
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Grade</InputLabel>
                <Select name="grade" value={formik.values.grade} onChange={handleChange}>
                  {Object.keys(gradeToRate).map((g) => (
                    <MenuItem key={g} value={g}>{g}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            {/* AMOUNT */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Loan Amount" name="amount" type="number"
                value={formik.values.amount} onChange={handleChange} />
            </Grid>

            {/* INCOME */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Annual Income" name="annual_inc" type="number"
                value={formik.values.annual_inc} onChange={handleChange} />
            </Grid>

            {/* DTI */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="DTI" name="dti" type="number"
                value={formik.values.dti} onChange={handleChange} />
            </Grid>

            {/* DELINQ */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Delinquencies (2 yrs)" name="delinq_2yrs"
                type="number" value={formik.values.delinq_2yrs} onChange={handleChange} />
            </Grid>

            {/* INQUIRIES */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Inquiries (6 months)" name="inq_last_6mths"
                type="number" value={formik.values.inq_last_6mths} onChange={handleChange} />
            </Grid>

            {/* PURPOSE */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Purpose" name="purpose"
                value={formik.values.purpose} onChange={handleChange} />
            </Grid>

            {/* EMP LENGTH */}
            <Grid item xs={12} sm={6}>
              <TextField fullWidth label="Employment Length" name="emp_length"
                value={formik.values.emp_length} onChange={handleChange} />
            </Grid>

            {/* HOME */}
            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Home Ownership</InputLabel>
                <Select name="home_ownership"
                  value={formik.values.home_ownership}
                  onChange={handleChange}>
                  <MenuItem value="OWN">OWN</MenuItem>
                  <MenuItem value="RENT">RENT</MenuItem>
                  <MenuItem value="MORTGAGE">MORTGAGE</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* INFO */}
            <Grid item xs={12}>
              <Typography>Monthly Installment: ₹{calculatedInstallment}</Typography>
              <Typography>Interest Rate: {calculatedRate}%</Typography>
            </Grid>

            {/* SIMULATOR */}
            <Grid item xs={12}>
              <Button variant="outlined" fullWidth onClick={simulateRisk} disabled={simulating}>
                {simulating ? "Simulating..." : "Simulate Risk"}
              </Button>
            </Grid>

            {simulatedRisk !== null && (
              <Grid item xs={12}>
                <Typography
                  variant="h6"
                  sx={{
                    color:
                      simulatedRisk <= 30
                        ? "red"
                        : simulatedRisk <= 70
                        ? "orange"
                        : "green",
                    fontWeight: 600,
                  }}
                >
                  Simulated Risk Score: {simulatedRisk}%
                </Typography>
              </Grid>
            )}

            {/* APPLY */}
            <Grid item xs={12}>
              <Button type="submit" variant="contained" fullWidth>
                Apply
              </Button>
            </Grid>
          </Grid>
        </form>
      </Paper>
    </Container>
  );
};

export default ApplyLoan;
