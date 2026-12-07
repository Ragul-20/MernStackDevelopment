const errormiddleware = (err, req, res, next) => {
    const statuscode = err.statuscode || err.status || 500;

    res.status(statuscode).json({
        success: false,
        message: err.message || "INTERNAL SERVER ERROR"
    });
};

module.exports = errormiddleware;