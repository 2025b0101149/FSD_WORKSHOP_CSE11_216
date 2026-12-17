import "dotenv/config";
import express from "express";
import employeeRoutes from "./routes/employees.js";

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    status: "ok",
    service: "HRMS Employee API",
    message: "HRMS Employee API is running",
    timestamp: new Date().toISOString(),
  });
});

app.use("/api/employees", employeeRoutes);

app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

app.use((error, req, res, next) => {
  if (error.status === 400 || error.status === 409) {
    return res.status(error.status).json({ error: error.message });
  }

  if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
    return res.status(400).json({ error: "Request body must be valid JSON" });
  }

  console.error(error);
  res.status(500).json({ error: "Internal server error" });
});

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`HRMS API running at http://localhost:${port}`);
  console.log("Employee data is stored locally in BACK_END/lab7/HRMS/data/employees.json");
});
