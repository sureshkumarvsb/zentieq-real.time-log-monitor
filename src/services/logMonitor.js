const fs = require("fs");

class LogMonitor {

  constructor() {

    this.monitors = new Map();

  }

  readLastLines(filePath, lines = 10) {

    const content = fs
      .readFileSync(filePath, "utf8")
      .split("\n")
      .filter(line => line.trim());

    return content.slice(-lines);

  }

  addClient(filePath, ws) {

    if (!this.monitors.has(filePath)) {

      const stats = fs.statSync(filePath);

      this.monitors.set(filePath, {
        clients: new Set(),
        offset: stats.size,
        interval: null
      });

      this.startMonitoring(filePath);

    }

    this.monitors
      .get(filePath)
      .clients
      .add(ws);

  }

  removeClient(filePath, ws) {

    const monitor =
      this.monitors.get(filePath);

    if (!monitor) return;

    monitor.clients.delete(ws);

    if (monitor.clients.size === 0) {

      clearInterval(
        monitor.interval
      );

      this.monitors.delete(filePath);

      console.log(
        `Stopped monitoring ${filePath}`
      );

    }

  }

  startMonitoring(filePath) {

    const monitor =
      this.monitors.get(filePath);

    monitor.interval =
      setInterval(() => {

        try {

          const stats =
            fs.statSync(filePath);

          // File Truncation Handling
          if (
            stats.size <
            monitor.offset
          ) {

            console.log(
              "File Truncated"
            );

            monitor.offset =
              stats.size;

          }

          // New Content Detection
          if (
            stats.size >
            monitor.offset
          ) {

            const stream =
              fs.createReadStream(
                filePath,
                {
                  start:
                    monitor.offset,
                  end:
                    stats.size
                }
              );

            let data = "";

            stream.on(
              "data",
              chunk => {
                data += chunk;
              }
            );

            stream.on(
              "end",
              () => {

                monitor.offset =
                  stats.size;

                monitor.clients
                  .forEach(
                    client => {

                      if (
                        client.readyState === 1
                      ) {

                        client.send(
                          JSON.stringify({
                            type:
                              "new_logs",
                            data
                          })
                        );

                      }

                    }
                  );

              }
            );

          }

        } catch (error) {

          console.log(
            error.message
          );

        }

      }, 1000);

  }

}

module.exports =
  new LogMonitor();