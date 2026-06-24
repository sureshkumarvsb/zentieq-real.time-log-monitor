const fs = require("fs");

setInterval(() => {
  fs.appendFileSync(
    "./logs/app.log",
    `${new Date()} New Log Entry\n`
  );

  console.log("Log Added");
}, 3000);