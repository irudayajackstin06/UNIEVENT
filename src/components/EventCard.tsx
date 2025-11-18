import { Calendar, Clock, MapPin, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface EventCardProps {
  id: string;
  title: string;
  image: string;
  date: string;
  time: string;
  location: string;
  category: string;
  attendees: number;
  maxAttendees: number;
  onClick: () => void;
  featured?: boolean;
}

const EventCard = ({ 
  title, 
  image, 
  date, 
  time, 
  location, 
  category, 
  attendees, 
  maxAttendees, 
  onClick 
  , featured = false
}: EventCardProps) => {
  return (
    <Card
      className={`group cursor-pointer overflow-hidden border-0 bg-gradient-card shadow-card hover:shadow-elevated transition-all duration-300 ${featured ? 'lg:flex lg:items-stretch' : ''}`}
      onClick={onClick}
    >
      {featured ? (
        <div className="lg:flex w-full">
          <div className="relative lg:w-1/2 h-72 lg:h-auto overflow-hidden">
            <img src={image} alt={title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent"></div>
            <div className="absolute top-4 left-4">
              <Badge className="bg-accent-green text-white font-medium">Featured</Badge>
            </div>
          </div>
          <div className="lg:w-1/2 p-6 flex flex-col justify-between">
            <div>
              <h3 className="font-semibold text-2xl text-card-foreground mb-3">{title}</h3>
              <p className="text-sm text-muted-foreground line-clamp-3">{` ${date} • ${time} • ${location}`}</p>
              <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /><span>{date}</span></div>
                <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /><span>{time}</span></div>
                <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /><span className="truncate">{location}</span></div>
                <div className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /><span>{attendees}/{maxAttendees} attending</span></div>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary" className="text-xs">{category}</Badge>
              </div>
              <div>
                <button className="bg-gradient-primary text-white px-4 py-2 rounded-md">View Details</button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="relative h-48 overflow-hidden">
            <img src={image} alt={title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
            <div className="absolute top-3 left-3">
              <Badge className="bg-primary text-primary-foreground font-medium">{category}</Badge>
            </div>
          </div>
          <CardContent className="p-5">
            <h3 className="font-semibold text-lg text-card-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors">{title}</h3>
            <div className="space-y-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /><span>{date}</span></div>
              <div className="flex items-center gap-2"><Clock className="h-4 w-4 text-primary" /><span>{time}</span></div>
              <div className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /><span className="line-clamp-1">{location}</span></div>
              <div className="flex items-center gap-2"><Users className="h-4 w-4 text-primary" /><span>{attendees}/{maxAttendees} attending</span></div>
            </div>
          </CardContent>
        </>
      )}
    </Card>
  );
};

export default EventCard;