const adminMiddleware = (req, res, next) => {
  const role = req.userInfo.role;

  if (role !== "admin") {
    res.status(401).json({
      success: false,
      message: "Access dinied! Only Admins Allowed",
    });
  }

  next();
};

export default adminMiddleware;
