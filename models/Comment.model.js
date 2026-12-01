const { Schema, model } = require("mongoose");

const commentSchema = new Schema(
  {
    text: {
      type: String,
      required: [true, "Comment text is required."],
      trim: true,
      maxlength: [500, "Comment can have up to 500 characters."]
    },
    
    author: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    build: {
      type: Schema.Types.ObjectId,
      ref: "Build",
      required: true
    }
  },
  {
    timestamps: true
  }
);

const Comment = model("Comment", commentSchema);

module.exports = Comment;