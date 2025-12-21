import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Us',
};

export default function AboutPage() {
  const problemImage = PlaceHolderImages.find((img) => img.id === 'about-image-1');
  const solutionImage = PlaceHolderImages.find((img) => img.id === 'about-image-2');

  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 md:px-6 py-16 md:py-24">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-primary">Our Mission</h1>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
            We are dedicated to transforming urban environments by solving one of the most persistent challenges: waste management.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center mb-24">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl font-headline mb-4">The Problem with Traditional Waste Management</h2>
            <p className="text-muted-foreground mb-4">
              Cities worldwide face mounting challenges with outdated waste collection systems. Overflowing bins create unsanitary conditions, attract pests, and contribute to environmental pollution. Collection trucks often follow fixed routes, leading to unnecessary trips that waste fuel, increase traffic congestion, and raise operational costs, all while sometimes missing bins that are full.
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Inefficient collection routes leading to high costs.</li>
              <li>Environmental pollution from overflowing bins.</li>
              <li>Increased carbon footprint from garbage trucks.</li>
              <li>Poor public health and hygiene in urban areas.</li>
            </ul>
          </div>
          <div className="relative h-64 md:h-80">
            {problemImage && (
              <Image
                src={problemImage.imageUrl}
                alt={problemImage.description}
                fill
                className="rounded-lg object-cover shadow-lg"
                data-ai-hint={problemImage.imageHint}
              />
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="relative h-64 md:h-80 order-last md:order-first">
            {solutionImage && (
              <Image
                src={solutionImage.imageUrl}
                alt={solutionImage.description}
                fill
                className="rounded-lg object-cover shadow-lg"
                data-ai-hint={solutionImage.imageHint}
              />
            )}
          </div>
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl font-headline mb-4">The WasteWise Solution</h2>
            <p className="text-muted-foreground mb-4">
              WasteWise introduces a smart, data-driven approach. By equipping waste bins with IoT-enabled sensors, we monitor fill levels in real-time. This information is sent to a central dashboard, providing a clear overview of the entire waste management network.
            </p>
             <p className="text-muted-foreground">
              Our system generates optimized collection routes, directing crews only to bins that need servicing. This "collect-on-demand" model drastically reduces operational costs, minimizes the environmental impact, and ensures our cities remain clean and healthy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
