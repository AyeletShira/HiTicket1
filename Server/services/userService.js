import jwt from 'jsonwebtoken';
import UserAuth from '../models/userAuthModel.js';
import UserProfile from '../models/userProfileModel.js';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose'; 
// const JWT_SECRET = process.env.JWT_SECRET || 'secret_key';

export const registerUser = async (userData) => {
  const userExists = await UserProfile.findOne({ email: userData.email });
  if (userExists) throw new Error('Email already registered');

  const newProfile = new UserProfile({
    fullName: userData.fullName,
    email: userData.email,
    role: userData.role
  });
  const savedProfile = await newProfile.save();

  const newAuth = new UserAuth({
    passwordHash: userData.password,
    userId: savedProfile._id
  });

  await newAuth.save();

  return {
    userId: savedProfile._id,
    role: savedProfile.role,
    name: savedProfile.fullName,
    email: savedProfile.email
  };
};

export const loginUser = async ({ email, password }) => {
  const result = await UserAuth.aggregate([
    {
      $lookup: {
        from: 'userprofiles',
        localField: 'userId',
        foreignField: '_id',
        as: 'profile'
      }
    },
    { $unwind: '$profile' },
    { $match: { 'profile.email': email.trim().toLowerCase() } } // שיפור!
  ]);

  if (result.length === 0) {
    throw new Error('Invalid email or password');
  }

  const userAuth = result[0];
const userAuthDoc = await UserAuth.findById(userAuth._id);
if (!userAuthDoc) throw new Error('User not found');

  const isPasswordValid = await userAuthDoc.comparePassword(password);
  if (!isPasswordValid) {
    throw new Error('Invalid email or password');
  }

  const userProfile = userAuth.profile;

  return {
    userId: userProfile._id,
    role: userProfile.role,
    name: userProfile.fullName,
    email: userProfile.email
  };
};


export const getUserNotifications = async (userAuthId) => {

  const result = await UserProfile.aggregate([
    { $match: { _id: new mongoose.Types.ObjectId(userAuthId) } },
    {
      $project: {
        notifications: {
          $filter: {
            input: '$notifications',
            as: 'notif',
            cond: { $eq: ['$$notif.read', false] }
          }
        }
      }
    },
    {
      $addFields: {
        notifications: {
          $sortArray: {
            input: '$notifications',
            sortBy: { createdAt: 1 } 
          }
        }
      }
    }
  ]);

  if (!result || result.length === 0) {
    throw new Error("User not found or no unread notifications");
  }

  return result[0].notifications;
};

