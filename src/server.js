require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const logRoutes = require("./routes/logRoutes");

const initializeWebSocket =
  require("./websocket/socketServer");

const app = express();
const server = http.createServer(app);
connectDB();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/", logRoutes);

app.get("/", (req, res) => {
  res.send("Server Running");
});


initializeWebSocket(server);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server Running On ${PORT}`);
});