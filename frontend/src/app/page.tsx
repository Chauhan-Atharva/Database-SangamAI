import { redirect } from "next/navigation";

export default function RootPage() {
  // In a real app, check for auth token here
  // For now, redirect to login
  redirect("/login");
}
