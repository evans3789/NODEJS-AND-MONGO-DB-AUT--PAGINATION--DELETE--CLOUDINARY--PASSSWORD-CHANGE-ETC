import validator from "validator";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "../models/usermodel.js";

const registerUser = async (req, res) => {
  try {
    const { fname, lname, username, password, email, role } = req.body;

    //check if all fields are provided
    if (!fname || !lname || !username || !password || !email) {
      return res.status(401).json({
        success: false,
        message: "All fields must be provided!",
      });
    }

    //check if user exists
    const user = await userModel.findOne({ $or: [{ username }, { email }] });
    if (user) {
      return res.status(401).json({
        success: false,
        message: "User exists! Try a different email  and username",
      });
    }

    //check if email is valid
    if (!validator.isEmail(email)) {
      return res.status(401).json({
        success: false,
        message: "Use avalid email",
      });
    }

    //check if password has more than 8 characters
    if (password.length < 8) {
      return res.status(401).json({
        success: false,
        message: "Password must have more than 8 characters!",
      });
    }

    // encrypt password
    const salt = await bcrypt.genSalt(10);
    const hashedPassoword = await bcrypt.hash(password, salt);

    //save new user to db
    const newUser = await userModel.create({
      fname,
      lname,
      username,
      password: hashedPassoword,
      email,
      role: role || "user",
    });
    res.status(201).json({
      success: true,
      message: "User registered successfully!",
      newUser,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please try again",
    });
  }
};

const loginUser = async (req, res) => {
  try {
    //get data need to login
    const { username, password } = req.body;

    //check if username exists
    const user = await userModel.findOne({ username });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invlaid username or password! Please try again",
      });
    }

    //check if password is correct
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: "Wrong password! Please try again",
      });
    }

    // generate token
    const token = jwt.sign(
      {
        userId: user._id,
        username: user.userModel,
        role: user.role,
      },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "30m" }
    );
    res.status(200).json({
      success: true,
      message: "You have logged in successfully",
      user: { username },
      token: token,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Please try again",
    });
  }
};

// change password

const changePassword = async (req, res) => {
  try {
    const userId = req.userInfo.userId;

    //extract old and new password
    const { oldPassword, newPassword } = req.body;
    //find the current logged in user
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "User not found!",
      });
    }
    // check if old password is correct
    const isPasswordMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordMatch) {
      return res.status(400).json({
        success: false,
        message: "Old password is wrong",
      });
    }

    // hash the new password
    const salt = await bcrypt.genSalt(10);
    const newHashedPassword = await bcrypt.hash(newPassword, salt);

    //update user password
    user.password = newHashedPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Something went wrong! Try again later.",
    });
  }
};

export { registerUser, loginUser, changePassword };
