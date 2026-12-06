/**
 * SadanLearn Design System — UI Component Barrel
 * Member 2: Shrayana K S (UI/UX + Public Website)
 *
 * Provides standardized, accessible UI primitives for the Public Website
 * and the LMS Frontend (Member 3: Anushka Pravakar).
 */

// 1. Core Primitives
export { Button, buttonStyles, type ButtonProps } from "./button";
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  type CardProps,
  type CardTitleProps,
} from "./card";
export { Badge, type BadgeProps } from "./badge";
export { Input, type InputProps } from "./input";
export {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
  type DialogProps,
  type DialogTriggerProps,
  type DialogContentProps,
} from "./dialog";

// 2. Shared Layout & Structure
export { Container, type ContainerProps } from "@/components/shared/container";
export {
  SectionHeading,
  type SectionHeadingProps,
} from "@/components/shared/section-heading";
export {
  PageHeader,
  type PageHeaderProps,
  type BreadcrumbItem,
} from "@/components/shared/page-header";

// 3. Navigation & Landmarks
export { PublicNavbar, PublicNavbar as Navbar } from "@/components/navigation/public-navbar";
export { Footer } from "@/components/landing/footer";

// 4. Data & Resource Cards
export {
  ResourceCard,
  type ResourceCardProps,
} from "./resource-card";
export {
  SubjectCard,
  type SubjectCardProps,
} from "@/components/dashboard/subject-card";
export {
  StatCard,
  DashboardStat,
  type StatCardProps,
} from "@/components/dashboard/stat-card";
export {
  QuickActionCard,
  QuickAction,
  type QuickActionProps,
} from "@/components/dashboard/quick-action-card";

// 5. Feedback & UX States
export {
  EmptyState,
  type EmptyStateProps,
} from "@/components/shared/empty-state";
export {
  LoadingState,
  CardSkeleton,
  TableSkeleton,
  ListSkeleton,
  type LoadingStateProps,
} from "@/components/shared/loading-state";
