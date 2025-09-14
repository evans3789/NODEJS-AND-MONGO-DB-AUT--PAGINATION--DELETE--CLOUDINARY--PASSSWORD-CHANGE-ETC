import express from "express";
import authMiddlerWare from "../middlewares/authMiddleware.js";

const homeRoute = express.Router();

homeRoute.get("/home", authMiddlerWare, (req, res) => {
  res.json({
    message: "Welcome to home page",
  });
});
export default homeRoute;
