"use client";

import { Bell } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import {
  fetchNotifications,
  markAllNotificationsRead,
  type NotificationItem,
} from "@/lib/features-api";
import { cn } from "@/lib/utils";

export function NotificationBell() {
  const { data: session, isPending } = useSession();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchNotifications(10);
      setItems(data.items);
      setUnreadCount(data.unreadCount);
    } catch {
      // Bell stays hidden on failure; page-level errors surface elsewhere.
    }
  }, []);

  useEffect(() => {
    if (session?.user) {
      void load();
    }
  }, [load, session?.user]);

  // Close the panel with the Escape key, like other dismissible popovers.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  async function handleToggle() {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      setLoading(true);
      await load();
      setLoading(false);
    }
  }

  async function handleMarkAllRead() {
    try {
      await markAllNotificationsRead();
      setItems((current) => current.map((item) => ({ ...item, readAt: new Date().toISOString() })));
      setUnreadCount(0);
      toast.success("All notifications marked as read");
    } catch (error) {
      toast.error("Could not update notifications", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  }

  if (isPending || !session?.user) {
    return null;
  }

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
        aria-expanded={open}
        onClick={() => void handleToggle()}
      >
        <Bell aria-hidden="true" />
        {unreadCount > 0 ? (
          <span className="absolute -right-0.5 -top-0.5 inline-flex min-w-5 items-center justify-center rounded-full bg-coral px-1 py-0.5 text-[10px] font-bold leading-none text-primary-foreground">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        ) : null}
      </Button>

      {open ? (
        <>
          <button
            type="button"
            aria-label="Close notifications"
            className="fixed inset-0 z-40 cursor-default bg-transparent"
            onClick={() => setOpen(false)}
          />
          <div
            role="region"
            aria-label="Notifications"
            className="absolute right-0 z-50 mt-2 w-80 max-w-[90vw] rounded-lg border border-border bg-card p-3 shadow-lift"
          >
            <div className="flex items-center justify-between px-1 pb-2">
              <h2 className="font-display text-sm font-bold">Notifications</h2>
              {unreadCount > 0 ? (
                <Button variant="ghost" size="sm" onClick={() => void handleMarkAllRead()}>
                  Mark all read
                </Button>
              ) : null}
            </div>
            {loading ? (
              <p role="status" className="px-1 py-4 text-sm text-muted-foreground">
                Loading notifications…
              </p>
            ) : items.length === 0 ? (
              <p className="px-1 py-4 text-sm text-muted-foreground">
                No notifications yet. Product updates from sellers you bought from will appear here.
              </p>
            ) : (
              <ul className="max-h-80 space-y-1 overflow-y-auto">
                {items.map((notification) => (
                  <li
                    key={notification.id}
                    className={cn(
                      "rounded-md px-3 py-2.5 text-sm",
                      notification.readAt
                        ? "text-muted-foreground"
                        : "bg-accent/60 text-foreground",
                    )}
                  >
                    <p className="leading-6">{notification.message}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {new Intl.DateTimeFormat("en-US", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      }).format(new Date(notification.createdAt))}
                      {notification.readAt ? "" : " · Unread"}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      ) : null}
    </div>
  );
}
