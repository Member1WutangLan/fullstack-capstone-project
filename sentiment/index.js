const natural = require("natural");
const tokenizer = new natural.WordTokenizer();
const keywords = (q) => tokenizer.tokenize(q.slice(0, 100)).slice(0, 8);
const analyzer = new natural.SentimentAnalyzer(
  "English",
  natural.PorterStemmer,
  "afinn",
);
function sentiment(text) {
  const words = tokenizer.tokenize(text);
  const score = words.length ? analyzer.getSentiment(words) : 0;
  return score > 0 ? "positive" : score < 0 ? "negative" : "neutral";
}
module.exports = { keywords, sentiment };
