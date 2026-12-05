"use client";

import { useActionState } from "react";
import { updateProfile, changePassword, saveBest } from "@/server/account-actions";
import { savePost, saveUser } from "@/server/admin-actions";
import { login, register } from "@/server/auth-actions";
import { sendMessage } from "@/server/contact-actions";
import { saveReading } from "@/server/reading-actions";
import { BEST_MAX, BEST_MIN, VALUE_MAX, VALUE_MIN } from "@/lib/bands";
import { EFFORTS } from "@/lib/efforts";
import { toDateTimeLocal } from "@/lib/format";
import type { FormState } from "@/lib/types";

const initial: FormState = { error: "" };

function Alert({ error }: { error: string }) {
  if (!error) return null;
  return (
    <p className="note-bad" role="alert">
      {error}
    </p>
  );
}

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <input type="hidden" name="next" value={next} />
      <label>
        Email
        <input name="email" type="email" autoComplete="username" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="current-password" required minLength={8} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Checking…" : "Sign in"}
      </button>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" required minLength={2} maxLength={80} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label>
        Password
        <input name="password" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Opening…" : "Open a slip"}
      </button>
    </form>
  );
}

export function ContactForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(sendMessage, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={email} required />
      </label>
      <label>
        Subject
        <input name="subject" required minLength={3} maxLength={140} />
      </label>
      <label>
        Message
        <textarea name="message" required minLength={10} maxLength={4000} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export function ProfileForm({
  name,
  phone,
  address,
  notifyOnCare,
}: {
  name: string;
  phone: string;
  address: string;
  notifyOnCare: boolean;
}) {
  const [state, action, pending] = useActionState(updateProfile, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Name
        <input name="name" defaultValue={name} required minLength={2} maxLength={80} />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={phone} maxLength={40} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={address} maxLength={180} />
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnCare" defaultChecked={notifyOnCare} />
        <span>Notify me when a number is marked care</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}

export function BestForm({ personalBest, meterLabel }: { personalBest: number; meterLabel: string }) {
  const [state, action, pending] = useActionState(saveBest, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Personal best
        <input
          name="personalBest"
          inputMode="numeric"
          required
          min={BEST_MIN}
          max={BEST_MAX}
          defaultValue={personalBest || ""}
        />
      </label>
      <p className="muted">A whole number from {BEST_MIN} to {BEST_MAX}. This is the best you set, not a target Peak Slip chooses.</p>
      <label>
        Meter label
        <input name="meterLabel" defaultValue={meterLabel} maxLength={80} placeholder="Optional name for the meter" />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save personal best"}
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      <label>
        Current password
        <input name="current" type="password" autoComplete="current-password" required />
      </label>
      <label>
        New password
        <input name="next" type="password" autoComplete="new-password" required minLength={8} maxLength={72} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Change password"}
      </button>
    </form>
  );
}

type Person = { id: string; name: string; email: string };

export function ReadingForm({
  reading,
  people,
  canAssign,
  personalBest,
}: {
  reading?: { id: string; value: number; effort: string; note: string; recordedAt: Date; userId: string };
  people: Person[];
  canAssign: boolean;
  personalBest: number;
}) {
  const [state, action, pending] = useActionState(saveReading, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {reading ? <input type="hidden" name="id" value={reading.id} /> : null}
      {canAssign ? (
        <label>
          Person
          <select name="ownerId" defaultValue={reading?.userId || people[0]?.id}>
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name} ({person.email})
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p className="muted">This number is scored against your personal best{personalBest ? `: ${personalBest}` : ""}.</p>
      )}
      <label>
        Peak-flow number
        <input
          name="value"
          inputMode="numeric"
          required
          min={VALUE_MIN}
          max={VALUE_MAX}
          defaultValue={reading?.value ?? ""}
        />
      </label>
      <label>
        Session
        <select name="effort" defaultValue={reading?.effort || "dawn"}>
          {EFFORTS.map((effort) => (
            <option key={effort.key} value={effort.key}>
              {effort.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        When
        <input
          name="recordedAt"
          type="datetime-local"
          required
          defaultValue={toDateTimeLocal(reading?.recordedAt || new Date())}
        />
      </label>
      <label>
        Note
        <textarea name="note" maxLength={500} defaultValue={reading?.note || ""} />
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : reading ? "Update number" : "Log number"}
      </button>
    </form>
  );
}

export function UserForm({
  user,
  roles,
  actorRole,
}: {
  user?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    roleId: string;
    active: boolean;
    notifyOnCare: boolean;
    personalBest: number;
    meterLabel: string;
  };
  roles: Array<{ id: string; name: string }>;
  actorRole: string;
}) {
  const [state, action, pending] = useActionState(saveUser, initial);
  const choices = actorRole === "ADMIN" ? roles : roles.filter((role) => role.name !== "ADMIN");
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {user ? <input type="hidden" name="id" value={user.id} /> : null}
      <label>
        Name
        <input name="name" defaultValue={user?.name} required minLength={2} />
      </label>
      <label>
        Email
        <input name="email" type="email" defaultValue={user?.email} required />
      </label>
      <label>
        Phone
        <input name="phone" defaultValue={user?.phone || ""} />
      </label>
      <label>
        Address
        <input name="address" defaultValue={user?.address || ""} />
      </label>
      <label>
        Role
        <select name="roleId" defaultValue={user?.roleId || choices[0]?.id}>
          {choices.map((role) => (
            <option key={role.id} value={role.id}>
              {role.name}
            </option>
          ))}
        </select>
      </label>
      <label>
        Personal best
        <input name="personalBest" inputMode="numeric" defaultValue={user?.personalBest || ""} min={BEST_MIN} max={BEST_MAX} />
      </label>
      <label>
        Meter label
        <input name="meterLabel" defaultValue={user?.meterLabel || ""} maxLength={80} />
      </label>
      <label>
        {user ? "Replacement password" : "Password"}
        <input name="password" type="password" autoComplete="new-password" minLength={user ? undefined : 8} maxLength={72} required={!user} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={user ? user.active : true} />
        <span>Account is active</span>
      </label>
      <label className="check">
        <input type="checkbox" name="notifyOnCare" defaultChecked={user ? user.notifyOnCare : true} />
        <span>Notify when a number is marked care</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : user ? "Save account" : "Create account"}
      </button>
    </form>
  );
}

export function PostForm({
  post,
}: {
  post?: { id: string; title: string; slug: string; excerpt: string; content: string; authorName: string; published: boolean };
}) {
  const [state, action, pending] = useActionState(savePost, initial);
  return (
    <form className="fields" action={action}>
      <Alert error={state.error} />
      {post ? <input type="hidden" name="id" value={post.id} /> : null}
      <label>
        Title
        <input name="title" defaultValue={post?.title} required minLength={4} />
      </label>
      <label>
        Slug
        <input name="slug" defaultValue={post?.slug || ""} />
      </label>
      <label>
        Excerpt
        <textarea name="excerpt" defaultValue={post?.excerpt} required minLength={12} />
      </label>
      <label>
        Body
        <textarea name="content" defaultValue={post?.content} required minLength={40} style={{ minHeight: "16rem" }} />
      </label>
      <label>
        Author
        <input name="authorName" defaultValue={post?.authorName || ""} />
      </label>
      <label className="check">
        <input type="checkbox" name="published" defaultChecked={post ? post.published : true} />
        <span>Published</span>
      </label>
      <button className="btn" type="submit" disabled={pending}>
        {pending ? "Saving…" : "Save post"}
      </button>
    </form>
  );
}
