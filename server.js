
const express = require("express");

const app = express();

const PORT = 3000;

// Middleware
app.use(express.json());

// Import internship routes
const internshipRoutes = require("./routes/internshipRoutes");

// Connect routes
app.use("/api/internships", internshipRoutes);

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Internship API is running!"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
