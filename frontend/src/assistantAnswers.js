const destinations = {
  services: '#services', portfolio: '#portfolio', 'case-studies': '#case-studies',
  faq: '#faqs', measurement: '#measurement', process: '#approach', pricing: '#pricing',
  about: '#why-novex', brands: '#brands',
};

const stopWords = new Set([
  'about', 'and', 'are', 'can', 'could', 'do', 'does', 'for', 'how', 'i', 'is', 'it',
  'me', 'my', 'of', 'our', 'please', 'the', 'to', 'what', 'which', 'with', 'you', 'your',
  'help', 'need', 'want', 'some', 'best', 'use', 'work', 'offer', 'provide', 'tell', 'should',
]);

const marketing = /\b(novex|marketing|advertis\w*|ad(?:s|words)?|paid media|ppc|seo|sem|social media|google ads|meta ads|retargeting|campaigns?|landing pages?|lead generation|conversions?|roas|cost per (?:lead|click|acquisition)|analytics|campaign reporting|content strategy|email marketing|brand identity|web development)\b/i;
const budget = /\b(budgets?|pricing|prices?|rates?|fees?|costs?|quote|packages?|charg(?:e|es|ing)|how much|afford)\b/i;
const genericBudget = /^(?:(?:what(?:'s| is| are)|tell me|show me|i (?:have|need|want)|my|our|your|ask for|give me|can you (?:show|share|tell) me|do you have|how much (?:do you charge|does it cost)|is|would|will|can i afford|can i start with|can i spend|can you work with)\s+)*(?:the |an? |any )?(?:(?:monthly |minimum |starting )?(?:budgets?|pricing|prices?|rates?|fees?|costs?|quote|packages?)|(?:₹|inr\s*|rs\.?\s*)?\d[\d,.]*\s*(?:k|lakh(?:s)?|per month|monthly)?)(?:\s+(?:please|range|options|do i need|should i spend|enough|work|per month|monthly))*[?.!]*$/i;
const fees = /\b(agency|management|service|setup|packages?|fees?|pricing|prices?|rates?|charg(?:e|es|ing))\b/i;
const adSpend = /\b(ad spend|ad budgets?|ads? budget|monthly budgets?|media spend|media budgets?|spend|advertising budgets?|campaign budgets?)\b/i;

function words(value) {
  return (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .filter((word) => word.length > 1 && !stopWords.has(word))
    .map((word) => word.length > 4 ? word.replace(/s$/, '') : word);
}

function budgetReply(question, pricing, enquiry) {
  const wantsFees = fees.test(question);
  const wantsSpend = adSpend.test(question);
  const packages = pricing?.items?.filter((item) => item.title && item.text) || [];
  const budgetField = enquiry?.items?.find((field) => field.type === 'select'
    && (field.key === 'budget' || /\bbudget\b/i.test(field.title)));
  const ranges = (budgetField?.text || '').split('\n').map((line) => line.trim()).filter(Boolean);
  const spendAnswer = ranges.length
    ? 'Monthly ad-spend options on the NOVEX form: ' + ranges.join(' · ') + '. These are enquiry ranges, not minimum spend requirements.'
    : 'NOVEX has no published monthly ad-spend ranges.';
  const feeAnswer = packages.length
    ? [pricing.subtitle || 'Published NOVEX packages:', ...packages.map((item) => item.title + ': ' + item.text)].join('\n')
    : 'NOVEX has no published service fees.';
  if (wantsSpend && wantsFees) return { text: spendAnswer + '\n\n' + feeAnswer, topic: 'budget' };
  if (wantsFees) return { text: feeAnswer, topic: 'budget' };
  if (!wantsSpend && packages.length) return { text: spendAnswer + '\n\n' + feeAnswer, topic: 'budget' };
  return { text: spendAnswer, topic: 'budget' };
}

function findAnswer(question, knowledge) {
  const terms = [...new Set(words(question))];
  let best = null;
  let bestScore = 0;
  for (const section of knowledge) {
    for (const item of section.items || []) {
      if (!item.text) continue;
      const title = new Set(words(item.title));
      const body = new Set(words(item.text));
      const matches = terms.filter((term) => title.has(term) || body.has(term));
      if (matches.length < Math.ceil(terms.length * .5)) continue;
      const score = matches.reduce((total, term) => total + (title.has(term) ? 3 : 1), 0);
      if (score >= 3 && score > bestScore) {
        bestScore = score;
        best = { text: item.text, href: item.href || destinations[section.kind], button: item.button || section.title };
      }
    }
  }
  return best;
}

export function answerQuestion(question, sections, assistant, previousTopic) {
  const copy = assistant.content || {};
  const published = (kind) => sections.find((section) => section.kind === kind && section.visible !== false);
  const query = question.trim().replace(/[’‘]/g, "'");
  const enquiry = published('enquiry');
  const pricing = published('pricing');
  const scope = { text: copy.outOfScope || 'I can answer questions about NOVEX Digital and digital marketing. Try asking about SEO, paid ads, budgets, or campaign reporting.' };
  const missing = { text: copy.missingAnswer || 'I couldn’t find that answer in NOVEX’s published information. Try naming the service or marketing topic you’re asking about.' };

  if (/^jobs and careers[?.!]*$/i.test(query)) {
    return { text: copy.careers, handoff: 'careers', button: copy.careersButton || 'Send a careers enquiry' };
  }
  if (/^partnership enquiries[?.!]*$/i.test(query)) {
    return { text: copy.partnerships, handoff: 'partnership', button: copy.partnershipsButton || 'Send a partnership enquiry' };
  }
  const marketingQuestion = marketing.test(query);
  const amount = /^(?:(?:what about|how about|is|can i start with)\s+)?(?:₹|inr\s*|rs\.?\s*)?\d[\d,.]*\s*(?:k|lakhs?|per month|monthly)?\s*(?:enough)?[?.!]*$/i.test(query);
  const generalPriceQuestion = genericBudget.test(query) && (budget.test(query) || amount);
  const shortBudgetQuestion = /^(?:how much(?: does it cost| do you charge)?|what(?:'s| is) the minimum(?: spend)?|what(?:'s| is) your starting price)[?.!]*$/i.test(query);
  const budgetShortcut = /^show budget options[?.!]*$/i.test(query);
  if ((budget.test(query) && marketingQuestion) || generalPriceQuestion || shortBudgetQuestion || budgetShortcut || (previousTopic === 'budget' && amount)) {
    return budgetReply(query, pricing, enquiry);
  }
  if (/^(?:please )?(?:contact(?: novex| you| us| the team)?|(?:how (?:can|do) i )?(?:get in touch|talk to (?:novex|your team|someone)|contact (?:you|novex))|get started)[?.!]*$/i.test(query)) {
    return { text: copy.enquiries, href: enquiry ? '#lead-form' : '@email', button: copy.enquiryButton };
  }
  if (/^(?:see |show me )?(?:campaign examples|case stud(?:y|ies)|portfolio|past work|examples of your work)[?.!]*$/i.test(query)
    || (marketingQuestion && /\b(case stud(?:y|ies)|campaign examples|portfolio)\b/i.test(query))) {
    const reports = published('case-studies');
    const concepts = published('portfolio');
    const section = reports?.items.length ? reports : concepts;
    return section ? { text: section.subtitle || section.title, href: destinations[section.kind], button: section.title } : missing;
  }
  if (/^(?:explore |(?:what )?(?:digital marketing )?)services(?: do you (?:offer|provide))?[?.!]*$/i.test(query)) {
    const services = published('services');
    return services?.items.length
      ? { text: services.items.map((item) => item.title).join(' · '), href: '#services', button: services.title }
      : missing;
  }

  const knowledge = [assistant, ...Object.keys(destinations).filter((kind) => kind !== 'pricing').map(published).filter(Boolean)];
  return findAnswer(query, knowledge) || (marketingQuestion ? missing : scope);
}
