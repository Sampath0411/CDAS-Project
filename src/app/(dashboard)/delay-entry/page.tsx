import type { Metadata } from "next"
import { DelayEntryForm } from "@/components/delays/delay-entry-form"

export const metadata: Metadata = {
  title: "Delay Entry — CDAS",
}

export default function DelayEntryPage() {
  return <DelayEntryForm />
}
