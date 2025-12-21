import { Button } from '@/components/ui/button';
import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { ArrowRight, CheckCircle, MapPin, BarChart } from 'lucide-react';

export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-image');

  const features = [
    {
      icon: <BarChart className="h-8 w-8 text-primary" />,
      title: 'Real-time Monitoring',
      description: 'Sensors in our smart bins provide up-to-the-minute data on waste levels.',
    },
    {
      icon: <MapPin className="h-8 w-8 text-primary" />,
      title: 'Location Tracking',
      description: 'View all bin locations on an interactive map for efficient routing and collection.',
    },
    {
      icon: <CheckCircle className="h-8 w-8 text-primary" />,
      title: 'Optimized Collection',
      description: 'Reduce overflow and pollution by collecting waste only when it\'s needed.',
    },
  ];

  return (
    <div className="flex flex-col">
      <section className="relative w-full py-20 md:py-32 lg:py-40 bg-background">
        <div className="container mx-auto px-4 md:px-6 grid md:grid-cols-2 gap-10 items-center">
          <div className="flex flex-col items-start space-y-6">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl text-primary font-headline">
              WasteWise
            </h1>
            <p className="text-xl text-muted-foreground md:text-2xl">
              Intelligent Waste Management for a Cleaner Tomorrow.
            </p>
            <p className="max-w-[600px] text-foreground/80 md:text-lg">
              Our Smart Wastage Bin System revolutionizes how cities handle waste. By leveraging IoT technology, we provide real-time data to optimize collection routes, reduce costs, and create a more sustainable environment.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button asChild size="lg">
                <Link href="/dashboard">
                  Get Started <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/features">
                  Learn More
                </Link>
              </Button>
            </div>
          </div>
          <div className="relative h-64 md:h-auto md:aspect-square">
            {heroImage && (
              <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="rounded-xl object-cover shadow-2xl"
                data-ai-hint={heroImage.imageHint}
                priority
              />
            )}
          </div>
        </div>
      </section>

      <section id="features" className="w-full py-16 md:py-24 bg-secondary/50">
        <div className="container mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
            <h2 className="text-3xl font-bold tracking-tighter sm:text-4xl font-headline">Why WasteWise?</h2>
            <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
              We empower municipalities and businesses to manage waste more effectively, leading to cleaner public spaces and significant operational savings.
            </p>
          </div>
          <div className="mx-auto grid items-start gap-8 sm:max-w-4xl sm:grid-cols-1 md:gap-12 lg:max-w-5xl lg:grid-cols-3">
            {features.map((feature, index) => (
              <div key={index} className="flex flex-col items-center text-center gap-2 p-6 rounded-lg bg-card shadow-sm">
                {feature.icon}
                <h3 className="text-xl font-bold font-headline">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
