
import mongoose from 'mongoose';
import Education from '../models/Education.js';

// Get all education records
export const getEducation = async (req, res) => {
  try {
    const education = await Education.find({
      isPublished: { $ne: false },
    }).sort({
      displayOrder: 1,
      startDate: -1,
    });

    res.status(200).json({
      success: true,
      count: education.length,
      data: education,
    });
  } catch (error) {
    console.error('Failed to fetch education:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch education',
    });
  }
};

// Get all education records for admin (published and unpublished)
export const getAdminEducation = async (req, res) => {
  try {
    const education = await Education.find().sort({
      displayOrder: 1,
      startDate: -1,
    });

    res.status(200).json({
      success: true,
      count: education.length,
      data: education,
    });
  } catch (error) {
    console.error('Failed to fetch admin education:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch education',
    });
  }
};

// Create a new education record (Admin only)
export const createEducation = async (req, res) => {
  try {
    const {
      institution,
      degree,
      fieldOfStudy,
      location,
      startDate,
      endDate,
      currentlyStudying,
      grade,
      description,
      displayOrder,
      isPublished,
    } = req.body;

    const education = await Education.create({
      institution,
      degree,
      fieldOfStudy,
      location,
      startDate,
      endDate,
      currentlyStudying,
      grade,
      description,
      displayOrder,
      isPublished,
    });

    res.status(201).json({
      success: true,
      message: 'Education created successfully',
      data: education,
    });
  } catch (error) {
    console.error('Failed to create education:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid education data',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create education',
    });
  }
};

// Update an existing education record (Admin only)
export const updateEducation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid education ID',
      });
    }

    const allowedFields = [
      'institution',
      'degree',
      'fieldOfStudy',
      'location',
      'startDate',
      'endDate',
      'currentlyStudying',
      'grade',
      'description',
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

    const education = await Education.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });


    if (!education) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Education updated successfully',
      data: education,
    });
  } catch (error) {
    console.error('Failed to update education:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid education data',
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update education',
    });
  }
};

// Delete an existing education record (Admin only)
export const deleteEducation = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid education ID',
      });
    }

    const education = await Education.findByIdAndDelete(id);

    if (!education) {
      return res.status(404).json({
        success: false,
        message: 'Education record not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Education deleted successfully',
    });
  } catch (error) {
    console.error('Failed to delete education:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to delete education',
    });
  }
};
