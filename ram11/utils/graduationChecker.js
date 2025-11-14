const User = require('../models/User');
const cron = require('cron');

// Function to check and update user categories based on graduation
exports.checkGraduationStatus = async () => {
  try {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth(); // 0-11 (Jan-Dec)

    // Update graduating students to alumni after June (assuming graduation in June)
    if (currentMonth >= 6) { // July onwards
      await User.updateMany(
        {
          graduationYear: currentYear,
          category: 'graduating_class'
        },
        {
          $set: { category: 'alumni' }
        }
      );
    }

    // Update undergraduates to graduating class in their final year
    await User.updateMany(
      {
        graduationYear: currentYear + 1,
        category: 'undergraduate'
      },
      {
        $set: { category: 'graduating_class' }
      }
    );

    console.log('Graduation status check completed');
  } catch (error) {
    console.error('Error checking graduation status:', error);
  }
};

// Schedule the graduation checker to run monthly
const graduationJob = new cron.CronJob('0 0 1 * *', () => { // Run on 1st of every month
  exports.checkGraduationStatus();
});

// Start the job
graduationJob.start();