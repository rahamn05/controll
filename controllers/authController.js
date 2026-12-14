const authService = require("../services/authService");

exports.login = async (req, res) => {
  try {
    const result = await authService.login(req.body);

    return res.json(result);
  } catch (error) {
    console.error("Login error:", error);

    return res.status(error.statusCode || 500).json({
      message: error.statusCode
        ? error.message
        : "Login failed"
    });
  }
};

exports.getMe = (req, res) => {
  const user = authService.getMe(req.user);

  return res.json(user);
};