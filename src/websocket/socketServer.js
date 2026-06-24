const WebSocket = require("ws");
const jwt = require("jsonwebtoken");
const url = require("url");
const path = require("path");

const logMonitor = require("../services/logMonitor");

const initializeWebSocket = (server) => {
    console.log("WebSocket Server Initialized");
    const wss = new WebSocket.Server({
    server
  });

  wss.on("connection", (ws, req) => {

    try {

      const parsedUrl = url.parse(
        req.url,
        true
      );

      const token =
        parsedUrl.query.token;

      if (!token) {

        ws.send(
          JSON.stringify({
            error: "Token Required"
          })
        );

        ws.close();

        return;
      }

      const decoded = jwt.verify(
        token,
        process.env.JWT_SECRET
      );

      console.log(
        "Authenticated User:",
        decoded.id
      );

      const fileName =
        parsedUrl.pathname
          .split("/")
          .pop();

      const lines =
        parseInt(
          parsedUrl.query.lines
        ) || 10;

      const filePath =
        path.join(
          process.cwd(),
          "logs",
          fileName
        );

      const history =
        logMonitor.readLastLines(
          filePath,
          lines
        );
        logMonitor.addClient(filePath,ws);

      ws.send(
        JSON.stringify({
          type: "history",
          data: history
        })
      );

      console.log(
        `${decoded.id} connected to ${fileName}`
      );

     ws.on("close", () => {

  logMonitor.removeClient(
    filePath,
    ws
  );

  console.log(
    `${decoded.id} disconnected`
  );

});

    } catch (error) {

      console.log(error.message);

      ws.send(
        JSON.stringify({
          error: "Invalid Token Or File"
        })
      );

      ws.close();

    }

  });

};

module.exports = initializeWebSocket;