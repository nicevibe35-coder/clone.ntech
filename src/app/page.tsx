import Link from 'next/link';
import { Container } from '@/components/layout/Container';
import { buttonClasses } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const learningPaths = [
  {
    href: '/courses/html-css',
    number: '01',
    title: 'HTML and CSS',
    description: 'Learn how web pages are structured and styled.',
  },
  {
    href: '/courses/javascript',
    number: '02',
    title: 'JavaScript basics',
    description: 'Understand values, functions and browser output.',
  },
  {
    href: '/courses/git-github',
    number: '03',
    title: 'Git and GitHub',
    description: 'Keep track of your work and share it with others.',
  },
];

const learningSteps = [
  {
    number: '1',
    title: 'Learn one concept',
    description: 'Follow short, focused lessons and build your understanding step by step.',
  },
  {
    number: '2',
    title: 'Practice as you go',
    description: 'Try small exercises in the browser and see how your code behaves.',
  },
  {
    number: '3',
    title: 'Make something real',
    description: 'Share your progress, get feedback and find people to build with.',
  },
];

export default function HomePage() {
  return (
    <Container className="max-w-5xl py-8 sm:py-12">
      <section className="border-b border-neutral-300 pb-10 sm:pb-14">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-600">Learn. Build. Share.</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
          Make your next step in web development.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-neutral-700">
          Learn web development at your own pace, practice what you learn, and build alongside a supportive community.
          No experience needed to get started.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/courses" className={buttonClasses('primary')}>Explore courses</Link>
          <Link href="/sign-in" className={buttonClasses('secondary')}>Open the offline demo</Link>
        </div>
      </section>

      <section aria-labelledby="path-heading" className="py-9 sm:py-12">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-neutral-600">A place to begin</p>
            <h2 id="path-heading" className="mt-1 text-2xl font-bold">Start with the fundamentals</h2>
          </div>
          <Link href="/courses" className="text-sm font-medium underline underline-offset-4">Browse all courses</Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {learningPaths.map((path) => (
            <Card key={path.href} className="flex flex-col items-start">
              <span className="text-sm font-semibold text-neutral-500">{path.number}</span>
              <h3 className="mt-3 text-lg font-semibold">{path.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-neutral-700">{path.description}</p>
              <Link href={path.href} className="mt-5 text-sm font-medium underline underline-offset-4">
                Open learning path
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <section aria-labelledby="steps-heading" className="border-y border-neutral-300 py-9 sm:py-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-600">A simple rhythm</p>
        <h2 id="steps-heading" className="mt-1 text-2xl font-bold">Learn by doing, one step at a time</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-3">
          {learningSteps.map((step) => (
            <div key={step.number} className="flex gap-4">
              <span aria-hidden="true" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-neutral-400 text-sm font-semibold">
                {step.number}
              </span>
              <div>
                <h3 className="font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm leading-6 text-neutral-700">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="community-heading" className="py-9 sm:py-12">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-600">You don&apos;t have to do it alone</p>
        <h2 id="community-heading" className="mt-1 text-2xl font-bold">Turn practice into progress</h2>
        <p className="mt-3 max-w-2xl leading-7 text-neutral-700">
          Ask questions, share what you&apos;re working on, and team up on projects with other learners.
          Keep your work public-safe: never post passwords, API keys, or private information.
        </p>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Card>
            <h3 className="text-lg font-semibold">Join the community</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-700">
              Share a milestone, ask for feedback, or learn from another member&apos;s work.
            </p>
            <Link href="/community" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">
              Visit the community
            </Link>
          </Card>
          <Card>
            <h3 className="text-lg font-semibold">Build with others</h3>
            <p className="mt-2 text-sm leading-6 text-neutral-700">
              Find a project to join or describe something you&apos;d like to make together.
            </p>
            <Link href="/projects" className="mt-4 inline-block text-sm font-medium underline underline-offset-4">
              Explore projects
            </Link>
          </Card>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-300 bg-neutral-50 px-5 py-8 text-center sm:px-8 sm:py-10">
        <h2 className="text-2xl font-bold">Ready to start learning?</h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-neutral-700">
          Explore the courses, post in the community, and try the project board with sample data.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link href="/sign-in" className={buttonClasses('primary')}>Open the offline demo</Link>
          <Link href="/sign-up" className={buttonClasses('secondary')}>Create a local demo account</Link>
        </div>
      </section>
    </Container>
  );
}
