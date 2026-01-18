const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    // Profile Information (EXISTING - unchanged)
    profile: {
      name: {
        type: String,
        trim: true
      },
      email: {
        type: String,
        trim: true,
        lowercase: true
      },
      age: {
        type: Number,
        min: 1,
        max: 120
      },
      gender: {
        type: String,
        enum: ['male', 'female', 'other', 'prefer-not-to-say'],
        lowercase: true
      },
      height: {
        type: Number,
        min: 50,
        max: 250
      },
      weight: {
        type: Number,
        min: 2,
        max: 300
      },
      location: {
        type: String,
        trim: true
      },
      avatar: {
        type: String,
        default: ''
      }
    },

    // Ayurvedic Data (EXISTING - unchanged)
    ayurvedic: {
      prakriti: {
        type: String,
        enum: ['vata', 'pitta', 'kapha', 'vata-pitta', 'vata-kapha', 'pitta-kapha', 'tri-dosha', ''],
        lowercase: true,
        default: ''
      },
      doshaScores: {
        vata: {
          type: Number,
          min: 0,
          max: 100,
          default: 0
        },
        pitta: {
          type: Number,
          min: 0,
          max: 100,
          default: 0
        },
        kapha: {
          type: Number,
          min: 0,
          max: 100,
          default: 0
        }
      }
    },

    // Health Metrics (EXISTING - unchanged)
    healthMetrics: {
      bmi: {
        type: Number,
        min: 10,
        max: 70
      },
      bmiStatus: {
        type: String,
        enum: ['underweight', 'normal', 'overweight', 'obese', ''],
        default: ''
      },
      bloodGroup: {
        type: String,
        enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', ''],
        default: ''
      },
      lastCheckup: {
        type: Date
      }
    },

    // User Preferences (EXISTING - unchanged)
    preferences: {
      language: {
        type: String,
        default: 'en'
      },
      notifications: {
        type: Boolean,
        default: true
      },
      darkMode: {
        type: Boolean,
        default: false
      },
      measurement: {
        type: String,
        enum: ['metric', 'imperial'],
        default: 'metric'
      }
    },

    // Client-side identifier (EXISTING - unchanged)
    clientId: {
      type: String,
      unique: true,
      sparse: true
    },

    // NEW AUTHENTICATION FIELDS (Phase 6)
    password: {
      type: String,
      minlength: 6,
      select: false // Security: never return password by default
    },
    isVerified: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

// Create compound index for efficient querying
UserSchema.index({ 'profile.email': 1 }, { unique: true, sparse: true });
UserSchema.index({ clientId: 1 }, { unique: true, sparse: true });

// Create the model
const User = mongoose.model('User', UserSchema);

module.exports = User;