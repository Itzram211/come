const Support = require('../models/Support');

exports.getBankDetails = async (req, res) => {
  try {
    const bankDetails = await Support.findOne({ isActive: true });
    
    if (!bankDetails) {
      // Create default bank details if none exist
      const defaultDetails = new Support({
        bankName: 'Union Bank',
        accountNumber: '1234567890',
        accountName: 'SSSU-JU Student Union',
        branch: 'Jimma Branch',
        swiftCode: 'UNAFETAA',
        updatedBy: req.user?.id || 'system'
      });
      
      await defaultDetails.save();
      return res.json(defaultDetails);
    }

    res.json(bankDetails);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching bank details',
      error: error.message
    });
  }
};

exports.updateBankDetails = async (req, res) => {
  try {
    const { bankName, accountNumber, accountName, branch, swiftCode } = req.body;
    
    let bankDetails = await Support.findOne({ isActive: true });

    if (bankDetails) {
      // Update existing
      bankDetails.bankName = bankName;
      bankDetails.accountNumber = accountNumber;
      bankDetails.accountName = accountName;
      bankDetails.branch = branch;
      bankDetails.swiftCode = swiftCode;
      bankDetails.updatedBy = req.user.id;
    } else {
      // Create new
      bankDetails = new Support({
        bankName,
        accountNumber,
        accountName,
        branch,
        swiftCode,
        updatedBy: req.user.id
      });
    }

    await bankDetails.save();
    await bankDetails.populate('updatedBy', 'firstName lastName');

    res.json({
      message: 'Bank details updated successfully',
      bankDetails
    });
  } catch (error) {
    res.status(500).json({
      message: 'Error updating bank details',
      error: error.message
    });
  }
};

exports.getSupportStats = async (req, res) => {
  try {
    // This could include donation statistics, volunteer counts, etc.
    const stats = {
      totalDonations: 0,
      activeVolunteers: 0,
      upcomingFundraisers: 0,
      supportMessages: 0
    };

    res.json(stats);
  } catch (error) {
    res.status(500).json({
      message: 'Error fetching support stats',
      error: error.message
    });
  }
};