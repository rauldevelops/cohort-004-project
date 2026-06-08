# Domain Glossary

## Instructor Analytics Dashboard

**Gross Revenue** — The sum of `purchases.pricePaid` for a given course. Represents the total amount students paid, with no platform fee or revenue split deducted. Not the same as instructor net earnings.

**Completion Rate** — The percentage of enrollments for a course where the student has a `lessonProgress` row with `status = completed` for every lesson in the course. Derived from `lessonProgress`, not from `enrollments.completedAt`.

**Drop-off Lesson** — A lesson where a significant portion of enrolled students have no `completed` progress on that lesson or any subsequent lesson in the course. Indicates the point at which students go inactive. Measured at the lesson level, not the video timestamp level.

**Course Overview** — The aggregate view of all courses owned by an instructor, showing enrollment count, gross revenue, and completion rate per course side by side. Entry point to the dashboard.

**Course Detail** — The drill-down view for a single course, showing enrollment trends, gross revenue, completion rate, drop-off lessons, and quiz pass/fail rates.

**Quiz Pass/Fail Rate** — The percentage of `quizAttempts` for a given quiz where `passed = true`, shown per quiz within the Course Detail view.

## Core Entities (existing)

**Enrollment** — A record linking a student (user with role `student`) to a course. Created when a student gains access (via purchase or coupon redemption). Has an `enrolledAt` timestamp and an optional `completedAt` timestamp (not used for completion rate calculation — see ADR-0001).

**Purchase** — A transaction record linking a user to a course, capturing `pricePaid` and `country`. Separate from enrollment; a purchase triggers enrollment but is not the same thing.

**Lesson Progress** — A per-student, per-lesson record tracking whether that student has started, is in progress on, or has completed a lesson.

**Quiz Attempt** — A record of a student's single attempt at a quiz, capturing their score and whether they passed.

**Video Watch Event** — A raw event capturing a student's video interaction (play, pause, seek) at a specific `positionSeconds` within a lesson.
