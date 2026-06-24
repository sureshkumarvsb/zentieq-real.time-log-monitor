const express = require("express");

const router = express.Router();

const {
  getHealth,
  getLogs,
  tailLogFile
} = require("../controllers/logController");

router.get("/health", getHealth);

router.get("/logs", getLogs);

router.get(
  "/logs/:fileName/tail",
  tailLogFile
);

module.exports = router;