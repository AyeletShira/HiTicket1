
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

// הגדרת הסכמה
const userAuthSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'UserProfile', required: true, unique: true },
  passwordHash: { type: String, required: true }
});

userAuthSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (err) {
    next(err);
  }
});

// פונקציה להשוואת סיסמה
userAuthSchema.methods.comparePassword = async function (password) {
  return await bcrypt.compare(password, this.passwordHash);
};

// שימוש נכון במודל למניעת רישום כפול
const UserAuth = mongoose.models.UserAuth || mongoose.model('UserAuth', userAuthSchema);

export default UserAuth;
