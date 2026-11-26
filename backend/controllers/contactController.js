// @desc    Submit contact form message
// @route   POST /api/contact
// @access  Public
const submitContactForm = async (req, res) => {
  const { name, email, subject, message } = req.body;

  res.status(200).json({
    success: true,
    message: `Thank you, ${name}! Your message regarding "${subject}" has been received. Our team will respond to ${email} within 24 hours.`,
    submittedAt: new Date().toISOString(),
  });
};

module.exports = { submitContactForm };
