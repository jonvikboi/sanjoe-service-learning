# SadanLearn design system

Shrayana K S · Public website and shared UI

## Colour and typography

The pink and cream school façade is the reference for the public site. Use the existing campus image at `/images/school/building.png`. School details come from `SCHOOL_INFO` in `src/lib/mock-data/school.ts`.

| Tailwind token | Colour | Use |
| --- | --- | --- |
| `primary-pink` | #F4C7C3 | Highlights and light text on navy |
| `terracotta` | #C75A4B | Graphic accents and large display type |
| `terracotta-dark` | #A9473A | Text links on cream and primary buttons with white labels |
| `navy` | #12324D | Headings, footer and dark panels |
| `calm-blue` | #2C5D7D | Supporting icons and focus rings |
| `warm-cream` | #FAF7F3 | Page background |
| `dark-text` | #1F2328 | Body copy |

Use Poppins for interface text and DM Serif Display for occasional editorial headings. Keep reading columns short enough for a student to follow a line across the page. Desktop sections use the shared Container. Stack split layouts on narrow screens.

## Component guide

Import the named components from `@/components/ui` or import an individual file. Supply event callbacks from a client component.

| Components | Use |
| --- | --- |
| Button, buttonStyles | Use Button for actions. Apply buttonStyles to a Link or anchor for navigation. |
| Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter | Compose related content. Give linked or interactive content a specific accessible name. |
| Badge | Short supporting labels. Include a word for each status. |
| Input | Pass label for a visible, associated label. Pass helperText for instructions or error for a validation message. |
| Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription, DialogClose | Compose a modal with a title and description. Dialog also supports controlled open and onOpenChange props. Escape dismisses the modal and focus returns to the opener. |
| SectionHeading, PageHeader, Container | Use PageHeader for the page title and breadcrumb trail, SectionHeading for sections, and Container for the shared margins. |
| Navbar (PublicNavbar), Footer | The public route group renders both. The navigation switches to a menu button below the large breakpoint. |
| DashboardStat, SubjectCard, QuickAction | Pass a display value, a subject, or an action destination from the LMS. The caller owns the data and permissions. |
| ResourceCard | Show a named resource with an optional preview callback or a download URL. The public resources page demonstrates the preview interaction. |
| EmptyState, LoadingState | Explain an empty result or announce loading. CardSkeleton, ListSkeleton and TableSkeleton provide visual placeholders. |

```tsx
import Link from "next/link";
import { buttonStyles } from "@/components/ui/button";

<Link href="/login" className={buttonStyles({ size: "lg" })}>
  Enter SadanLearn
</Link>
```

## Public website

The public route group in `src/app/(school)` provides the shared header, skip link, main landmark and footer. Each secondary page sets its own browser title. The school sign-in destination is `/login`.

| Route | Content |
| --- | --- |
| / | School introduction, campus photograph, four learning pillars and a sample LMS dashboard |
| /about | School location and service-learning project |
| /learning | Learn, Plan, Explore and Grow activities with linkable sections |
| /student-life | Suggested classroom and home study routines |
| /resources | Three public practice activities with answer checks and a separate sign-in link for class materials |
| /contact | School office location, directions and account help |

Use the public activity examples for demonstrations. Keep private assignments and student data inside the authenticated portal.

## Interaction checks

At phone and tablet widths, open the navigation by keyboard, follow a page link and press Escape to dismiss an open menu. At larger widths, verify the navigation links fit alongside the wordmark and sign-in action. Tab from the start of any page to reach the skip link. Open a resource, reveal the answer check and close it with Escape. Respect the system’s reduced-motion preference for scrolling and animation.
