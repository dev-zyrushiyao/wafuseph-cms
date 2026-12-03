"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";

//featured discontinued for now
export function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const queryToken = searchParams.get("token") ?? "";

  const [tokenInput, setTokenInput] = useState(queryToken);
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error"
  >(queryToken ? "loading" : "idle");
  const [message, setMessage] = useState(
    queryToken
      ? "Verifying your email..."
      : "Paste your verification token below.",
  );

  async function verifyToken(tokenToVerify: string) {
    const trimmed = tokenToVerify.trim();
    if (!trimmed) {
      setStatus("error");
      setMessage("Please enter a verification token.");
      return;
    }

    setStatus("loading");
    setMessage("Verifying your email...");

    try {
      const res = await fetch(
        `http://localhost:8080/api/users/verify-email?token=${encodeURIComponent(trimmed)}`,
      );
      const text = await res.text();

      if (res.ok) {
        setStatus("success");
        setMessage(text || "Email verified successfully.");
      } else {
        setStatus("error");
        setMessage(text || "Verification link is invalid or expired.");
      }
    } catch {
      setStatus("error");
      setMessage("Could not connect to the verification server.");
    }
  }

  useEffect(() => {
    function verifyToken(queryToken: string) {
      if (!queryToken) return;
      setTokenInput(queryToken);
    }

    verifyToken(queryToken);
  }, [queryToken]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void verifyToken(tokenInput);
  }

  return (
    <main className="mx-auto max-w-md p-8 text-center">
      <h1 className="text-2xl font-bold">Email Verification</h1>
      <p className="mt-3 text-base">{message}</p>

      {status !== "success" && (
        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
          <input
            type="text"
            value={tokenInput}
            onChange={(e) => setTokenInput(e.target.value)}
            placeholder="Enter verification token"
            className="border p-2"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="border bg-black px-4 py-2 text-white"
          >
            Verify Email
          </button>
        </form>
      )}

      {status === "success" && (
        <Link href="/login" className="mt-6 inline-block underline">
          Go to Login
        </Link>
      )}
    </main>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmailContent />
    </Suspense>
  );
}
