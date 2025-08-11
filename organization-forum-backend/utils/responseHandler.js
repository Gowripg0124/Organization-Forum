exports.success = (res, message, data = {}, status = 200) => {
  return res.status(status).json({
    success: true,
    message,
    ...(Object.keys(data).length && { data }),
  });
};

exports.error = (res, message, status = 400) => {
  return res.status(status).json({
    success: false,
    message,
  });
};

exports.serverError = (res, error, message = "Server error") => {
  return res.status(500).json({
    success: false,
    message,
    error: error.message || error,
  });
};
