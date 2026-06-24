const getHealth = (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Server is healthy"
  });
};

const fs = require("fs");
const path = require("path");

const LOG_DIR = path.join(process.cwd(), "logs");

const getLogs = (req, res) => {
  try {

    const files = fs.readdirSync(LOG_DIR);

    res.status(200).json(files);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

const tailLogFile = (req, res) => {

  try {

    const fileName = req.params.fileName;

    const safeFileName = path.basename(fileName);

    if (safeFileName !== fileName) {
      return res.status(400).json({
        message: "Invalid file path"
      });
    }

    const filePath = path.join(
      LOG_DIR,
      safeFileName
    );

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        message: "File not found"
      });
    }

    const lines =
      parseInt(req.query.lines) || 10;

    const content = fs
      .readFileSync(filePath, "utf8")
      .split("\n");

    const result = content.slice(-lines);

    res.status(200).json(result);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

module.exports = {
  getHealth,
  getLogs,
  tailLogFile
};