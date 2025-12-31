import Layout from "@/components/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import api from "@/lib/api";
import { useNavigate } from "react-router-dom";
import LocationPicker from "@/components/LocationPicker";

const CreateEvent = () => {
  const [form, setForm] = useState({
    title: "",
    date: "",
    time: "",
    location: "",
    collegeName: "",
    category: "",
    maxParticipants: "",
    description: "",
    eventImage: null as File | null,
  });
  const [pickedAddress, setPickedAddress] = useState<string | undefined>(undefined);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // if an image file is chosen, convert to data URL for local-storage mode
      let imageValue = "";
      let imageName: string | undefined = undefined;
      let imageType: string | undefined = undefined;
      if (form.eventImage) {
        imageName = form.eventImage.name;
        imageType = form.eventImage.type;
        imageValue = await new Promise<string>((resolve, reject) => {
          const fr = new FileReader();
          fr.onload = () => resolve(String(fr.result || ""));
          fr.onerror = reject;
          fr.readAsDataURL(form.eventImage as File);
        });
      }

      const payload = {
        title: form.title,
        date: form.date,
        time: form.time,
        location: form.location,
        college_name: form.collegeName,
        category: form.category,
        // backend expects snake_case field name
        max_participants: Number(form.maxParticipants || 0),
        description: form.description,
        image: imageValue || "",
        image_name: imageName,
        image_type: imageType,
        status: "pending",
      } as any;

      const created = await api.createEvent(payload);
      alert("Event created and sent for approval.");
      // redirect admin to dashboard where they can approve
      navigate('/admin-dashboard');
    } catch (err: any) {
      console.error(err);
      alert(err?.message || 'Failed to create event');
    }
  };

  return (
    <Layout>
      <Card className="border-0 bg-gradient-card shadow-card">
        <CardHeader>
          <CardTitle>Create Event</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input id="title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Date</Label>
                <Input id="date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Time</Label>
                <Input id="time" type="time" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <LocationPicker
                value={pickedAddress}
                onChange={(addr) => {
                  setPickedAddress(addr);
                  setForm({ ...form, location: addr });
                }}
              />
              {form.location && (
                <div className="mt-3 p-3 bg-blue-50 border border-blue-300 rounded-md">
                  <p className="text-sm font-semibold text-gray-700">📍 Selected Location:</p>
                  <p className="text-sm text-gray-600 mt-1 font-medium">{form.location}</p>
                </div>
              )}
              <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required className="mt-2" placeholder="Or edit location manually" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="collegeName">College Name</Label>
              <Input id="collegeName" value={form.collegeName} onChange={(e) => setForm({ ...form, collegeName: e.target.value })} required />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="hackathon">Hackathon</SelectItem>
                    <SelectItem value="cultural">Cultural</SelectItem>
                    <SelectItem value="sports">Sports</SelectItem>
                    <SelectItem value="workshop">Workshop</SelectItem>
                    <SelectItem value="others">Others</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="maxParticipants">Max Participants</Label>
                <Input id="maxParticipants" type="number" min={1} value={form.maxParticipants} onChange={(e) => setForm({ ...form, maxParticipants: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea id="description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="eventImage">Event Image</Label>
              <Input id="eventImage" type="file" accept="image/*" onChange={(e) => {
                const file = e.target.files ? e.target.files[0] : null;
                setForm({ ...form, eventImage: file });
                if (file) {
                  const fr = new FileReader();
                  fr.onload = () => setPreviewUrl(String(fr.result || ""));
                  fr.readAsDataURL(file);
                } else {
                  setPreviewUrl(null);
                }
              }} />
              {previewUrl && (
                <div className="mt-2">
                  <img src={previewUrl} alt="Preview" className="w-full max-h-48 object-cover rounded" />
                  {form.eventImage && (
                    <div className="text-xs text-muted-foreground mt-1">{form.eventImage.name} • {form.eventImage.type || 'image'}</div>
                  )}
                </div>
              )}
            </div>
            <div className="pt-2">
              <Button type="submit" className="bg-gradient-primary">Create Event</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </Layout>
  );
};

export default CreateEvent;


