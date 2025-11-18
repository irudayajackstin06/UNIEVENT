import { useState, useRef } from "react";
import { Calendar, Clock, MapPin, Users, Star, Share2 } from "lucide-react";
import FeedbackForm from "./FeedbackForm";
import FeedbackList from "./FeedbackList";
import api, { RegistrationPayload } from "@/lib/api";
import { RegistrationFormData } from "./EventRegistrationForm";
import CommentSection from "./CommentSection";
import { exportFeedbackCSVForEvent } from "@/lib/feedback";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import EventRegistrationForm from "./EventRegistrationForm";
import { getRole } from "@/lib/auth";

interface Event {
  id: string;
  title: string;
  image: string;
  date: string;
  time: string;
  location: string;
  category: string;
  attendees: number;
  maxAttendees: number;
  description: string;
  organizer: string;
  requirements?: string[];
  tags: string[];
  imageName?: string;
  imageType?: string;
}

interface EventModalProps {
  event: Event | null;
  isOpen: boolean;
  onClose: () => void;
}

const EventModal = ({ event, isOpen, onClose }: EventModalProps) => {
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const navigate = useNavigate();
  const role = getRole();

  if (!event) return null;

  const handleRegister = async (formData: RegistrationFormData) => {
    try {
      // Send registration to API
      const result = await api.createRegistration({
        eventId: event.id,
        student: formData.fullName,
        studentEmail: formData.email,
        dept: formData.department,
        year: formData.year,
        status: "pending",
        time: new Date().toISOString(),
        requirements: event.requirements || [],
      });

      if (result.ok) {
        setIsRegistered(true);
        setShowRegistrationForm(false);
        // Show success message
        alert("Registration submitted successfully! Waiting for admin approval.");
      } else {
        throw new Error(result.message || "Registration failed");
      }
    } catch (error) {
      console.error("Registration error:", error);
      alert("Failed to register for event. Please try again.");
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {/* Moved the close button to be a direct child of DialogContent */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-[9999] p-2 text-gray-500 hover:text-gray-900 rounded-full hover:bg-gray-100 transition-colors"
            aria-label="Close modal"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
              <path d="M18 6L6 18"></path>
              <path d="M6 6L18 18"></path>
            </svg>
          </button>

          <div className="relative">
            {/* THIS IS THE ONLY IMAGE TAG. The other one has been removed. */}
            <img 
              src={event.image} 
              alt={event.title}
              className="w-full h-64 object-cover rounded-lg"
            />
            {/* show image file name/type if available */}
            {(event.imageName || event.imageType) && (
              <div className="mt-2 text-sm text-muted-foreground">
                {event.imageName && <span className="font-medium">{event.imageName}</span>}
                {event.imageName && event.imageType && <span className="mx-2">•</span>}
                {event.imageType && <span>{event.imageType}</span>}
              </div>
            )}
            <div className="absolute top-4 left-4">
              <Badge className="bg-primary text-primary-foreground">
                {event.category ? String(event.category).charAt(0).toUpperCase() + String(event.category).slice(1) : ''}
              </Badge>
            </div>
          </div>

          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="text-2xl font-bold text-card-foreground">
              {event.title}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 overflow-y-auto p-4 -mx-4">
            {/* Event Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center gap-3 text-muted-foreground">
                <Calendar className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-card-foreground">Date</div>
                  <div className="text-sm">{event.date}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-muted-foreground">
                <Clock className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-card-foreground">Time</div>
                  <div className="text-sm">{event.time}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-muted-foreground">
                <MapPin className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-card-foreground">Location</div>
                  <div className="text-sm">{event.location}</div>
                </div>
              </div>

              <div className="flex items-center gap-3 text-muted-foreground">
                <Users className="h-5 w-5 text-primary" />
                <div>
                  <div className="font-medium text-card-foreground">Attendees</div>
                  <div className="text-sm">{event.attendees}/{event.maxAttendees}</div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h3 className="font-semibold text-card-foreground mb-2">Description</h3>
              <p className="text-muted-foreground leading-relaxed">
                {event.description}
              </p>
            </div>

            {/* Requirements */}
            {event.requirements && event.requirements.length > 0 && (
              <div>
                <h3 className="font-semibold text-card-foreground mb-2">Requirements</h3>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground">
                  {event.requirements.map((requirement, index) => (
                    <li key={index} className="text-sm">{requirement}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tags */}
            <div>
              <h3 className="font-semibold text-card-foreground mb-2">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {event.tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="text-xs">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Organizer */}
            <div>
              <h3 className="font-semibold text-card-foreground mb-2">Organized by</h3>
              <p className="text-muted-foreground">{event.organizer}</p>
            </div>

            {/* Feedback & Discussion is shown in a separate dialog when requested */}

            {/* Action Buttons */}
              <div className="flex gap-3 pt-4 flex-shrink-0">
              {role === "student" && (
                isRegistered ? (
                  <Button
                    className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                    disabled
                  >
                    ✓ Registered Successfully
                  </Button>
                ) : new Date(event.date) < new Date() ? (
                  <Button
                    className="flex-1 bg-gray-500 text-white"
                    disabled
                  >
                    Registration Closed
                  </Button>
                ) : (
                  <Button
                    className="flex-1 bg-gradient-primary hover:opacity-90 transition-opacity"
                    onClick={() => setShowRegistrationForm(true)}
                  >
                    Register Now
                  </Button>
                )
              )}

              {/* Feedback button: show only if student is registered, or event is past/closed/full */}
              {(() => {
                const isPast = new Date(event.date) < new Date();
                const isFull = event.maxAttendees ? event.attendees >= event.maxAttendees : false;
                // Show feedback only for closed events (past or full).
                // This intentionally hides feedback for upcoming events, even if the user is registered.
                const showFeedbackButton = Boolean(isPast || isFull);
                if (!showFeedbackButton) return null;
                return (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setShowFeedbackDialog(true);
                    }}
                  >
                    <Star className="h-4 w-4 mr-2" />
                    Feedback
                  </Button>
                );
              })()}
              <Button variant="outline" size="icon">
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogContent>
        </Dialog>

        {/* Feedback Dialog (separate) */}
        <Dialog open={showFeedbackDialog} onOpenChange={(open) => setShowFeedbackDialog(open)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <div className="flex items-center justify-between w-full">
                <DialogTitle className="text-2xl font-bold">Feedback for {event.title}</DialogTitle>
                <div className="flex items-center gap-2">
                  {(role === "admin" || role === "superadmin") && (
                    <>
                      <Button variant="ghost" onClick={() => {
                        const { url, filename } = exportFeedbackCSVForEvent(event.id);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = filename;
                        document.body.appendChild(a);
                        a.click();
                        a.remove();
                      }}>Export CSV</Button>
                      <Button variant="ghost" onClick={() => {
                        // navigate to admin analytics with event filter
                        setShowFeedbackDialog(false);
                        navigate(`/admin-analytics?eventId=${encodeURIComponent(event.id)}`);
                      }}>View in analytics</Button>
                    </>
                  )}
                </div>
              </div>
            </DialogHeader>

            <div className="space-y-4 p-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <FeedbackForm eventId={event.id} onSubmitted={() => setRefreshKey((k) => k + 1)} />
                </div>
                <div>
                  <FeedbackList key={`fb-${refreshKey}`} eventId={event.id} />
                  <div className="mt-4">
                    <CommentSection key={`c-${refreshKey}`} eventId={event.id} />
                  </div>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>

      {/* Registration Form Modal */}
      {showRegistrationForm && (
        <EventRegistrationForm
          eventTitle={event.title}
          eventDate={event.date}
          eventLocation={event.location}
          isOpen={showRegistrationForm}
          onClose={() => setShowRegistrationForm(false)}
          onRegister={handleRegister}
        />
      )}
    </>
  );
};

export default EventModal;