const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Workspace = require('../models/Workspace');
const { signToken } = require('../utils/jwt');
const { sendDebriefEmail } = require('../services/emailService');

const register = async (req, res) => {
  const { name, email, password, companyName } = req.body;

  if (!name || !email || !password || !companyName) {
    return res.status(400).json({ message: 'name, email, password, and companyName are required' });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: 'Email already in use' });
  }

  const hash = await bcrypt.hash(password, 10);

  const workspace = await Workspace.create({ name: companyName });
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password: hash,
    role: 'admin',
    workspaceId: workspace._id
  });

  workspace.ownerId = user._id;
  workspace.members = [user._id];
  await workspace.save();

  const token = signToken({
    userId: user._id,
    workspaceId: workspace._id,
    role: user.role
  });

  return res.status(201).json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      workspaceId: workspace._id
    }
  });
};

const login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: (email || '').toLowerCase() });
  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const ok = await bcrypt.compare(password || '', user.password);
  if (!ok) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = signToken({
    userId: user._id,
    workspaceId: user.workspaceId,
    role: user.role
  });

  return res.json({
    token,
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      workspaceId: user.workspaceId
    }
  });
};

const me = async (req, res) => {
  const user = await User.findById(req.user.userId).select('-password');
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }
  return res.json(user);
};

const invite = async (req, res) => {
  const { email, name } = req.body;
  if (!email) {
    return res.status(400).json({ message: 'email is required' });
  }

  const workspace = await Workspace.findById(req.user.workspaceId);
  if (!workspace) {
    return res.status(404).json({ message: 'Workspace not found' });
  }

  let user = await User.findOne({ email: email.toLowerCase() });
  if (user && String(user.workspaceId) !== String(workspace._id)) {
    return res.status(409).json({ message: 'User already belongs to another workspace' });
  }

  if (!user) {
    const tempPassword = Math.random().toString(36).slice(-10);
    const hash = await bcrypt.hash(tempPassword, 10);

    user = await User.create({
      name: name || email.split('@')[0],
      email: email.toLowerCase(),
      password: hash,
      role: 'member',
      workspaceId: workspace._id
    });

    await sendDebriefEmail({
      to: user.email,
      callTitle: 'You were invited to CallDebrief',
      debrief: {
        summary: `Temporary password: ${tempPassword}. Please log in and change your password.`
      }
    });
  }

  if (!workspace.members.some((id) => String(id) === String(user._id))) {
    workspace.members.push(user._id);
    await workspace.save();
  }

  return res.status(201).json({ message: 'Member invited', member: { id: user._id, email: user.email, name: user.name } });
};

module.exports = { register, login, me, invite };