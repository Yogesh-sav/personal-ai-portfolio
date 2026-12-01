import mongoose from 'mongoose';

const knowledgeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'project',
        'skill',
        'experience',
        'education',
        'profile',
        'other',
      ],
    },
    relatedProject: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      default: null,
    },

    keywords: {
      type: [
        {
          type: String,
          trim: true,
        },
      ],
      default: [],
    },
    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Knowledge = mongoose.model('Knowledge', knowledgeSchema);

export default Knowledge;