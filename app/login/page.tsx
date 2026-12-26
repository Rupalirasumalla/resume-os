import type { Metadata } from "next";
import AuthForm from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Log in | Resume OS" };

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
