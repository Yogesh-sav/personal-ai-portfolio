
import mongoose from 'mongoose';
import Knowledge from '../models/Knowledge.js';
import Project from '../models/Project.js';
import {
  findSensitiveKnowledgeContent,
} from '../services/knowledgeSecurityService.js';

// Get all published knowledge
export const getKnowledge = async (req, res) => {
  try {
    const { category } = res.locals.validatedQuery;

    const filter = {
      isPublished: true,
    };

    if (category) {
      filter.category = category;
    }

    const knowledge = await Knowledge.find(filter)
      .populate('relatedProject', 'title slug')
      .sort({ category: 1, title: 1 });

    res.status(200).json({
      success: true,
      count: knowledge.length,
      data: knowledge,
    });
  } catch (error) {
    console.error('Failed to fetch knowledge:', error);

    res.status(500).json({
      success: false,
      message: 'Failed to fetch knowledge',
    });
  }
};

// Get all knowledge entries for admin (including unpublished)
export const getAdminKnowledge = async (req, res) => {
  try {
    const knowledge = await Knowledge.find()
      .populate('relatedProject', 'title slug')
      .sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: knowledge.length,
      data: knowledge,
    });
  } catch (error) {
    console.error('Failed to fetch admin knowledge:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch knowledge',
    });
  }
};

// Create knowledge (Admin only)
export const createKnowledge = async (req, res) => {
  try {
    const {
      title,
      content,
      category,
      relatedProject,
      keywords,
      isPublished,
    } = req.body;

    if (!title || !content || !category) {
      return res.status(400).json({
        success: false,
        message: 'Title, content, and category are required',
      });
    }

    // Prevent recognizable secrets from entering published Knowledge.
    const willBePublished = isPublished !== false;

    if (willBePublished) {
      const securityCheck = findSensitiveKnowledgeContent({
        title,
        content,
        keywords,
      });

      if (securityCheck.detected) {
        return res.status(400).json({
          success: false,
          message:
            'This Knowledge entry appears to contain sensitive credentials or secrets. Remove them before publishing.',
        });
      }
    }

    // Verify that the related project exists
    if (relatedProject) {
      const projectExists = await Project.findById(relatedProject);

      if (!projectExists) {
        return res.status(404).json({
          success: false,
          message: 'Related project not found',
        });
      }
    }

    const knowledge = await Knowledge.create({
      title,
      content,
      category,
      relatedProject,
      keywords,
      isPublished,
    });

    res.status(201).json({
      success: true,
      message: 'Knowledge created successfully',
      data: knowledge,
    });
  } catch (error) {
    console.error('Failed to create knowledge:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid knowledge data',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create knowledge',
    });
  }
};

// Update knowledge (Admin only)
export const updateKnowledge = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid knowledge ID',
      });
    }

    const allowedFields = [
      'title',
      'content',
      'category',
      'relatedProject',
      'keywords',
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

    // Load the existing record to validate its final published content.
    const existingKnowledge = await Knowledge.findById(id);

    if (!existingKnowledge) {
      return res.status(404).json({
        success: false,
        message: 'Knowledge not found',
      });
    }

    // Build the effective record after applying requested updates.
    const updatedContent = {
      title: updates.title ?? existingKnowledge.title,
      content: updates.content ?? existingKnowledge.content,
      keywords: updates.keywords ?? existingKnowledge.keywords,
      isPublished:
        updates.isPublished ?? existingKnowledge.isPublished,
    };

    // Only published content must pass the security check.
    if (updatedContent.isPublished) {
      const securityCheck = findSensitiveKnowledgeContent({
        title: updatedContent.title,
        content: updatedContent.content,
        keywords: updatedContent.keywords,
      });

      if (securityCheck.detected) {
        return res.status(400).json({
          success: false,
          message:
            'This Knowledge entry appears to contain sensitive credentials or secrets. Remove them before publishing.',
        });
      }
    }

    // Verify that the related project exists
    if (updates.relatedProject) {
      const projectExists = await Project.findById(
        updates.relatedProject
      );

      if (!projectExists) {
        return res.status(404).json({
          success: false,
          message: 'Related project not found',
        });
      }
    }

    const knowledge = await Knowledge.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!knowledge) {
      return res.status(404).json({
        success: false,
        message: 'Knowledge not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Knowledge updated successfully',
      data: knowledge,
    });
  } catch (error) {
    console.error('Failed to update knowledge:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid knowledge data',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update knowledge',
    });
  }
};

// Delete knowledge (Admin only)
export const deleteKnowledge = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid knowledge ID',
      });
    }

    const knowledge = await Knowledge.findByIdAndDelete(id);

    if (!knowledge) {
      return res.status(404).json({
        success: false,
        message: 'Knowledge not found',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Knowledge deleted successfully',
    });
  } catch (error) {
    console.error('Failed to delete knowledge:', error);

    if (error.name === 'ValidationError' || error.name === 'CastError') {
      return res.status(400).json({
        success: false,
        message: 'Invalid knowledge data',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete knowledge',
    });
  }
};
