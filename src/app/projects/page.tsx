import type { Metadata } from 'next';
import ProjectsPage from '@/sections/Projects/ProjectsPage';

export const metadata: Metadata = {
  title: 'Projects Showcase',
  description:
    'Featured software, AI, and game projects by Võ Anh Khải (Kaito): BikeMatch - Traffic Puzzle, JoyChick 95, NET-Tutos, VinFast EV Platform, HEART of CLASSY, Vietnam B2 Driving Simulator, and HabitFlow.',
  alternates: {
    canonical: '/projects',
  },
};

export default function Page() {
  return <ProjectsPage />;
}
