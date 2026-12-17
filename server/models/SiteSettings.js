const mongoose = require('mongoose');

const siteSettingsSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, default: 'primary', unique: true },
    phoneDisplay: { type: String, required: true, default: '+91 90435 77343' },
    secondaryPhoneDisplay: { type: String, default: '+91 99657 46619' },
    whatsappDigits: { type: String, required: true, default: '919043577343' },
    email: { type: String, required: true, default: 'genzideology786@gmail.com' },
    instagramHandle: { type: String, required: true, default: '@genz_ideology_' },
    instagramUrl: { type: String, required: true, default: 'https://www.instagram.com/genz_ideology_/' },
    linkedinUrl: { type: String, required: true, default: 'https://www.linkedin.com/company/genz-ideology/' },
    communityUrl: {
      type: String,
      required: true,
      default: 'https://chat.whatsapp.com/LCQTBr852j1JpjtyvFbocA?s=sw&p=a&iam=2'
    },
    adminUser: { type: String, required: true, default: 'admin' },
    adminPassHash: { type: String, required: true }
  },
  { timestamps: true }
);

module.exports = mongoose.model('SiteSettings', siteSettingsSchema);
