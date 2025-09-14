import express from "express";
import { changePassword, loginUser, registerUser } from "../controllers/usercontroller.js";
import authMiddlerWare from "../middlewares/authMiddleware.js";

const userRoute = express.Router();

// routes
userRoute.post("/register", registerUser);
userRoute.post("/login", loginUser);
userRoute.post("/changePassword", authMiddlerWare, changePassword);

export default userRoute;
