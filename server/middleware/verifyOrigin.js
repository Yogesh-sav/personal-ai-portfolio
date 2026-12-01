const verifyOrigin = (req, res, next) => {
  const allowedOrigin = process.env.CLIENT_URL;
  const requestOrigin = req.get('Origin');

  const stateChangingMethods = ['POST', 'PUT', 'PATCH', 'DELETE'];

  if (!stateChangingMethods.includes(req.method)) {
    return next();
  }

  if (!allowedOrigin || !requestOrigin || requestOrigin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: 'Request origin not allowed',
    });
  }

  next();
};

export default verifyOrigin;