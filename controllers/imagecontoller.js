import imageModel from "../models/imagemodel.js";
import { uploadToCloudinary } from "../helpers/cloudinary-helper.js";
import fs from "fs";
import cloudinary from "../config/cloudinary.js";
const uploadImage = async (req, res) => {
  try {
    // check if file is missing in the request object
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "File is required! Please uplaod an image",
      });
    }
    // upload to cloudinary

    const { url, publicId } = await uploadToCloudinary(req.file.path);

    //store image url and publicId along with the uplaoded user id in db
    const newlyUploadedImage = new imageModel({
      url,
      publicId,
      uploadedBy: req.userInfo.userId,
    });
    await newlyUploadedImage.save();

    //delete file from local storage

    fs.unlinkSync(req.file.path);
    res.status(201).json({
      success: true,
      message: "Image uploaded successfuly",
      image: newlyUploadedImage,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please try again",
    });
  }
};

const fetchImage = async (req, res) => {
  try {
    //pagination
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;
    const sortBy = req.query.sortBy || "createdAt";
    const sortOrder = req.query.sortOrder === "asc" ? 1 : -1;
    const totalImages = await imageModel.countDocuments();
    const totalPages = Math.ceil(totalImages / limit);

    const sortObj = {};
    sortObj[sortBy] = sortOrder;
    const images = await imageModel.find().sort(sortObj).skip(skip).limit(limit);

    if (images) {
      res.status(200).json({
        success: true,
        message: "Images fetched",
        currentPage: page,
        totalPages: totalPages,
        totalImages: totalImages,
        data: images,
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please try again",
    });
  }
};

//delete image fuctionality

const deleteImage = async (req, res) => {
  try {
    const currentImageId = req.params.id;
    const userId = req.userInfo.userId;

    const image = await imageModel.findById(currentImageId);
    if (!image) {
      return res.status(400).json({
        success: false,
        message: "Image not found",
      });
    }

    //check if the image is uploaded by current user who is trying to delete image
    if (image.uploadedBy.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this image",
      });
    }

    //delete image from cloudinary storage
    await cloudinary.uploader.destroy(image.publicId);
    //delete from mongodb
    await imageModel.findByIdAndDelete(currentImageId);
    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please try again.",
    });
  }
};

export { uploadImage, fetchImage, deleteImage };
