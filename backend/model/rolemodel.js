const mongoose = require('mongoose');

const RoleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: false, trim: true },
    permissions: [{ type: String, required: true }]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Role', RoleSchema);


