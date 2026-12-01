
import Project from '../models/Project.js';
import mongoose from 'mongoose';

// Get all public projects
export const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      status: { $in: ['completed', 'in-progress'] },
    }).sort({
      featured: -1,
      displayOrder: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error('Failed to fetch projects:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch projects',
    });
  }
};

// Get all projects for admin (including planned projects)
export const getAdminProjects = async (req, res) => {
  try {
    const projects = await Project.find().sort({
      featured: -1,
      displayOrder: 1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    console.error('Failed to fetch admin projects:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch projects',
    });
  }
};

// Get a single project by slug
export const getProjectBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const project = await Project.findOne({
      slug,
      status: { $in: ['completed', 'in-progress'] },
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: project,
    });
  } catch (error) {
    console.error('Failed to fetch project:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to fetch project',
    });
  }
};

// Create a new project (Admin only)
export const createProject = async (req, res) => {
  try {
    const {
      title,
      slug,
      shortDescription,
      description,
      technologies,
      category,
      image,
      githubUrl,
      liveUrl,
      featured,
      status,
      displayOrder,
    } = req.body;

    if (!title || !slug || !shortDescription || !description) {
      return res.status(400).json({
        success: false,
        message: 'Title, slug, short description, and description are required',
      });
    }

    const existingProject = await Project.findOne({ slug });

    if (existingProject) {
      return res.status(409).json({
        success: false,
        message: 'A project with this slug already exists',
      });
    }

    const project = await Project.create({
      title,
      slug,
      shortDescription,
      description,
      technologies,
      category,
      image,
      githubUrl,
      liveUrl,
      featured,
      status,
      displayOrder,
    });

    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    });
  } catch (error) {
    console.error('Failed to create project:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A project with this slug already exists',
      });
    }

    if (
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project data',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to create project',
    });
  }
};

// Update an existing project (Admin only)
export const updateProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID',
      });
    }

    const allowedFields = [
      'title',
      'slug',
      'shortDescription',
      'description',
      'technologies',
      'category',
      'image',
      'githubUrl',
      'liveUrl',
      'featured',
      'status',
      'displayOrder',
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

    const project = await Project.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    console.error('Failed to update project:', error);

    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'A project with this slug already exists',
      });
    }

    if (
      error.name === 'ValidationError' ||
      error.name === 'CastError'
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project data',
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update project',
    });
  }
};

// Delete an existing project (Admin only)
export const deleteProject = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid project ID',
      });
    }

    const project = await Project.findByIdAndDelete(id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    console.error('Failed to delete project:', error);

    return res.status(500).json({
      success: false,
      message: 'Failed to delete project',
    });
  }
};
