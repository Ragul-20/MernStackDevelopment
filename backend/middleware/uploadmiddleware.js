const multer = require("multer");

const ALLOWED_IMAGE_MIME_TYPES = new Set([
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif"
]);

const storage = multer.memoryStorage();

const upload = multer({
    storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype)) {
            cb(null, true);
        } else {
            const error = new Error("Only JPEG, PNG, WebP, and GIF image files are allowed");
            error.statusCode = 400;
            cb(error);
        }
    }
});

module.exports = upload;
