import "server-only";
import webpush from "web-push";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { serverEnv } from "@/lib/server/env";

let configured = false;

function configureWebPush() {
  if (configured) return true;
  if (!serverEnv.vapidPublicKey || !serverEnv.vapidPrivateKey) return false;
  webpush.setVapidDetails(
    serverEnv.vapidSubject,
    serverEnv.vapidPublicKey,
    serverEnv.vapidPrivateKey,
  );
  configured = true;
  return true;
}

export async function createNotification({
  userId,
  type,
  payload,
}: {
  userId: string;
  type: string;
  payload: Record<string, unknown>;
}) {
  try {
    const admin = createSupabaseAdminClient();
    const { data, error } = await admin
      .from("notifications")
      .insert({ user_id: userId, type, payload })
      .select("id")
      .single();
    if (error) {
      console.error("[notifications] insert failed", error.message);
      return null;
    }
    return data?.id as string;
  } catch (error) {
    console.error("[notifications] insert failed", error);
    return null;
  }
}

export async function sendPushToUser({
  userId,
  title,
  body,
  url = "/app/notifications",
  tag,
}: {
  userId: string;
  title: string;
  body: string;
  url?: string;
  tag?: string;
}) {
  if (!configureWebPush()) return { sent: 0, skipped: true };

  try {
    const admin = createSupabaseAdminClient();
    const { data: subscriptions } = await admin
      .from("push_subscriptions")
      .select("id, endpoint, p256dh, auth")
      .eq("user_id", userId);

    if (!subscriptions || subscriptions.length === 0) return { sent: 0, skipped: false };

    let sent = 0;
    for (const subscription of subscriptions) {
      try {
        await webpush.sendNotification(
          {
            endpoint: subscription.endpoint,
            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
          },
          JSON.stringify({ title, body, url, tag }),
        );
        sent += 1;
      } catch (error) {
        const statusCode = (error as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          await admin.from("push_subscriptions").delete().eq("id", subscription.id);
        } else {
          console.error("[push] send failed", error);
        }
      }
    }
    return { sent, skipped: false };
  } catch (error) {
    console.error("[push] failed", error);
    return { sent: 0, skipped: false };
  }
}

export async function notifyUser({
  userId,
  type,
  payload,
  push,
}: {
  userId: string;
  type: string;
  payload: Record<string, unknown>;
  push?: { title: string; body: string; url?: string };
}) {
  const notificationId = await createNotification({ userId, type, payload });
  if (push) {
    await sendPushToUser({
      userId,
      title: push.title,
      body: push.body,
      url: push.url,
      tag: type,
    });
  }
  return notificationId;
}
