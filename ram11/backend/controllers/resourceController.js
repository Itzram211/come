const Resource = require('../models/Resource');
const fs = require('fs');
const path = require('path');

exports.getAllResources = async (req, res) => {
  try {
    const { category, accessLevel, page = 1, limit = 10 } = req.query;
    
    let filter = { isPublic: true };
    if (category) filter.category = category;
    if (accessLevel) filter.accessLevel = accessLevel;

    const resources = await Resource.find(filter)
      .populate('uploadedBy', 'firstName lastName')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Resource.countDocuments(filter);

    res.json({
      resources,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching resources',
      error: error.message
    });
  }
};

exports.downloadResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Increment download count
    resource.downloadCount += 1;
    await resource.save();

    const filePath = path.join(__dirname, '..', resource.fileUrl);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'File not found' });
    }

    res.download(filePath, resource.fileName);
  } catch (error) {
    res.status(500).json({
      message: 'Error downloading resource',
      error: error.message
    });
  }
};

exports.uploadResource = async (req, res) => {
  try {
    const { title, description, category, accessLevel } = req.body;
    
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const resource = new Resource({
      title,
      description,
      category,
      accessLevel: accessLevel || 'all',
      fileUrl: `/uploads/resources/${req.file.filename}`,
      fileName: req.file.originalname,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      uploadedBy: req.user.id
    });

    await resource.save();
    await resource.populate('uploadedBy', 'firstName lastName');

    res.status(201).json({
      message: 'Resource uploaded successfully',
      resource
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error uploading resource',
      error: error.message
    });
  }
};

exports.deleteResource = async (req, res) => {
  try {
    const resource = await Resource.findById(req.params.id);
    if (!resource) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, '..', resource.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await Resource.findByIdAndDelete(req.params.id);

    res.json({ message: 'Resource deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting resource',
      error: error.message
    });
  }
};