import express from "express";
import { deleteImage, fetchImage, uploadImage } from "../controllers/imagecontoller.js";
import uplaodMiddleware from "../middlewares/uploadmiddleware.js";
import authMiddlerWare from "../middlewares/authMiddleware.js";

const imageRoute = express.Router();

//upload router
imageRoute.post("/image_upload", uplaodMiddleware.single("image"), authMiddlerWare, uploadImage);
//get router
imageRoute.get("/get_images", authMiddlerWare, fetchImage);
imageRoute.post("/:id", authMiddlerWare, deleteImage);
export default imageRoute;
