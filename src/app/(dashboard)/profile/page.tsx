import type { Metadata } from "next"
import { PageTransition } from "@/components/shared/page-transition"
import { PageHeader } from "@/components/shared/page-header"
import { ProfileForm } from "@/components/profile/profile-form"
import { PasswordForm } from "@/components/profile/password-form"

export const metadata: Metadata = {
  title: "Profile — CDAS",
}

export default function ProfilePage() {
  return (
    <PageTransition>
      <div className="space-y-6">
        <PageHeader title="Profile" description="Manage your personal information" />
        <ProfileForm />
        <PasswordForm />
      </div>
    </PageTransition>
  )
}
