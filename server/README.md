# Server

This folder contains the Express and MongoDB API for the E-Store project.

## Environment Variables

Create a `.env` file in this folder and define these variables exactly:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/e-store
JWT_SECRET=your_jwt_secret_here
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
```

## Scripts

```bash
npm start
```

## Notes

- `.env` is ignored by git.
- The server reads environment values from `src/config/config.js` and `src/config/cloudinary.js`.