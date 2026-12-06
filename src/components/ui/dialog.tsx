"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DialogContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
}

const DialogContext = React.createContext<DialogContextValue | undefined>(undefined);

function useDialog() {
  const context = React.useContext(DialogContext);
  if (!context) {
    throw new Error("Dialog compound components must be used within a <Dialog />");
  }
  return context;
}

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export function Dialog({
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  children,
}: DialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : uncontrolledOpen;

  const setOpen = React.useCallback(
    (newOpen: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(newOpen);
      }
      onOpenChange?.(newOpen);
    },
    [isControlled, onOpenChange]
  );

  const titleId = React.useId();
  const descriptionId = React.useId();

  return (
    <DialogContext.Provider value={{ open, setOpen, titleId, descriptionId }}>
      {children}
    </DialogContext.Provider>
  );
}

export type DialogTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement>;

export const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(
  ({ className, onClick, children, ...props }, ref) => {
    const { setOpen } = useDialog();

    return (
      <button
        ref={ref}
        type="button"
        className={cn("cursor-pointer", className)}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) {
            setOpen(true);
          }
        }}
        {...props}
      >
        {children}
      </button>
    );
  }
);
DialogTrigger.displayName = "DialogTrigger";

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  closeOnBackdropClick?: boolean;
  showCloseButton?: boolean;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  (
    {
      className,
      children,
      closeOnBackdropClick = true,
      showCloseButton = true,
      ...props
    },
    ref
  ) => {
    const { open, setOpen, titleId, descriptionId } = useDialog();
    const isClient = React.useSyncExternalStore(
      () => () => {},
      () => true,
      () => false
    );

    const modalRef = React.useRef<HTMLDialogElement>(null);

    React.useLayoutEffect(() => {
      const modal = modalRef.current;
      if (!isClient || !open || !modal) return;
      const opener = document.activeElement;
      const previousOverflow = document.body.style.overflow;
      modal.showModal();
      document.body.style.overflow = "hidden";
      return () => {
        modal.close();
        document.body.style.overflow = previousOverflow;
        if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
      };
    }, [isClient, open]);

    if (!isClient || !open) return null;

    return createPortal(
      <dialog
        ref={modalRef}
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClick={(event) => {
          if (closeOnBackdropClick && event.target === event.currentTarget) setOpen(false);
        }}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-3xl bg-white p-0 text-dark-text shadow-xl backdrop:bg-navy/60"
      >
        <div
          ref={ref}
          className={cn(
            "relative z-10 w-full max-w-lg rounded-3xl border border-[#E6D9D4] bg-white p-6 sm:p-8 shadow-[0_20px_50px_rgba(18,50,77,0.18)] animate-fade-in transition-all",
            className
          )}
          {...props}
        >
          {showCloseButton && (
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-5 top-5 rounded-xl p-1.5 text-[#64748B] hover:bg-[#F8DDD9]/60 hover:text-[#12324D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C75A4B] transition-colors cursor-pointer"
              aria-label="Close dialog"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {children}
        </div>
      </dialog>,
      document.body
    );
  }
);
DialogContent.displayName = "DialogContent";

export function DialogHeader({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-col space-y-2 text-left pb-4 border-b border-[#FAF7F3]", className)}
      {...props}
    />
  );
}
DialogHeader.displayName = "DialogHeader";

export function DialogFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-5 border-t border-[#FAF7F3] mt-5",
        className
      )}
      {...props}
    />
  );
}
DialogFooter.displayName = "DialogFooter";

export const DialogTitle = React.forwardRef<
  HTMLHeadingElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => {
  const { titleId } = useDialog();
  return (
    <h2
      ref={ref}
      id={titleId}
      className={cn(
        "text-xl sm:text-2xl font-bold tracking-tight text-[#12324D] leading-snug",
        className
      )}
      {...props}
    />
  );
});
DialogTitle.displayName = "DialogTitle";

export const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => {
  const { descriptionId } = useDialog();
  return (
    <p
      ref={ref}
      id={descriptionId}
      className={cn("text-xs sm:text-sm text-[#64748B] leading-relaxed", className)}
      {...props}
    />
  );
});
DialogDescription.displayName = "DialogDescription";

export function DialogClose({
  className,
  children,
  onClick,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { setOpen } = useDialog();
  return (
    <button
      type="button"
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) setOpen(false);
      }}
      className={cn("cursor-pointer", className)}
      {...props}
    >
      {children}
    </button>
  );
}
DialogClose.displayName = "DialogClose";
