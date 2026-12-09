const { S3Client } = require("@aws-sdk/client-s3");

/**
 * Check whether required AWS S3 environment variables are present.
 * @returns {boolean}
 */
const isS3Configured = () => {
    return Boolean(
        process.env.AWS_REGION &&
        process.env.AWS_ACCESS_KEY_ID &&
        process.env.AWS_SECRET_ACCESS_KEY &&
        process.env.AWS_S3_BUCKET_NAME
    );
};

const s3 = new S3Client({
    region: process.env.AWS_REGION || "us-east-1",
    credentials:
        process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY
            ? {
                  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
                  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
              }
            : undefined
});

module.exports = s3;
module.exports.isS3Configured = isS3Configured;
