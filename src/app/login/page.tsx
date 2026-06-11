import { Suspense } from "react";
import LoginPage from "./LoginForm";
import { PageLoader } from "@/components/ui/Loading";

export default function Login() {
  return (
    <Suspense fallback={<PageLoader />}>
      <LoginPage />
    </Suspense>
  );
}
