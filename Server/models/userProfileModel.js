import mongoose from 'mongoose';

const userProfileSchema = new mongoose.Schema({
  fullName: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  role: {
    type: String,
    enum: ['admin', 'eventManager', 'client'],
    default: 'client'
  },
  auth: { type: mongoose.Schema.Types.ObjectId, ref: 'UserAuth' },
   notifications: [
    {
      message: { type: String, required: true },
      type: { type: String, enum: ['approvalRequest', 'eventUpdate', 'general'], default: 'approvalRequest' },
      eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event',default: '685c771f03059a1f91f3fa66' },
      read: { type: Boolean, default: false },
      createdAt: { type: Date, default: Date.now }
    }
    ]
});

const UserProfile = mongoose.model('UserProfile', userProfileSchema);
export default UserProfile;

