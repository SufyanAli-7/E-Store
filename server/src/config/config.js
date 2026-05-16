import dotenv from "dotenv";
dotenv.config();


if (!process.env.PORT) {
    throw new Error("PORT is not defined in the environment variables");
}
if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI is not defined in the environment variables");
}
if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not defined in the environment variables");
}
if (!process.env.NODE_ENV) {
    throw new Error("NODE_ENV is not defined in the environment variables");
}
if (!process.env.CORS_ORIGIN) {
    throw new Error("CORS_ORIGIN is not defined in the environment variables");
}

const config = {
  PORT: process.env.PORT,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  NODE_ENV: process.env.NODE_ENV,
  CORS_ORIGIN: process.env.CORS_ORIGIN
};

export default config;
