export const PERMISSIONS = [
  {
    key: "readings.read.own",
    name: "Read own slip",
    description: "View the signed-in person's peak-flow numbers.",
  },
  {
    key: "readings.write.own",
    name: "Edit own slip",
    description: "Add, update, and remove the signed-in person's peak-flow numbers.",
  },
  {
    key: "readings.read.all",
    name: "Read every slip",
    description: "View peak-flow numbers for every person on this install.",
  },
  {
    key: "readings.write.all",
    name: "Edit every slip",
    description: "Add, update, and remove peak-flow numbers for any person.",
  },
  {
    key: "users.read",
    name: "Read accounts",
    description: "View the account directory.",
  },
  {
    key: "users.write",
    name: "Edit accounts",
    description: "Create accounts and update names, contact details, and assigned roles.",
  },
  {
    key: "users.delete",
    name: "Delete accounts",
    description: "Remove an account and its slip. Admins only.",
  },
  {
    key: "roles.write",
    name: "Edit roles",
    description: "Change which permissions a role holds. Admins only.",
  },
  {
    key: "jobs.read",
    name: "Read jobs",
    description: "View the PEAK_BAND queue.",
  },
  {
    key: "jobs.process",
    name: "Process jobs",
    description: "Run due PEAK_BAND jobs and enqueue a rescore.",
  },
  {
    key: "settings.write",
    name: "Edit settings",
    description: "Change install settings, including the bandEnabled flag.",
  },
  {
    key: "blog.write",
    name: "Edit the journal",
    description: "Publish and edit journal posts.",
  },
  {
    key: "content.write",
    name: "Edit site content",
    description: "Edit pricing tiers, quotes, and the media register.",
  },
  {
    key: "notifications.read",
    name: "Read all notices",
    description: "View in-app notices across accounts.",
  },
  {
    key: "audit.read",
    name: "Read the audit log",
    description: "View the audit trail.",
  },
  {
    key: "export.readings",
    name: "Export every slip",
    description: "Download a CSV of every person's peak-flow numbers.",
  },
  {
    key: "messages.read",
    name: "Read contact messages",
    description: "View messages sent from the public contact form.",
  },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["readings.read.own", "readings.write.own"];

export function can(user: { role: string; permissions: string[] }, permission: string) {
  return user.role === "ADMIN" || user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
