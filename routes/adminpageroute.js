import express from "express";
import authMiddlerWare from "../middlewares/authMiddleware.js";
import adminMiddleware from "../middlewares/adminmiddleware.js";

const adminRoute = express.Router();

adminRoute.get("/admin", authMiddlerWare, adminMiddleware, (req, res) => {
  res.json({
    message: "Welcome to admin panel",
  });
});
export default adminRoute;
