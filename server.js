import express from "express";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import imageRoute from "./routes/imageroute.js";
import userRoute from "./routes/userRoute.js";
import homeRoute from "./routes/homepageroute.js";
import adminRoute from "./routes/adminpageroute.js";
dotenv.config();
//app config
const app = express();
connectDB();
//middlewares
app.use(express.json());
//api endpoints
app.use("/api/images", imageRoute);
app.use("/api/user", userRoute);
app.use("/api/home", homeRoute);
app.use("/api/admin", adminRoute);

//api access point
app.get("/", (req, res) => {
  res.send("SERVER IS RUNNING...");
});

app.listen(process.env.PORT, () => {
  console.log(`Server connected to http://localhost:${process.env.PORT}`);
});
