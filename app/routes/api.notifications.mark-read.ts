import { data } from "react-router";
import { z } from "zod";
import type { Route } from "./+types/api.notifications.mark-read";
import { getCurrentUserId } from "~/lib/session";
import { markAsRead, getNotifications } from "~/services/notificationService";
import { parseJsonBody } from "~/lib/validation";

const markReadSchema = z.object({
  notificationId: z.number(),
});

export async function action({ request }: Route.ActionArgs) {
  const currentUserId = await getCurrentUserId(request);
  if (!currentUserId) {
    throw data("Unauthorized", { status: 401 });
  }

  const parsed = await parseJsonBody(request, markReadSchema);
  if (!parsed.success) {
    throw data("Invalid parameters", { status: 400 });
  }

  const { notificationId } = parsed.data;

  // Verify the notification belongs to the current user
  const userNotifs = getNotifications(currentUserId, 1000, 0);
  const owns = userNotifs.some((n) => n.id === notificationId);
  if (!owns) {
    throw data("Not found", { status: 404 });
  }

  markAsRead(notificationId);
  return { success: true };
}
