import { eq, and, sql, inArray } from "drizzle-orm";
import { db } from "~/db";
import { courseReviews } from "~/db/schema";

// ─── Review Service ───
// Handles star-rating reviews (1–5) for courses.
// One review per user per course (upsert on conflict).

export function getAverageRating(courseId: number) {
  const result = db
    .select({
      avg: sql<number | null>`avg(${courseReviews.rating})`,
      count: sql<number>`count(*)`,
    })
    .from(courseReviews)
    .where(eq(courseReviews.courseId, courseId))
    .get();

  return {
    avg: result?.avg ?? null,
    count: result?.count ?? 0,
  };
}

export function getAverageRatings(courseIds: number[]) {
  const map = new Map<number, { avg: number | null; count: number }>();
  if (courseIds.length === 0) return map;

  const results = db
    .select({
      courseId: courseReviews.courseId,
      avg: sql<number | null>`avg(${courseReviews.rating})`,
      count: sql<number>`count(*)`,
    })
    .from(courseReviews)
    .where(inArray(courseReviews.courseId, courseIds))
    .groupBy(courseReviews.courseId)
    .all();

  for (const r of results) {
    map.set(r.courseId, { avg: r.avg, count: r.count });
  }
  return map;
}

export function getUserReview(userId: number, courseId: number) {
  return db
    .select()
    .from(courseReviews)
    .where(
      and(
        eq(courseReviews.userId, userId),
        eq(courseReviews.courseId, courseId)
      )
    )
    .get();
}

export function upsertReview(userId: number, courseId: number, rating: number) {
  return db
    .insert(courseReviews)
    .values({ userId, courseId, rating })
    .onConflictDoUpdate({
      target: [courseReviews.userId, courseReviews.courseId],
      set: { rating, updatedAt: new Date().toISOString() },
    })
    .returning()
    .get();
}
