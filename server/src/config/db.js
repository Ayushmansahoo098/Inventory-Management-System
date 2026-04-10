import mongoose from 'mongoose';

export const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not defined');
  }

  mongoose.set('strictQuery', true);
  return mongoose.connect(process.env.MONGO_URI);
};

