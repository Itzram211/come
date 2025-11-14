const Event = require('../models/Event');

exports.getAllEvents = async (req, res) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    
    let filter = { isActive: true };
    if (category) filter.category = category;

    const events = await Event.find(filter)
      .populate('organizer', 'firstName lastName')
      .populate('registeredParticipants', 'firstName lastName studentId')
      .sort({ date: 1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Event.countDocuments(filter);

    res.json({
      events,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching events',
      error: error.message
    });
  }
};

exports.getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'firstName lastName')
      .populate('registeredParticipants', 'firstName lastName studentId email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching event',
      error: error.message
    });
  }
};

exports.createEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, category, maxParticipants } = req.body;
    
    const event = new Event({
      title,
      description,
      date,
      time,
      location,
      category,
      maxParticipants,
      organizer: req.user.id
    });

    if (req.file) {
      event.image = `/uploads/events/${req.file.filename}`;
    }

    await event.save();
    await event.populate('organizer', 'firstName lastName');

    res.status(201).json({
      message: 'Event created successfully',
      event
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error creating event',
      error: error.message
    });
  }
};

exports.updateEvent = async (req, res) => {
  try {
    const { title, description, date, time, location, category, maxParticipants, isActive } = req.body;
    
    const updateData = {
      title, description, date, time, location, category, maxParticipants, isActive
    };

    if (req.file) {
      updateData.image = `/uploads/events/${req.file.filename}`;
    }

    const event = await Event.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('organizer', 'firstName lastName');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({
      message: 'Event updated successfully',
      event
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating event',
      error: error.message
    });
  }
};

exports.deleteEvent = async (req, res) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({
      message: 'Error deleting event',
      error: error.message
    });
  }
};

exports.registerForEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    // Check if user already registered
    if (event.registeredParticipants.includes(req.user.id)) {
      return res.status(400).json({ message: 'Already registered for this event' });
    }

    // Check if event is full
    if (event.maxParticipants && event.registeredParticipants.length >= event.maxParticipants) {
      return res.status(400).json({ message: 'Event is full' });
    }

    event.registeredParticipants.push(req.user.id);
    await event.save();

    res.json({ message: 'Successfully registered for the event' });
  } catch (error) {
    res.status(500).json({
      message: 'Error registering for event',
      error: error.message
    });
  }
};

exports.unregisterFromEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    event.registeredParticipants = event.registeredParticipants.filter(
      participant => participant.toString() !== req.user.id
    );
    
    await event.save();

    res.json({ message: 'Successfully unregistered from the event' });
  } catch (error) {
    res.status(500).json({
      message: 'Error unregistering from event',
      error: error.message
    });
  }
};