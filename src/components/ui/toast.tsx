import { Toaster as SonnerToaster, toast as sonnerToast } from "sonner"
import * as React from "react"

type ToastProps = React.ComponentProps<typeof SonnerToaster>

const Toaster = ({ ...props }: ToastProps) => {
  return (
    <SonnerToaster
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton:
            "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground",
        },
      }}
      {...props}
    />
  )
}

const toast = sonnerToast

export { Toaster, toast }
