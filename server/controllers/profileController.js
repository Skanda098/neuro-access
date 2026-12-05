import UserProfile from '../models/UserProfile.js';

const ALLOWED_FIELDS = ['fontSize', 'fontFamily', 'lineSpacing', 'contrastMode', 'speechRate', 'language'];

let inMemoryProfile = {
  userId: 'default-user',
  fontSize: 18,
  fontFamily: 'sans-serif',
  lineSpacing: 1.6,
  contrastMode: 'standard',
  speechRate: 1.0,
  language: 'en'
};

const pickAllowedFields = (body = {}) => {
  const updates = {};
  for (const key of ALLOWED_FIELDS) {
    if (body[key] !== undefined) {
      updates[key] = body[key];
    }
  }
  return updates;
};

const isDbConnected = () => UserProfile.db?.readyState === 1;

export const getProfile = async (req, res) => {
  try {
    if (!isDbConnected()) {
      return res.status(200).json(inMemoryProfile);
    }

    let profile = await UserProfile.findOne({ userId: 'default-user' });
    if (!profile) {
      profile = await UserProfile.create({ userId: 'default-user' });
    }
    res.status(200).json(profile);
  } catch (error) {
    console.warn('Profile read fallback:', error.message);
    res.status(200).json(inMemoryProfile);
  }
};

export const updateProfile = async (req, res) => {
  const updates = pickAllowedFields(req.body);
  inMemoryProfile = { ...inMemoryProfile, ...updates };

  try {
    if (!isDbConnected()) {
      return res.status(200).json(inMemoryProfile);
    }

    const updatedProfile = await UserProfile.findOneAndUpdate(
      { userId: 'default-user' },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(200).json(updatedProfile);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile settings.' });
  }
};
