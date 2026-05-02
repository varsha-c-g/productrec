/**
 * AI Security Module: Fake Review Detection
 * Analyzes review content for patterns typical of bot-generated or spam reviews.
 */
export function analyzeReview(comment: string, rating: number): { isFake: boolean; trustScore: number } {
  if (!comment) return { isFake: false, trustScore: 1.0 };

  const suspiciousKeywords = ["buy cheap", "click here", "best deal ever", "100% legit", "amazing product please buy"];
  const botPatterns = [
    /\b(amazing|great|perfect)\b.*\b(amazing|great|perfect)\b/i, // Repetitive praise
    /(.)\1{4,}/, // Character repetition (e.g., "aaaaa")
  ];

  let flags = 0;
  const lowercaseComment = comment.toLowerCase();

  // Keyword Check
  suspiciousKeywords.forEach(word => {
    if (lowercaseComment.includes(word)) flags += 2;
  });

  // Pattern Check
  botPatterns.forEach(pattern => {
    if (pattern.test(comment)) flags += 1;
  });

  // Short/Generic Review with 5 stars
  if (comment.length < 10 && rating === 5) flags += 1;

  const trustScore = Math.max(0, 1 - (flags * 0.2));
  const isFake = flags >= 3;

  return { isFake, trustScore };
}
