import mongoose from 'mongoose';

const forumThreadSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 150
  },
  content: {
    type: String,
    required: true,
    minlength: 10
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    enum: ['GENERAL', 'MEDICAL', 'GROOMING', 'NUTRITION', 'BEHAVIOR', 'PLAYDATE'],
    default: 'GENERAL'
  },
  group: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Group',
    default: null // Null means it's a public/global forum thread
  },
  isUrgent: {
    type: Boolean,
    default: false
  },
  isResolved: {
    type: Boolean,
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

export default mongoose.model('ForumThread', forumThreadSchema);
