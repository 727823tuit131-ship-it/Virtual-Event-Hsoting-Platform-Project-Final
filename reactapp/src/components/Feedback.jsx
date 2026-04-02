import React, { useState } from "react";
import { submitEventFeedback } from "../api";
import "./Feedback.css";

const Feedback = ({ eventId, onSubmitted }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!comment.trim()) {
      setError("Please write feedback");
      return;
    }

    setError("");
    setSubmitting(true);

    try {
      await submitEventFeedback(eventId, {
        rating: Number(rating),
        comment
      });
      setSubmitted(true);
      if (onSubmitted) {
        onSubmitted();
      }
    } catch (submitError) {
      setError(submitError.response?.data?.message || "Could not submit feedback");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="feedback-success">
        Thank you for your feedback.
      </div>
    );
  }

  return (
    <div className="feedback-box">
      <h3>Event Feedback</h3>

      <label>Rating</label>
      <select value={rating} onChange={(e) => setRating(e.target.value)}>
        <option value="5">5 Stars</option>
        <option value="4">4 Stars</option>
        <option value="3">3 Stars</option>
        <option value="2">2 Stars</option>
        <option value="1">1 Star</option>
      </select>

      <textarea
        placeholder="Write your feedback..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />

      {error && <p className="feedback-error">{error}</p>}

      <button onClick={handleSubmit} disabled={submitting}>
        {submitting ? "Submitting..." : "Submit Feedback"}
      </button>
    </div>
  );
};

export default Feedback;
