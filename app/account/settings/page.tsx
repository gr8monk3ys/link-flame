"use client";

import { useEffect, useState, useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { AccountSpinner, BackLink, SignInNeeded } from "@/components/account/AccountParts";
import { Field } from "@/components/account/AuthPage";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatDate } from "@/lib/utils";

interface UserProfile {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  role: string;
  createdAt: string;
  bio: string | null;
}

export default function AccountSettingsPage() {
  const { data: session, status, update } = useSession();
  const isLoaded = status !== "loading";
  const isSignedIn = !!session;

  // Profile state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profileEmail, setProfileEmail] = useState("");

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  // Delete account state
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [deletingAccount, setDeletingAccount] = useState(false);

  // CSRF token state
  const [csrfToken, setCsrfToken] = useState<string | null>(null);

  const fetchCsrfToken = useCallback(async () => {
    try {
      const response = await fetch("/api/csrf");
      const data = await response.json();
      if (data.token) {
        setCsrfToken(data.token);
      }
    } catch {
      // CSRF fetch failure is non-fatal; mutations will fail with 403
    }
  }, []);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchProfile();
      fetchCsrfToken();
    }
  }, [isLoaded, isSignedIn, fetchCsrfToken]);

  const fetchProfile = async () => {
    try {
      setLoadingProfile(true);
      const response = await fetch("/api/account/profile");
      if (!response.ok) {
        throw new Error("Failed to fetch profile");
      }
      const data = await response.json();
      setProfile(data.data);
      setProfileName(data.data.name || "");
      setProfileEmail(data.data.email || "");
    } catch (error) {
      toast.error("Couldn’t load your profile. Refresh the page to try again.");
    } finally {
      setLoadingProfile(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!profileName.trim() && !profileEmail.trim()) {
      toast.error("Please provide at least one field to update");
      return;
    }

    setSavingProfile(true);

    try {
      const updateData: { name?: string; email?: string } = {};
      if (profileName.trim() && profileName !== profile?.name) {
        updateData.name = profileName.trim();
      }
      if (profileEmail.trim() && profileEmail !== profile?.email) {
        updateData.email = profileEmail.trim();
      }

      if (Object.keys(updateData).length === 0) {
        toast.info("No changes to save");
        setSavingProfile(false);
        return;
      }

      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        body: JSON.stringify(updateData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Failed to update profile");
      }

      setProfile(data.data.user);
      toast.success("Profile updated successfully");

      // Update session with new name/email
      await update();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to update profile";
      toast.error(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Please fill in all password fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match. Re-enter the confirmation.");
      return;
    }

    if (newPassword.length < 8) {
      toast.error("Use at least 8 characters for the new password.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch("/api/account/password", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Failed to change password");
      }

      toast.success("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to change password";
      toast.error(message);
    } finally {
      setChangingPassword(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!deletePassword) {
      toast.error("Please enter your password");
      return;
    }

    if (deleteConfirmation !== "DELETE MY ACCOUNT") {
      toast.error('Please type "DELETE MY ACCOUNT" to confirm');
      return;
    }

    setDeletingAccount(true);

    try {
      const response = await fetch("/api/account/delete", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
        },
        body: JSON.stringify({
          password: deletePassword,
          confirmation: deleteConfirmation,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "Failed to delete account");
      }

      toast.success("Account deleted successfully");
      // Sign out and redirect to home
      signOut({ callbackUrl: "/" });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Failed to delete account";
      toast.error(message);
    } finally {
      setDeletingAccount(false);
    }
  };

  if (!isLoaded) return <AccountSpinner />;
  if (!isSignedIn) return <SignInNeeded to="change your settings" callbackUrl="/account/settings" />;

  return (
    <div className="pb-20">
      <BackLink />
      <h1>Settings</h1>

      <SettingsSection id="profile" title="Name and email">
        {loadingProfile ? (
          <AccountSpinner />
        ) : (
          <form onSubmit={handleUpdateProfile} className="space-y-5">
            <Field
              id="name"
              name="profileName"
              label="Name"
              type="text"
              autoComplete="name"
              value={profileName}
              onChange={(e) => setProfileName(e.target.value)}
            />
            <Field
              id="email"
              name="profileEmail"
              label="Email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              hint="If you change your email, you will need to sign in again."
              value={profileEmail}
              onChange={(e) => setProfileEmail(e.target.value)}
            />
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving…" : "Save changes"}
            </Button>
            {profile && (
              <p className="text-muted-foreground">
                Account opened {formatDate(profile.createdAt, "long")}
                {profile.role === "ADMIN" ? ". This is an admin account." : "."}
              </p>
            )}
          </form>
        )}
      </SettingsSection>

      <SettingsSection id="security" title="Password">
        <form onSubmit={handleChangePassword} className="space-y-5">
          <Field
            id="currentPassword"
            name="currentPassword"
            label="Current password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Field
            id="newPassword"
            name="newPassword"
            label="New password"
            type="password"
            autoComplete="new-password"
            hint="At least 8 characters."
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Field
            id="confirmPassword"
            name="confirmPassword"
            label="New password again"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
          <Button type="submit" variant="outline" disabled={changingPassword}>
            {changingPassword ? "Changing password…" : "Change password"}
          </Button>
        </form>
      </SettingsSection>

      <SettingsSection id="delete" title="Delete account">
        <p className="mt-0! text-lg font-bold text-destructive">This cannot be undone.</p>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>Your profile and account data will be permanently deleted</li>
          <li>Your reviews will be removed</li>
          <li>Your saved items and cart will be cleared</li>
          <li>Order history will be anonymized for our records</li>
        </ul>
        <p className="mt-4!">Save your guides first: the orders page will be gone.</p>
        <form onSubmit={handleDeleteAccount} className="mt-6 space-y-5">
          <Field
            id="deletePassword"
            name="deletePassword"
            label="Password"
            type="password"
            autoComplete="current-password"
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
          />
          <Field
            id="deleteConfirmation"
            name="deleteConfirmation"
            label={
              <>
                Type <span className="font-mono">DELETE MY ACCOUNT</span> to confirm
              </>
            }
            type="text"
            autoComplete="off"
            value={deleteConfirmation}
            onChange={(e) => setDeleteConfirmation(e.target.value)}
          />
          <Button
            type="submit"
            variant="destructive"
            disabled={deletingAccount || deleteConfirmation !== "DELETE MY ACCOUNT"}
          >
            {deletingAccount ? "Deleting account…" : "Delete my account"}
          </Button>
        </form>
      </SettingsSection>
    </div>
  );
}

function SettingsSection({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section
      aria-labelledby={`${id}-heading`}
      className="mt-8 grid gap-6 border-t-2 border-foreground pt-8 lg:grid-cols-[1fr_1.7fr] lg:gap-16"
    >
      <h2 id={`${id}-heading`}>{title}</h2>
      <div className="max-w-md">{children}</div>
    </section>
  );
}
