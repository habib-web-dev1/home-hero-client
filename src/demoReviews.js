import catalog from "./data/bangladesh.json";
import feedback from "./data/demo-reviews.json";

export function sampleFeedback(id) {
  const reviews = feedback[id] || [];
  const reviewCount = reviews.length;
  const averageRating = reviewCount ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : null;
  return { reviews, reviewCount, averageRating };
}

// Derive the team score from individual sample reviews, never from live totals.
export function previewTeam(team) {
  const reviews = [];
  const listings = team.listings.map(item => {
    const source = catalog.services.find(s => s.providerId === team.teamId && s.id === item.sourceId && s.name === item.name);
    const sample = sampleFeedback(source?.id);
    for (const review of sample.reviews) reviews.push({ ...review, service: item.name });
    return { ...item, sampleRating: sample.averageRating };
  });
  return {
    ...team, listings, reviews, reviewCount: reviews.length,
    rating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
  };
}
