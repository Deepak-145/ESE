const { analyzeComplaint } = require("../utils/aiService");

exports.analyze = async (req, res, next) => {
  try {
    const { title, description, category, location } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: "title and description are required" });
    }
    const result = await analyzeComplaint({ title, description, category, location });
    res.json(result);
  } catch (err) {
    next(err);
  }
};
