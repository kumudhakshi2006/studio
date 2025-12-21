import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { BarChart, MapPin, Bell, Zap, ShieldCheck } from 'lucide-react';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Features',
};

const featuresData = [
  {
    icon: <BarChart className="h-10 w-10 text-primary" />,
    title: 'Automatic Waste Level Monitoring',
    description: 'Ultrasonic sensors in each bin measure the fill level and transmit data automatically. Say goodbye to manual checks and guesswork.',
    imageId: 'feature-monitoring',
  },
  {
    icon: <MapPin className="h-10 w-10 text-primary" />,
    title: 'Real-time Bin Status & Location Tracking',
    description: 'Our interactive map displays the status (Empty, Half, Full) and exact location of every bin, providing a complete city-wide overview.',
    imageId: 'feature-map',
  },
  {
    icon: <Bell className="h-10 w-10 text-primary" />,
    title: 'Smart Alerts & Notifications',
    description: 'Receive automatic alerts when bins reach a critical fill level, enabling proactive collection and preventing overflow.',
    imageId: 'feature-alerts',
  },
  {
    icon: <Zap className="h-10 w-10 text-primary" />,
    title: 'Reduced Overflow and Pollution',
    description: 'By ensuring timely collections, our system keeps public spaces clean, hygienic, and free from the negative impacts of waste overflow.',
    imageId: 'about-image-2',
  },
  {
    icon: <ShieldCheck className="h-10 w-10 text-primary" />,
    title: 'Secure Admin & User Roles',
    description: 'With secure authentication, user and admin roles ensure that data and system management are restricted to authorized personnel.',
    imageId: 'hero-image',
  },
];

export default function FeaturesPage() {
  return (
    <div className="bg-background">
      <div className="container mx-auto px-4 md:px-6 py-16 md:py-24">
        <div className="flex flex-col items-center justify-center space-y-4 text-center mb-16">
          <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline text-primary">
            Powerful Features for a Smarter City
          </h1>
          <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">
            Discover how WasteWise leverages technology to build a more efficient and sustainable waste management ecosystem.
          </p>
        </div>

        <div className="grid gap-16">
          {featuresData.map((feature, index) => {
            const image = PlaceHolderImages.find((img) => img.id === feature.imageId);
            const isReversed = index % 2 !== 0;

            return (
              <div key={feature.title} className="grid md:grid-cols-2 gap-12 items-center">
                <div className={`relative h-64 md:h-80 ${isReversed ? 'md:order-last' : ''}`}>
                  {image && (
                    <Image
                      src={image.imageUrl}
                      alt={image.description}
                      fill
                      className="rounded-lg object-cover shadow-lg"
                      data-ai-hint={image.imageHint}
                    />
                  )}
                </div>
                <div className="flex flex-col space-y-4">
                  <div className="flex items-center gap-4">
                    {feature.icon}
                    <h2 className="text-2xl font-bold tracking-tight sm:text-3xl font-headline">
                      {feature.title}
                    </h2>
                  </div>
                  <p className="text-muted-foreground md:text-lg">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
