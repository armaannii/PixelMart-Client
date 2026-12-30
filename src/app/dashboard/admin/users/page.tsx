"use client";

import { Ban, CheckCircle2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import {
  changeUserAccountStatus,
  changeUserRole,
  fetchAdminUsers,
  type AdminUser,
} from "@/lib/admin-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

const roleStyles: Record<string, string> = {
  Admin: "bg-charcoal text-charcoal-foreground border-transparent",
  Seller: "bg-accent text-accent-foreground border-transparent",
  Buyer: "bg-secondary text-secondary-foreground border-transparent",
};

export default function AdminUsersPage() {
  const [result, setResult] = useState<PaginatedResult<AdminUser> | null>(null);
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [roleDrafts, setRoleDrafts] = useState<Record<string, string>>({});
  const [actingId, setActingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(
        await fetchAdminUsers({
          role: roleFilter,
          accountStatus: statusFilter,
          search,
          page,
          limit: 10,
        }),
      );
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Users could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [page, roleFilter, search, statusFilter]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleRoleChange(user: AdminUser) {
    const nextRole = roleDrafts[user.id] ?? user.role;
    if (nextRole === user.role) return;
    const confirmed = window.confirm(
      `Change ${user.name}'s role from ${user.role} to ${nextRole}?`,
    );
    if (!confirmed) return;

    setActingId(user.id);
    try {
      await changeUserRole(user.id, nextRole);
      toast.success("Role updated", { description: `${user.name} is now ${nextRole}.` });
      await load();
    } catch (roleError) {
      toast.error("Could not change role", {
        description: roleError instanceof Error ? roleError.message : "Please try again.",
      });
    } finally {
      setActingId(null);
    }
  }

  async function handleToggleBlock(user: AdminUser) {
    const blocking = user.accountStatus === "active";
    const nextStatus = blocking ? "suspended" : "active";
    const confirmed = window.confirm(
      blocking
        ? `Block ${user.name}? They will be signed out of protected actions immediately.`
        : `Unblock ${user.name} and restore active access?`,
    );
    if (!confirmed) return;

    setActingId(user.id);
    try {
      await changeUserAccountStatus(user.id, nextStatus);
      toast.success(blocking ? "User blocked" : "User unblocked", { description: user.name });
      await load();
    } catch (statusError) {
      toast.error("Could not update account status", {
        description: statusError instanceof Error ? statusError.message : "Please try again.",
      });
    } finally {
      setActingId(null);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Users</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Manage marketplace accounts. The only active Admin is protected from demotion or blocking.
      </p>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="admin-users-role">Role</Label>
          <Select
            id="admin-users-role"
            className="w-40"
            value={roleFilter}
            onChange={(event) => {
              setRoleFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All roles</option>
            <option value="Admin">Admin</option>
            <option value="Seller">Seller</option>
            <option value="Buyer">Buyer</option>
          </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="admin-users-status">Account status</Label>
          <Select
            id="admin-users-status"
            className="w-44"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="deactivated">Deactivated</option>
          </Select>
        </div>
        <div className="grid flex-1 gap-2 sm:max-w-xs">
          <Label htmlFor="admin-users-search">Search name or email</Label>
          <Input
            id="admin-users-search"
            type="search"
            value={searchInput}
            placeholder="Name or email…"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading users…</span>
          <TextBlockSkeleton lines={6} />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Users unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !result || result.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No users found"
            description="Try a different role, status, or search."
          />
        </div>
      ) : (
        <>
          <div className="mt-8 overflow-x-auto rounded-lg border border-border bg-card shadow-card">
            <table className="w-full min-w-[860px] text-left text-sm">
              <caption className="sr-only">Marketplace users</caption>
              <thead>
                <tr className="border-b border-border text-muted-foreground">
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    User
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Role
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Status
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Published
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Joined
                  </th>
                  <th scope="col" className="px-5 py-3.5 font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((user) => (
                  <tr key={user.id} className="border-b border-border last:border-0">
                    <td className="px-5 py-4">
                      <span className="font-semibold">{user.name}</span>
                      <span className="block text-xs text-muted-foreground">{user.email}</span>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={cn("border-transparent", roleStyles[user.role] ?? "")}
                      >
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Badge
                        variant="outline"
                        className={cn(
                          "border-transparent capitalize",
                          user.accountStatus === "active"
                            ? "bg-accent text-accent-foreground"
                            : "bg-destructive/10 text-destructive",
                        )}
                      >
                        {user.accountStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4">
                      {user.role === "Seller" ? user.publishedCount : "—"}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                      {new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(
                        new Date(user.createdAt),
                      )}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex flex-wrap items-center gap-2">
                        <Label htmlFor={`role-${user.id}`} className="sr-only">
                          Role for {user.name}
                        </Label>
                        <Select
                          id={`role-${user.id}`}
                          className="h-9 w-32"
                          value={roleDrafts[user.id] ?? user.role}
                          disabled={actingId === user.id}
                          onChange={(event) =>
                            setRoleDrafts((current) => ({
                              ...current,
                              [user.id]: event.target.value,
                            }))
                          }
                        >
                          <option value="Admin">Admin</option>
                          <option value="Seller">Seller</option>
                          <option value="Buyer">Buyer</option>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          loading={actingId === user.id}
                          disabled={
                            actingId === user.id || (roleDrafts[user.id] ?? user.role) === user.role
                          }
                          onClick={() => void handleRoleChange(user)}
                        >
                          Apply role
                        </Button>
                        {user.accountStatus === "active" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            disabled={actingId === user.id}
                            onClick={() => void handleToggleBlock(user)}
                          >
                            <Ban className="size-4" aria-hidden="true" />
                            Block
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={actingId === user.id}
                            onClick={() => void handleToggleBlock(user)}
                          >
                            <CheckCircle2 className="size-4" aria-hidden="true" />
                            Unblock
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Page {result.page} of {result.totalPages} · {result.total} users
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((v) => Math.max(1, v - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= result.totalPages || loading}
                onClick={() => setPage((v) => v + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </Container>
  );
}
