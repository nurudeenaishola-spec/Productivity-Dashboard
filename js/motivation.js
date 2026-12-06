const motivationalQuotes = [
  { text: "Success is not final, failure is not fatal: it is the courage to continue that counts.", author: "Winston Churchill", category: "Perseverance" },
  { text: "Don't watch the clock; do what it does. Keep going.", author: "Sam Levenson", category: "Time & Productivity" },
  { text: "The future depends on what you do today.", author: "Mahatma Gandhi", category: "Daily Effort" },
  { text: "It always seems impossible until it's done.", author: "Nelson Mandela", category: "Focus" },
  { text: "You don't have to be great to start, but you have to start to be great.", author: "Zig Ziglar", category: "Mindset" },
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle", category: "Habits" },
  { text: "Small deeds done are better than great deeds planned.", author: "Peter Marshall", category: "Execution" },
  { text: "Energy and persistence conquer all things.", author: "Benjamin Franklin", category: "Work Ethic" },
  { text: "Focus on being productive instead of busy.", author: "Tim Ferriss", category: "Efficiency" },
  { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt", category: "Confidence" },
  { text: "Action is the foundational key to all success.", author: "Pablo Picasso", category: "Execution" },
  { text: "Hard work beats talent when talent doesn't work hard.", author: "Tim Notke", category: "Work Ethic" },
  { text: "Your limit is how far you are willing to push yourself.", author: "Anonymous", category: "Growth" },
  { text: "Disciplined execution over long periods creates unstoppable momentum.", author: "Anonymous", category: "Discipline" }
];

let currentQuoteIndex = 0;

// Deterministic index for unique daily quote without repetition
function getDailyQuoteIndex() {
  const today = new Date();
  const dateSeed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  return dateSeed % motivationalQuotes.length;
}

function displayQuote(index) {
  currentQuoteIndex = index;
  const quote = motivationalQuotes[index];

  const textEl = document.getElementById('quote-text');
  const authorEl = document.getElementById('quote-author');
  const categoryEl = document.getElementById('quote-category');

  if (textEl) textEl.innerText = `"${quote.text}"`;
  if (authorEl) authorEl.innerText = `— ${quote.author}`;
  if (categoryEl) categoryEl.innerText = quote.category;
}

window.shuffleNextQuote = function() {
  currentQuoteIndex = (currentQuoteIndex + 1) % motivationalQuotes.length;
  displayQuote(currentQuoteIndex);
};

window.copyQuote = function() {
  const text = document.getElementById('quote-text')?.innerText;
  const author = document.getElementById('quote-author')?.innerText;
  if (text && author) {
    navigator.clipboard.writeText(`${text} ${author}`);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  displayQuote(getDailyQuoteIndex());
});