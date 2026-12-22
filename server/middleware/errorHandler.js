// CENTRALIZED ERROR HANDLING MIDDLEWARE
function errorHandler(error, req, res, next) {
  // GUARD CLAUSE — Prevent sending a response twice.
  //
  // If an error occurs AFTER the response has already started,
  // we cannot replace it with a new error response.
  //
  // Attempting to do so would cause ERR_HTTP_HEADERS_SENT,
  // creating an additional error while handling the original error.
  //
  // next(error) does not fix the original error.
  // It delegates responsibility to the next available error handler.
  //
  // Since our custom error middleware is the last registered
  // error handler, Express's built-in default error handler takes over.
  //
  // If the response has already started but hasn't finished,
  // the default handler can close the connection.
  // It cannot replace the response that was already sent.
  //
  // return stops our current middleware from executing further,
  // preventing an attempt to send a second response.

  if (res.headersSent) {
    return next(error);
  }

  console.error(error.name, error.message);

  // Mongoose Error Types
  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Validation failed.",
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid data format.",
    });
  }

  // Invalid JSON Request Body
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      message: "Invalid JSON format.",
    });
  }

  // HTTP Client Errors
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({
      message: "Invalid request.",
    });
  }

  // Unexpected Server Errors
  res.status(500).json({
    message: "Internal server error.",
  });
}

export default errorHandler;
