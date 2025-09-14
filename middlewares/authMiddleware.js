import jwt from "jsonwebtoken";
const authMiddlerWare = (req, res, next) => {
  //   const { token } = req.headers; // when we pass it to header directly
  const authHeader = req.headers["authorization"]; // when we user bearer token
  const token = authHeader && authHeader.split(" ")[1];
  try {
    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access dinied! Please login ",
      });
    }

    const decodedToken = jwt.verify(token, process.env.JWT_SECRET_KEY);
    req.userInfo = decodedToken;
    next();
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: "Invalid or expired token! Login again" });
  }
};

export default authMiddlerWare;
