import catalog from "./data/bangladesh.json";
import feedback from "./data/demo-reviews.json";

export function sampleFeedback(id) {
  const reviews = feedback[id] || [];
  const reviewCount = reviews.length;
  const averageRating = reviewCount ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount : null;
  return { reviews, reviewCount, averageRating };
}

const sources = new Map(catalog.services.map(item => [item.id, item]));

export function serviceFeedback(item) {
  const id = item.example ? item._id : item.sourceId;
  const source = sources.get(id);
  const actual = item.reviews || [];
  const count = Math.max(actual.length, Number(item.reviewCount) || 0);
  if ((item.example || !count) && source && source.name === item.name &&
      (!item.teamId || source.providerId === item.teamId)) {
    const sample = sampleFeedback(id);
    if (sample.reviewCount) return { ...sample, demo: true };
  }
  return {
    demo: false, reviews: actual, reviewCount: count,
    averageRating: actual.length ? actual.reduce((sum, review) => sum + Number(review.rating), 0) / actual.length : Number(item.averageRating || 0),
  };
}

export function teamFeedback(team) {
  // A single genuine review retires demo feedback for the entire team.
  if (team.reviewCount || team.reviews?.length) return team;
  const reviews = [];
  const listings = team.listings.map(item => {
    const source = sources.get(item.sourceId);
    if (!source || source.providerId !== team.teamId || source.name !== item.name) return item;
    const sample = sampleFeedback(source?.id);
    for (const review of sample.reviews) reviews.push({ ...review, service: item.name });
    return { ...item, sampleRating: sample.averageRating };
  });
  return {
    ...team, listings, reviews, demo: reviews.length > 0, reviewCount: reviews.length,
    rating: reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : null,
  };
}
