
import Profile from '../models/Profile.js';

// Get the portfolio profile
export const getProfile = async (req, res) => {
  try {
    const profile = await Profile.findOne();

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    res.status(200).json({
      success: true,
      data: profile,
    });
  } catch (error) {
    console.error('Failed to fetch profile:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch profile',
    });
  }
};

// Create the portfolio profile (Admin only)
export const createProfile = async (req, res) => {
  try {
    const existingProfile = await Profile.findOne();

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: 'A profile already exists. Update the existing profile instead.',
      });
    }

    const {
      name,
      title,
      introduction,
      about,
      email,
      location,
      githubUrl,
      linkedinUrl,
      profileImage,
      resumeUrl,
    } = req.body;

    const profile = await Profile.create({
      name,
      title,
      introduction,
      about,
      email,
      location,
      githubUrl,
      linkedinUrl,
      profileImage,
      resumeUrl,
    });

    res.status(201).json({
      success: true,
      message: 'Profile created successfully',
      data: profile,
    });
  } catch (error) {
    console.error('Failed to create profile:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid profile data',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create profile',
    });
  }
};

// Update the existing portfolio profile (Admin only)
export const updateProfile = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'title',
      'introduction',
      'about',
      'email',
      'location',
      'githubUrl',
      'linkedinUrl',
      'profileImage',
      'resumeUrl',
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No valid fields provided for update',
      });
    }

    const profile = await Profile.findOneAndUpdate(
      {},
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found. Create a profile first.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: profile,
    });
  } catch (error) {
    console.error('Failed to update profile:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid profile data',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update profile',
    });
  }
};
