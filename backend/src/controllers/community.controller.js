import ForumThread from '../models/ForumThread.js';
import ForumReply from '../models/ForumReply.js';
import Group from '../models/Group.js';
import GroupMessage from '../models/GroupMessage.js';

// --- FORUM THREADS ---
export const getThreads = async (req, res) => {
  try {
    const { category, group } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (group) filter.group = group;

    const threads = await ForumThread.find(filter)
      .populate('author', 'name role')
      .populate('group', 'name')
      .sort({ createdAt: -1 });
    
    res.json(threads);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving threads' });
  }
};

export const createThread = async (req, res) => {
  const { title, content, category, group, isUrgent } = req.body;
  if (!title || !content) return res.status(400).json({ message: 'Title and content are required' });

  try {
    const thread = await ForumThread.create({
      title,
      content,
      category: category || 'GENERAL',
      group: group || null,
      isUrgent: isUrgent || false,
      author: req.user.userId
    });
    
    await thread.populate('author', 'name role');
    res.status(201).json(thread);
  } catch (error) {
    if (error?.name === 'ValidationError') {
      const message = Object.values(error.errors || {})
        .map((item) => item.message)
        .join(', ');
      return res.status(400).json({ message: message || 'Invalid thread data' });
    }
    res.status(500).json({ message: 'Server error creating thread' });
  }
};

export const getThreadDetails = async (req, res) => {
  try {
    const thread = await ForumThread.findById(req.params.id)
      .populate('author', 'name role')
      .populate('group', 'name');
      
    if (!thread) return res.status(404).json({ message: 'Thread not found' });
    
    // Increment views
    thread.viewCount += 1;
    await thread.save();

    const replies = await ForumReply.find({ thread: thread._id })
      .populate('author', 'name role')
      .sort({ createdAt: 1 });

    res.json({ thread, replies });
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching details' });
  }
};

export const deleteThread = async (req, res) => {
  try {
    const thread = await ForumThread.findById(req.params.id);
    if (!thread) return res.status(404).json({ message: 'Thread not found' });
    
    if (thread.author.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    
    await ForumReply.deleteMany({ thread: thread._id });
    await thread.deleteOne();
    
    res.json({ message: 'Thread deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting thread' });
  }
};

// --- REPLIES ---
export const addReply = async (req, res) => {
  const { content } = req.body;
  if (!content) return res.status(400).json({ message: 'Reply content required' });

  try {
    const thread = await ForumThread.findById(req.params.id);
    if (!thread) return res.status(404).json({ message: 'Thread not found' });

    const isVetAdvice = req.user.role?.toLowerCase() === 'vet';

    const reply = await ForumReply.create({
      thread: thread._id,
      author: req.user.userId,
      content,
      isVetAdvice
    });

    await reply.populate('author', 'name role');
    res.status(201).json(reply);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating reply' });
  }
};

// --- GROUPS ---
export const getGroups = async (req, res) => {
  try {
    const groups = await Group.find()
      .populate('admin', 'name')
      .sort({ createdAt: -1 });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ message: 'Server error fetching groups' });
  }
};

export const createGroup = async (req, res) => {
  const { name, description, category, isPrivate } = req.body;
  if (!name || !description) return res.status(400).json({ message: 'Name and description required' });

  try {
    const group = await Group.create({
      name,
      description,
      category: category || 'OTHER',
      isPrivate: isPrivate || false,
      admin: req.user.userId,
      members: [req.user.userId]
    });
    
    res.status(201).json(group);
  } catch (error) {
    res.status(500).json({ message: 'Server error creating group' });
  }
};

export const getGroupMessages = async (req, res) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    const isMember = group.members.some((m) => m.toString() === req.user.userId);
    const isAdmin = group.admin.toString() === req.user.userId;
    if (!isMember && !isAdmin && group.isPrivate) {
      return res.status(403).json({ message: 'Join this group to view messages' });
    }

    if (!isMember && !isAdmin) {
      group.members.push(req.user.userId);
      await group.save();
    }

    const messages = await GroupMessage.find({ group: group._id })
      .populate('author', 'name role')
      .sort({ createdAt: 1 });

    res.json({ group, messages });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching messages' });
  }
};

export const sendGroupMessage = async (req, res) => {
  const { content } = req.body;
  if (!content?.trim()) return res.status(400).json({ message: 'Message content required' });

  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: 'Group not found' });

    let isMember = group.members.some((m) => m.toString() === req.user.userId);
    if (!isMember) {
      group.members.push(req.user.userId);
      await group.save();
      isMember = true;
    }

    const message = await GroupMessage.create({
      group: group._id,
      author: req.user.userId,
      content: content.trim(),
    });

    await message.populate('author', 'name role');
    res.status(201).json(message);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error sending message' });
  }
};
