import Experience from '../models/Experience.js';
import mongoose from 'mongoose';

export const getExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find({
      isPublished: { $ne: false },
    }).sort({
      displayOrder: 1,
      startDate: -1,
    });

    res.status(200).json({
      success: true,
      count: experiences.length,
      data: experiences,
    });
  } catch (error) {
    console.error('Failed to fetch experiences:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch experiences',
    });
  }
};

// Get all experiences for admin (published and unpublished)
export const getAdminExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find().sort({
      displayOrder: 1,
      startDate: -1,
    });

    res.status(200).json({
      success: true,
      count: experiences.length,
      data: experiences,
    });
  } catch (error) {
    console.error('Failed to fetch admin experiences:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch experiences',
    });
  }
};

// Create a new experience (Admin only)
export const createExperience = async (req, res) => {
  try {
    const {
      company,
      position,
      employmentType,
      location,
      description,
      technologies,
      startDate,
      endDate,
      currentlyWorking,
      displayOrder,
      isPublished,
    } = req.body;

    if (!company || !position || !description || !startDate) {
      return res.status(400).json({
        success: false,
        message: 'Company, position, description, and start date are required',
      });
    }

    const experience = await Experience.create({
      company,
      position,
      employmentType,
      location,
      description,
      technologies,
      startDate,
      endDate,
      currentlyWorking,
      displayOrder,
      isPublished,
    });

    res.status(201).json({
      success: true,
      message: 'Experience created successfully',
      data: experience,
    });

  } catch (error) {
    console.error('Failed to create experience:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid experience data',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create experience',
    });
  }
};

// Update an existing experience (Admin only)
export const updateExperience = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
      success: false,
      message: 'Invalid experience ID',
      });
    }

    const allowedFields = [
      'company',
      'position',
      'employmentType',
      'location',
      'description',
      'technologies',
      'startDate',
      'endDate',
      'currentlyWorking',
      'displayOrder',
      'isPublished',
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

    const experience = await Experience.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Experience updated successfully',
      data: experience,
    });

  } catch (error) {
    console.error('Failed to update experience:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid experience data',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update experience',
    });
  }
};

// Delete an existing experience (Admin only)
export const deleteExperience = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid experience ID',
      });
    }

    const experience = await Experience.findByIdAndDelete(id);

    if (!experience) {
      return res.status(404).json({
        success: false,
        message: 'Experience not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Experience deleted successfully',
    });

    } catch (error) {
      console.error('Failed to delete experience:', error);

      return res.status(500).json({
        success: false,
        message: 'Failed to delete experience',
      });
    }
};