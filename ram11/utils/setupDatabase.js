const mongoose = require('mongoose');
const User = require('../models/User');
const Support = require('../models/Support');
require('dotenv').config();

const setupDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sssu-ju-connect');
    console.log('Connected to database');

    // Create default admin user
    const adminExists = await User.findOne({ role: 'admin' });
    if (!adminExists) {
      const adminUser = new User({
        studentId: 'ADMIN001',
        firstName: 'System',
        lastName: 'Administrator',
        phoneNumber: '+251900000000',
        email: 'admin@sssu-ju.org',
        password: 'admin123',
        role: 'admin',
        graduationYear: new Date().getFullYear() + 1,
        category: 'leadership_team'
      });
      await adminUser.save();
      console.log('Default admin user created:');
      console.log('Student ID: ADMIN001');
      console.log('Password: admin123');
    }

    // Create default support/bank details
    const supportExists = await Support.findOne();
    if (!supportExists) {
      const supportDetails = new Support({
        bankName: 'Union Bank',
        accountNumber: '1234567890',
        accountName: 'SSSU-JU Student Union',
        branch: 'Jimma Branch',
        swiftCode: 'UNAFETAA',
        updatedBy: adminExists ? adminExists._id : (await User.findOne({ role: 'admin' }))._id
      });
      await supportDetails.save();
      console.log('Default support details created');
    }

    console.log('Database setup completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Database setup failed:', error);
    process.exit(1);
  }
};

setupDatabase();