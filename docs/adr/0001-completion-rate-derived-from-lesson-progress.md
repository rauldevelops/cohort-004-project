# ADR-0001: Completion Rate Derived from Lesson Progress, Not enrollments.completedAt

## Status

Accepted

## Context

The schema has two signals that could indicate a student has completed a course:

1. `enrollments.completedAt` — an explicit timestamp set by calling `markEnrollmentComplete()`
2. All `lessonProgress` rows for the course having `status = completed` — derived from per-lesson tracking

`markEnrollmentComplete()` exists in `enrollmentService.ts` but is never called automatically when a student finishes their last lesson. As a result, `completedAt` is NULL for all enrollments in practice, making it an unreliable source of truth.

## Decision

The Instructor Analytics Dashboard defines **Completion Rate** as the percentage of enrollments where the student has a `lessonProgress` row with `status = completed` for every lesson in the course.

We do not use `enrollments.completedAt` for this calculation.

## Consequences

- Completion rate is always accurate relative to current lesson content, even if lessons are added after enrollment.
- If `markEnrollmentComplete()` is wired up in the future, the two signals may diverge — that is acceptable; they serve different purposes (analytics vs. certificate/badge triggering).
- Queries are heavier: computing completion requires joining courses → modules → lessons → lessonProgress per enrollment.
