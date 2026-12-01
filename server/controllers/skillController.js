import Skill from '../models/Skill.js';
import mongoose from 'mongoose';


// Get all public skills
export const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find({
      isPublished: { $ne: false },
    }).sort({
      displayOrder: 1,
      category: 1,
      name: 1,
    });

    res.status(200).json({
      success: true,
      count: skills.length,
      data: skills,
     });
    } catch (error) {
    console.error('Failed to fetch skills:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch skills',
      });
    }
};

// Get all skills for admin (published and unpublished)
export const getAdminSkills = async (req, res) => {
  try {
    const skills = await Skill.find().sort({
      displayOrder: 1,
      category: 1,
      name: 1,
    });

    res.status(200).json({
      success: true,
      count: skills.length,
      data: skills,
    });
  } catch (error) {
    console.error('Failed to fetch admin skills:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch skills',
    });
  }
};

// Create a new skill (Admin only)
export const createSkill = async (req, res) => {
  try {
    const {
      name,
      category,
      proficiency,
      icon,
      displayOrder,
      isPublished,
    } = req.body;

    if (!name || !category) {
      return res.status(400).json({
        success: false,
        message: 'Name and category are required',
      });
    }

    const skill = await Skill.create({
      name,
      category,
      proficiency,
      icon,
      displayOrder,
      isPublished,
    });

    res.status(201).json({
      success: true,
      message: 'Skill created successfully',
      data: skill,
    });

    } catch (error) {
      console.error('Failed to create skill:', error);

      if (error.name === 'ValidationError' || error.name === 'CastError') {
        return res.status(400).json({
            success: false,
            message: 'Invalid skill data',
         });
        }

      return res.status(500).json({
        success: false,
        message: 'Failed to create skill',
      });
    }
}

// Update an existing skill (Admin only)
export const updateSkill = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid skill ID',
      });
    }

    const allowedFields = [
      'name',
      'category',
      'proficiency',
      'icon',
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

    const skill = await Skill.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      data: skill,
    });

    } catch (error) {
        console.error('Failed to update skill:', error);

        if (error.name === 'ValidationError' || error.name === 'CastError') {
            return res.status(400).json({
                success: false,
                message: 'Invalid skill data',
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to update skill',
        });
    }
};

// Delete an existing skill (Admin only)
export const deleteSkill = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid skill ID',
      });
    }

    const skill = await Skill.findByIdAndDelete(id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully',
    });

    } catch (error) {
        console.error('Failed to delete skill:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to delete skill',
        });
    }
};