const mongoose = require("mongoose");

const connectDB = async () => {
  const mongoURI = process.env.MONGO_URI;

  if (!mongoURI || typeof mongoURI !== "string") {
    console.error(
      "Missing or invalid MONGO_URI environment variable. Set it in your .env file or .env.example.",
    );
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoURI);

    console.log("MongoDB Connected");
  } catch (error) {
    console.log(error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
