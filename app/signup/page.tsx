import type { Metadata } from "next";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Create your account | Resume OS" };

export default function SignupPage() {
  return <AuthForm mode="signup" />;
}
