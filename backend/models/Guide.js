import mongoose from "mongoose";

const guideSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true
    },
    category: {
      type: String,
      required: true,
      lowercase: true
    },

    overview: {
      type: String
    },

    eligibility: {
      type: String
    },

    documents: [
      {
        type: String
      }
    ],

    steps: [
      {
        type: String
      }
    ],

    fees: {
      type: String
    },

    processingTime: {
      type: String
    },

    officialLinks: [
      {
        type: String
      }
    ],

    sourceUrl: {
      type: String,
      required: true
    },

    lastUpdated: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

export default mongoose.model("Guide", guideSchema);
