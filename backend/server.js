const express = require("express");
const cors = require("cors");

const grantsRoutes = require("./routes/grants");
const applicationsRoutes = require("./routes/applications");

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Grant Application API is running",
  });
});

app.use("/grants", grantsRoutes);
app.use("/applications", applicationsRoutes);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});