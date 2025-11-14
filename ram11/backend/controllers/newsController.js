const News = require('../models/News');

exports.getAllNews = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    
    let filter = { isPublished: true };
    if (category) filter.category = category;

    const news = await News.find(filter)
      .populate('author', 'firstName lastName')
      .sort({ publishDate: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await News.countDocuments(filter);

    res.json({
      news,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching news',
      error: error.message
    });
  }
};

exports.getNewsById = async (req, res) => {
  try {
    const news = await News.findById(req.params.id).populate('author', 'firstName lastName');
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }
    res.json(news);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching news',
      error: error.message
    });
  }
};

exports.createNews = async (req, res) => {
  try {
    const { title, content, category, publishDate, expiryDate } = req.body;
    
    const news = new News({
      title,
      content,
      category,
      author: req.user.id,
      publishDate: publishDate || Date.now(),
      expiryDate
    });

    if (req.file) {
      news.image = `/uploads/news/${req.file.filename}`;
    }

    await news.save();
    await news.populate('author', 'firstName lastName');

    res.status(201).json({
      message: 'News created successfully',
      news
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error creating news',
      error: error.message
    });
  }
};

exports.updateNews = async (req, res) => {
  try {
    const { title, content, category, isPublished, publishDate, expiryDate } = req.body;
    
    const updateData = {
      title, content, category, isPublished, publishDate, expiryDate
    };

    if (req.file) {
      updateData.image = `/uploads/news/${req.file.filename}`;
    }

    const news = await News.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('author', 'firstName lastName');

    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    res.json({
      message: 'News updated successfully',
      news
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating news',
      error: error.message
    });
  }
};

exports.deleteNews = async (req, res) => {
  try {
    const news = await News.findByIdAndDelete(req.params.id);
    if (!news) {
      return res.status(404).json({ message: 'News not found' });
    }

    res.json({ message: 'News deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting news',
      error: error.message
    });
  }
};