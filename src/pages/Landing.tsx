import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel";
import { Building2, Wrench, CreditCard, FileText, Phone, MapPin, Home, Bath } from "lucide-react";
import { MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import harunaTowers from "@/assets/haruna-towers.jpeg";
import harunaMall from "@/assets/haruna-mall.jpeg";
import nakayizaMarket from "@/assets/nakayiza-market.jpeg";
import segawaMarket from "@/assets/segawa-market.jpeg";
import kisenyiApartments from "@/assets/kisenyi-apartments.jpeg";
import harunaEstates from "@/assets/haruna-estates.jpeg";
import logo from "@/assets/logo.png";

interface Property {
  id: string;
  name: string;
  location: string;
  price: string;
  bedrooms: number;
  bathrooms: number;
  size: string;
  images: string[];
  manager: {
    name: string;
    phone: string;
    email: string;
  };
}

const mockProperties: Property[] = [
  {
    id: "1",
    name: "Haruna Towers",
    location: "Wandegeya, Bombo Road, Kampala",
    price: "UGX 3,500,000/month",
    bedrooms: 0,
    bathrooms: 2,
    size: "150 sqm",
    images: [
      harunaTowers,
      "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800&h=600&fit=crop"
    ],
    manager: {
      name: "Nakato Grace",
      phone: "+256788909217",
      email: "nakato.grace@harunaspace.com"
    }
  },
  {
    id: "2",
    name: "Haruna Shopping Mall",
    location: "Ntinda, Old Kira Road, Kampala",
    price: "UGX 1,400,000/month",
    bedrooms: 0,
    bathrooms: 2,
    size: "80 sqm",
    images: [
      harunaMall,
      "https://images.unsplash.com/photo-1567696911980-2eed69a46042?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1604719312566-8912e9227c6a?w=800&h=600&fit=crop"
    ],
    manager: {
      name: "Wasswa Martin",
      phone: "+256788909217",
      email: "wasswa.martin@harunaspace.com"
    }
  },
  {
    id: "3",
    name: "Nakayiza Market",
    location: "Kisenyi, Kampala",
    price: "UGX 350,000/month",
    bedrooms: 0,
    bathrooms: 1,
    size: "15 sqm",
    images: [
      nakayizaMarket,
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=800&h=600&fit=crop"
    ],
    manager: {
      name: "Nakayiza Sarah",
      phone: "+256788909217",
      email: "nakayiza.sarah@harunaspace.com"
    }
  },
  {
    id: "4",
    name: "Segawa Market",
    location: "Kisenyi, Kampala",
    price: "UGX 350,000/month",
    bedrooms: 0,
    bathrooms: 1,
    size: "15 sqm",
    images: [
      segawaMarket,
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1567696911980-2eed69a46042?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?w=800&h=600&fit=crop"
    ],
    manager: {
      name: "Okello David",
      phone: "+256788909217",
      email: "okello.david@harunaspace.com"
    }
  },
  {
    id: "5",
    name: "Kisenyi Apartment Complex",
    location: "Kisenyi, Kampala",
    price: "UGX 800,000/month",
    bedrooms: 2,
    bathrooms: 2,
    size: "65 sqm",
    images: [
      kisenyiApartments,
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&h=600&fit=crop"
    ],
    manager: {
      name: "Namutebi Faith",
      phone: "+256788909217",
      email: "namutebi.faith@harunaspace.com"
    }
  },
  {
    id: "6",
    name: "Haruna Estates - Ntinda",
    location: "Ntinda, Kampala",
    price: "UGX 1,100,000/month",
    bedrooms: 2,
    bathrooms: 2,
    size: "75 sqm",
    images: [
      harunaEstates,
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800&h=600&fit=crop"
    ],
    manager: {
      name: "Mukasa James",
      phone: "+256788909217",
      email: "mukasa.james@harunaspace.com"
    }
  }
];

const Landing = () => {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <header className="relative bg-gradient-to-br from-primary via-primary to-primary/95 text-primary-foreground overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-accent rounded-full blur-3xl -translate-x-1/2 -translate-y-1/2"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-accent rounded-full blur-3xl translate-x-1/2 translate-y-1/2"></div>
        </div>
        
        <nav className="relative container mx-auto px-4 py-6 flex items-center justify-between">
          <div className="flex items-center gap-3 animate-fade-in">
            <img src={logo} alt="Hanspace Logo" className="h-10 w-10 md:h-12 md:w-12" />
            <span className="text-2xl font-bold tracking-tight">Hanspace</span>
          </div>
          <Link to="/auth">
            <Button variant="lime" size="lg" className="font-bold shadow-lg hover:shadow-xl transition-all">
              Sign In
            </Button>
          </Link>
        </nav>

        <div className="relative container mx-auto px-4 py-24 md:py-32 text-center">
          <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
            <div className="inline-block">
              <span className="inline-block bg-accent/20 backdrop-blur-sm text-primary-foreground px-4 py-2 rounded-full text-sm font-bold mb-6 animate-scale-in border border-accent/30">
                ✨ Prime Business Locations in Kampala
              </span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold mb-6 leading-tight tracking-tight">
              Find Your Perfect<br />
              <span className="gradient-text">
                Business Space
              </span>
            </h1>
            
            <p className="text-lg md:text-2xl mb-8 text-primary-foreground/90 max-w-2xl mx-auto leading-relaxed">
              Discover quality commercial spaces for your business. From retail shops to office spaces, 
              find the perfect location to grow your enterprise.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
              <Button 
                size="lg" 
                variant="lime"
                className="font-bold shadow-2xl hover:shadow-xl transition-all hover:scale-105 px-8 py-6 text-lg"
                onClick={() => document.getElementById('properties')?.scrollIntoView({ behavior: 'smooth' })}
              >
                View Available Spaces
                <Building2 className="ml-2 h-5 w-5" />
              </Button>
            </div>
            
            <div className="pt-12 flex flex-wrap justify-center gap-8 text-sm">
              <div className="flex items-center gap-2 text-primary-foreground/90">
                <div className="h-2 w-2 bg-accent rounded-full animate-pulse shadow-lime"></div>
                <span className="font-semibold">Prime Locations</span>
              </div>
              <div className="flex items-center gap-2 text-primary-foreground/90">
                <div className="h-2 w-2 bg-accent rounded-full animate-pulse shadow-lime"></div>
                <span className="font-semibold">Flexible Terms</span>
              </div>
              <div className="flex items-center gap-2 text-primary-foreground/90">
                <div className="h-2 w-2 bg-accent rounded-full animate-pulse shadow-lime"></div>
                <span className="font-semibold">Quick Response</span>
              </div>
            </div>
          </div>
        </div>
        
        {/* Wave Divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg className="w-full h-16 md:h-24 fill-background" viewBox="0 0 1200 120" preserveAspectRatio="none">
            <path d="M0,0V46.29c47.79,22.2,103.59,32.17,158,28,70.36-5.37,136.33-33.31,206.8-37.5C438.64,32.43,512.34,53.67,583,72.05c69.27,18,138.3,24.88,209.4,13.08,36.15-6,69.85-17.84,104.45-29.34C989.49,25,1113-14.29,1200,52.47V0Z" opacity=".25"></path>
            <path d="M0,0V15.81C13,36.92,27.64,56.86,47.69,72.05,99.41,111.27,165,111,224.58,91.58c31.15-10.15,60.09-26.07,89.67-39.8,40.92-19,84.73-46,130.83-49.67,36.26-2.85,70.9,9.42,98.6,31.56,31.77,25.39,62.32,62,103.63,73,40.44,10.79,81.35-6.69,119.13-24.28s75.16-39,116.92-43.05c59.73-5.85,113.28,22.88,168.9,38.84,30.2,8.66,59,6.17,87.09-7.5,22.43-10.89,48-26.93,60.65-49.24V0Z" opacity=".5"></path>
            <path d="M0,0V5.63C149.93,59,314.09,71.32,475.83,42.57c43-7.64,84.23-20.12,127.61-26.46,59-8.63,112.48,12.24,165.56,35.4C827.93,77.22,886,95.24,951.2,90c86.53-7,172.46-45.71,248.8-84.81V0Z"></path>
          </svg>
        </div>
      </header>

      {/* Available Spaces Section */}
      <section id="properties" className="py-20 bg-background scroll-mt-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-4">
            Available Business Spaces
          </h2>
          <p className="text-center text-muted-foreground mb-12 max-w-2xl mx-auto">
            Browse our selection of prime commercial spaces perfect for your business needs
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {mockProperties.map((property) => (
              <PropertyCard key={property.id} property={property} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Why Choose Our Spaces
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={<MapPin className="h-8 w-8" />}
              title="Prime Locations"
              description="Strategic locations across Kampala with high foot traffic and excellent accessibility"
            />
            <FeatureCard
              icon={<Building2 className="h-8 w-8" />}
              title="Variety of Spaces"
              description="From retail shops to office spaces and warehouses - find the perfect fit for your business"
            />
            <FeatureCard
              icon={<CreditCard className="h-8 w-8" />}
              title="Flexible Payment"
              description="Multiple payment options including Mobile Money, Bank Transfer, and flexible terms"
            />
            <FeatureCard
              icon={<Wrench className="h-8 w-8" />}
              title="Well Maintained"
              description="Regular maintenance and quick response to any issues to keep your business running"
            />
            <FeatureCard
              icon={<Phone className="h-8 w-8" />}
              title="Direct Support"
              description="Dedicated property managers available via WhatsApp and phone for immediate assistance"
            />
            <FeatureCard
              icon={<FileText className="h-8 w-8" />}
              title="Clear Agreements"
              description="Transparent rental agreements with no hidden fees or surprise charges"
            />
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <StatCard number="100+" label="Business Owners Trust Us" />
            <StatCard number="50+" label="Commercial Spaces" />
            <StatCard number="15+" label="Years of Experience" />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Expand Your Business?
          </h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Contact us today to schedule a viewing and find the perfect space for your business
          </p>
          <Button 
            size="lg" 
            className="bg-primary hover:bg-primary/90"
            onClick={() => document.getElementById('properties')?.scrollIntoView({ behavior: 'smooth' })}
          >
            View Available Spaces
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary/5 py-8">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; 2025 Hanspace. All rights reserved.</p>
          <p className="mt-2">Visit us at <a href="https://hanspace.com" className="text-primary hover:underline">hanspace.com</a></p>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <Link to="/auth" className="text-primary hover:underline">Sign In / Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) => {
  return (
    <div className="p-6 border-2 rounded-xl hover:shadow-xl transition-all duration-300 bg-card hover:border-accent/50 group">
      <div className="circle-icon mb-4 group-hover:lime-glow transition-all duration-300">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
};

const StatCard = ({ number, label }: { number: string; label: string }) => {
  return (
    <div className="group">
      <div className="text-4xl md:text-5xl font-bold mb-2 text-accent group-hover:lime-glow transition-all duration-300">{number}</div>
      <div className="text-lg text-primary-foreground/90 font-semibold">{label}</div>
    </div>
  );
};

const PropertyCard = ({ property }: { property: Property }) => {
  const handleWhatsApp = () => {
    const message = encodeURIComponent(`Hi ${property.manager.name}, I'm interested in ${property.name} at ${property.location}. Can we schedule a viewing?`);
    window.open(`https://wa.me/${property.manager.phone.replace(/[^0-9]/g, '')}?text=${message}`, '_blank');
  };

  const handleCall = () => {
    window.location.href = `tel:${property.manager.phone}`;
  };

  return (
    <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 border-2 hover:border-accent/50 group">
      <div className="relative">
        <Carousel className="w-full">
          <CarouselContent>
            {property.images.map((image, index) => (
              <CarouselItem key={index}>
                <div className="relative h-48 overflow-hidden">
                  <img 
                    src={image} 
                    alt={`${property.name} - Image ${index + 1}`}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="left-2" />
          <CarouselNext className="right-2" />
        </Carousel>
        <div className="absolute top-4 right-4 bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-bold z-10 shadow-lime">
          Available
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-xl font-bold mb-2">{property.name}</h3>
        <div className="flex items-center text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{property.location}</span>
        </div>
        
        <div className="flex items-center gap-4 mb-4 text-sm">
          <div className="flex items-center gap-1">
            <Home className="h-4 w-4 text-muted-foreground" />
            <span>{property.size}</span>
          </div>
          {property.bathrooms > 0 && (
            <div className="flex items-center gap-1">
              <Bath className="h-4 w-4 text-muted-foreground" />
              <span>{property.bathrooms} Bath</span>
            </div>
          )}
        </div>
        
        <div className="text-2xl font-bold text-accent mb-4 flex items-center gap-2">
          {property.price}
          <div className="h-1 w-1 rounded-full bg-accent animate-pulse"></div>
        </div>
        
        <div className="border-t pt-4 mb-4">
          <p className="text-sm font-semibold mb-1">Contact Manager</p>
          <p className="text-sm mb-1">{property.manager.name}</p>
          <p className="text-sm text-muted-foreground">{property.manager.email}</p>
        </div>
        
        <div className="flex gap-2">
          <Button 
            onClick={handleWhatsApp}
            className="flex-1 bg-[#25D366] hover:bg-[#20BA5A] text-white"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            WhatsApp
          </Button>
          <Button 
            onClick={handleCall}
            variant="outline"
            className="flex-1"
          >
            <Phone className="h-4 w-4 mr-2" />
            Call
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default Landing;
