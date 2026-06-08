import { describe, it, expect, beforeEach, vi } from "vitest";
import { createTestDb, seedBaseData } from "~/test/setup";
import { NotificationType } from "~/db/schema";

let testDb: ReturnType<typeof createTestDb>;
let base: ReturnType<typeof seedBaseData>;

vi.mock("~/db", () => ({
  get db() {
    return testDb;
  },
}));

import {
  createNotification,
  getNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
} from "./notificationService";
import { enrollUser } from "./enrollmentService";

describe("notificationService", () => {
  beforeEach(() => {
    testDb = createTestDb();
    base = seedBaseData(testDb);
  });

  describe("createNotification", () => {
    it("creates a notification with all fields", () => {
      const notification = createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "New Enrollment",
        "Test User enrolled in Test Course",
        "/instructor/1/students"
      );

      expect(notification).toBeDefined();
      expect(notification.recipientUserId).toBe(base.instructor.id);
      expect(notification.type).toBe(NotificationType.Enrollment);
      expect(notification.title).toBe("New Enrollment");
      expect(notification.message).toBe("Test User enrolled in Test Course");
      expect(notification.linkUrl).toBe("/instructor/1/students");
      expect(notification.isRead).toBe(false);
      expect(notification.createdAt).toBeDefined();
    });
  });

  describe("getNotifications", () => {
    it("returns notifications for a user ordered by newest first", () => {
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "First",
        "First notification",
        "/instructor/1/students"
      );
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Second",
        "Second notification",
        "/instructor/1/students"
      );

      const results = getNotifications(base.instructor.id, 10, 0);
      expect(results).toHaveLength(2);
      expect(results[0].title).toBe("Second");
      expect(results[1].title).toBe("First");
    });

    it("respects limit parameter", () => {
      for (let i = 0; i < 5; i++) {
        createNotification(
          base.instructor.id,
          NotificationType.Enrollment,
          `Notification ${i}`,
          "msg",
          "/link"
        );
      }

      const results = getNotifications(base.instructor.id, 3, 0);
      expect(results).toHaveLength(3);
    });

    it("respects offset parameter", () => {
      for (let i = 0; i < 5; i++) {
        createNotification(
          base.instructor.id,
          NotificationType.Enrollment,
          `Notification ${i}`,
          "msg",
          "/link"
        );
      }

      const results = getNotifications(base.instructor.id, 10, 3);
      expect(results).toHaveLength(2);
    });

    it("does not return notifications for other users", () => {
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "For instructor",
        "msg",
        "/link"
      );
      createNotification(
        base.user.id,
        NotificationType.Enrollment,
        "For student",
        "msg",
        "/link"
      );

      const instructorNotifs = getNotifications(base.instructor.id, 10, 0);
      expect(instructorNotifs).toHaveLength(1);
      expect(instructorNotifs[0].title).toBe("For instructor");

      const studentNotifs = getNotifications(base.user.id, 10, 0);
      expect(studentNotifs).toHaveLength(1);
      expect(studentNotifs[0].title).toBe("For student");
    });
  });

  describe("getUnreadCount", () => {
    it("returns the count of unread notifications", () => {
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Unread 1",
        "msg",
        "/link"
      );
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Unread 2",
        "msg",
        "/link"
      );

      expect(getUnreadCount(base.instructor.id)).toBe(2);
    });

    it("returns 0 when all notifications are read", () => {
      const n = createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Read",
        "msg",
        "/link"
      );
      markAsRead(n.id);

      expect(getUnreadCount(base.instructor.id)).toBe(0);
    });

    it("returns 0 when user has no notifications", () => {
      expect(getUnreadCount(base.instructor.id)).toBe(0);
    });

    it("only counts notifications for the specified user", () => {
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "For instructor",
        "msg",
        "/link"
      );
      createNotification(
        base.user.id,
        NotificationType.Enrollment,
        "For student",
        "msg",
        "/link"
      );

      expect(getUnreadCount(base.instructor.id)).toBe(1);
      expect(getUnreadCount(base.user.id)).toBe(1);
    });
  });

  describe("markAsRead", () => {
    it("marks a single notification as read", () => {
      const n = createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Unread",
        "msg",
        "/link"
      );

      const updated = markAsRead(n.id);
      expect(updated).toBeDefined();
      expect(updated!.isRead).toBe(true);
    });

    it("does not affect other notifications", () => {
      const n1 = createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "First",
        "msg",
        "/link"
      );
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Second",
        "msg",
        "/link"
      );

      markAsRead(n1.id);
      expect(getUnreadCount(base.instructor.id)).toBe(1);
    });
  });

  describe("markAllAsRead", () => {
    it("marks all notifications as read for a user", () => {
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "One",
        "msg",
        "/link"
      );
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Two",
        "msg",
        "/link"
      );

      const updated = markAllAsRead(base.instructor.id);
      expect(updated).toHaveLength(2);
      expect(updated.every((n) => n.isRead)).toBe(true);
      expect(getUnreadCount(base.instructor.id)).toBe(0);
    });

    it("does not affect other users' notifications", () => {
      createNotification(
        base.instructor.id,
        NotificationType.Enrollment,
        "Instructor's",
        "msg",
        "/link"
      );
      createNotification(
        base.user.id,
        NotificationType.Enrollment,
        "Student's",
        "msg",
        "/link"
      );

      markAllAsRead(base.instructor.id);
      expect(getUnreadCount(base.instructor.id)).toBe(0);
      expect(getUnreadCount(base.user.id)).toBe(1);
    });
  });

  describe("enrollment integration", () => {
    it("creates a notification for the instructor when a student enrolls", () => {
      enrollUser(base.user.id, base.course.id, false, false);

      const notifs = getNotifications(base.instructor.id, 10, 0);
      expect(notifs).toHaveLength(1);
      expect(notifs[0].recipientUserId).toBe(base.instructor.id);
      expect(notifs[0].type).toBe(NotificationType.Enrollment);
      expect(notifs[0].title).toBe("New Enrollment");
      expect(notifs[0].message).toBe("Test User enrolled in Test Course");
      expect(notifs[0].linkUrl).toBe(`/instructor/${base.course.id}/students`);
      expect(notifs[0].isRead).toBe(false);
    });
  });
});
