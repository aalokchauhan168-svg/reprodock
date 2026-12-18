const Joi = require('joi');
const bugValidationSchema = Joi.object({
  title: Joi.string().required().min(3),
  steps: Joi.string().required(),
  expected: Joi.string().required(),
  actual: Joi.string().required(),
  env: Joi.string().required(),
  screenshotName: Joi.string().allow(''),
  priority: Joi.string().valid('Low', 'Medium', 'High', 'Critical').default('Medium'),
  assignee: Joi.string().allow('')
});
const validateBug = (req, res, next) => {
  const { error } = bugValidationSchema.validate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  next();
};
module.exports = { validateBug };
