const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

// 1. Cloudinary ko Config karna (Judna)
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

// 2. Storage Define karna (Kahan save hoga)
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'wanderlust_DEV', // Cloudinary par is naam ka folder banega
        allowedFormats: ["png", "jpg", "jpeg"], // Sirf ye files allowed hongi
    },
});

module.exports = {
    cloudinary,
    storage
}