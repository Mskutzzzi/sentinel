const AWS = require('aws-sdk');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

/**
 * Upload a file buffer to S3.
 * @param {Buffer} buffer
 * @param {string} originalName
 * @param {string} reportId
 * @returns {Promise<string>} Public URL
 */
async function uploadToS3(buffer, originalName, reportId) {
  const ext = path.extname(originalName) || '.jpg';
  const key = `reports/${reportId}/${uuidv4()}${ext}`;

  const params = {
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: buffer,
    ContentType: 'image/jpeg',
    ACL: 'public-read',
  };

  const result = await s3.upload(params).promise();
  return result.Location;
}

module.exports = { uploadToS3 };
