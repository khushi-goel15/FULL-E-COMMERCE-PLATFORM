"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import Link from "next/link"
import { motion } from "framer-motion"
import {
  Loader2,
  Check,
  Mail,
  ArrowLeft,
  Timer,
  XCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

const CODE_LENGTH = 6
const RESEND_COOLDOWN = 30

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0 },
}

type PageState = "form" | "loading" | "success" | "error"

export default function VerifyEmailPage() {
  const [code, setCode] = useState<string[]>(Array(CODE_LENGTH).fill(""))
  const [pageState, setPageState] = useState<PageState>("form")
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [resendCooldown, setResendCooldown] = useState(RESEND_COOLDOWN)
  const [canResend, setCanResend] = useState(false)
  const inputRefs = useRef<(HTMLInputElement | null)[]>(
    Array(CODE_LENGTH).fill(null)
  )

  const startResendCooldown = useCallback(() => {
    setCanResend(false)
    setResendCooldown(RESEND_COOLDOWN)
  }, [])

  useEffect(() => {
    if (resendCooldown > 0) {
      const timer = setTimeout(
        () => setResendCooldown((prev) => prev - 1),
        1000
      )
      return () => clearTimeout(timer)
    }
    setCanResend(true)
  }, [resendCooldown])

  function handleChange(index: number, value: string) {
    if (!/^\d*$/.test(value)) return

    const newCode = [...code]
    newCode[index] = value.slice(-1)
    setCode(newCode)
    setErrorMessage(null)

    if (value && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handleKeyDown(
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === "ArrowLeft" && index > 0) {
      inputRefs.current[index - 1]?.focus()
    }
    if (e.key === "ArrowRight" && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus()
    }
  }

  function handlePaste(e: React.ClipboardEvent) {
    e.preventDefault()
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, CODE_LENGTH)
    const newCode = Array(CODE_LENGTH).fill("")
    for (let i = 0; i < pasted.length; i++) {
      newCode[i] = pasted[i]
    }
    setCode(newCode)
    const nextEmpty = newCode.findIndex((c) => !c)
    const focusIndex = nextEmpty === -1 ? CODE_LENGTH - 1 : nextEmpty
    inputRefs.current[focusIndex]?.focus()
  }

  async function handleVerify() {
    const fullCode = code.join("")
    if (fullCode.length !== CODE_LENGTH) {
      setErrorMessage("Please enter the complete verification code")
      return
    }

    setPageState("loading")

    await new Promise((r) => setTimeout(r, 2000))

    if (fullCode === "000000") {
      setErrorMessage("Invalid verification code. Please try again.")
      setPageState("error")
      return
    }

    setPageState("success")
  }

  async function handleResend() {
    if (!canResend) return
    startResendCooldown()
    setCode(Array(CODE_LENGTH).fill(""))
    setErrorMessage(null)
    setPageState("form")
    inputRefs.current[0]?.focus()
  }

  function SuccessState() {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center py-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", damping: 15, stiffness: 200 }}
          className="h-16 w-16 rounded-full bg-success/10 flex items-center justify-center mb-4"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Check className="h-8 w-8 text-success" />
          </motion.div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-center"
        >
          <h2 className="text-xl font-display font-bold mb-1">
            Email verified!
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            Your email has been successfully verified.
          </p>
          <Button asChild className="w-full">
            <Link href="/login">
              Continue to Sign In
              <ArrowLeft className="ml-2 h-4 w-4 rotate-180" />
            </Link>
          </Button>
        </motion.div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
    >
      <Card className="glass border-0 shadow-2xl shadow-primary/5">
        <CardContent className="p-6 sm:p-8">
          {pageState === "success" ? (
            <SuccessState />
          ) : (
            <>
              <motion.div variants={itemVariants} className="text-center mb-8">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <h1 className="text-2xl font-display font-bold tracking-tight">
                  Verify your email
                </h1>
                <p className="text-muted-foreground mt-1.5 text-sm">
                  We&apos;ve sent a verification code to your email
                </p>
              </motion.div>

              <motion.div variants={itemVariants}>
                {(pageState === "loading" || pageState === "error") && errorMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive mb-5 flex items-center gap-2"
                  >
                    <XCircle className="h-4 w-4 shrink-0" />
                    {errorMessage}
                  </motion.div>
                )}

                <div className="flex justify-center gap-2 sm:gap-3 mb-6">
                  {code.map((digit, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                    >
                      <input
                        ref={(el) => {
                          inputRefs.current[index] = el
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={index === 0 ? handlePaste : undefined}
                        disabled={pageState === "loading"}
                        className={`
                          h-12 w-10 sm:h-14 sm:w-12 text-center text-lg font-semibold
                          rounded-lg border border-border bg-background
                          focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring
                          transition-all duration-200
                          disabled:opacity-50 disabled:cursor-not-allowed
                          ${
                            pageState === "error" && errorMessage
                              ? "border-destructive focus:ring-destructive"
                              : ""
                          }
                        `}
                      />
                    </motion.div>
                  ))}
                </div>

                <Button
                  onClick={handleVerify}
                  className="w-full h-11 text-base mb-4"
                  disabled={
                    pageState === "loading" || code.join("").length !== CODE_LENGTH
                  }
                >
                  {pageState === "loading" ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Verifying...
                    </span>
                  ) : (
                    "Verify Email"
                  )}
                </Button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={!canResend || pageState === "loading"}
                    className="text-sm text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {canResend ? (
                      "Resend code"
                    ) : (
                      <span className="inline-flex items-center gap-1.5">
                        <Timer className="h-3.5 w-3.5" />
                        Resend in {resendCooldown}s
                      </span>
                    )}
                  </button>
                </div>
              </motion.div>
            </>
          )}

          {pageState !== "success" && (
            <motion.div variants={itemVariants} className="mt-6 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to sign in
              </Link>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  )
}
