import { Schema, model, models } from "mongoose";

const SeoOverrideSchema = new Schema(
  {
    pageId: { type: String, trim: true, maxlength: 120 },
    path: {
      type: String,
      required: true,
      trim: true,
      match: /^\/(?!\/)[a-z0-9\-/]*$/,
      maxlength: 200,
    },
    routePath: {
      type: String,
      trim: true,
      match: /^\/(?!\/)[a-z0-9\-/]*$/,
      maxlength: 320,
    },
    previousRoutePaths: {
      type: [String],
      default: [],
      validate: (items: string[]) => items.length <= 25,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 1000 },
    canonicalPath: { type: String, default: "", trim: true, maxlength: 320 },
    noindex: { type: Boolean, default: false },
    focusPhrase: { type: String, default: "", trim: true, maxlength: 100 },
    targetKeywords: { type: [String], default: [], validate: (items: string[]) => items.length <= 12 },
    seoNotes: { type: String, default: "", trim: true, maxlength: 1500 },
    updatedBy: { type: String, default: "", maxlength: 80 },
  },
  { timestamps: true, versionKey: false },
);

SeoOverrideSchema.index({ path: 1 }, { unique: true });
SeoOverrideSchema.index({ routePath: 1 }, { unique: true, sparse: true });
SeoOverrideSchema.index({ pageId: 1 }, { unique: true, sparse: true });
export default models.SeoOverride || model("SeoOverride", SeoOverrideSchema);
