"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { submitContactMessage } from "@/domains/finance/data/contact";

export function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
    website_hp: "",
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    startTransition(async () => {
      const result = await submitContactMessage(formData);

      if (result.ok) {
        toast.success("Message sent! We'll be in touch soon.");
        setFormData({
          name: "",
          email: "",
          subject: "",
          message: "",
          website_hp: "",
        });
      } else {
        toast.error(result.error || "Failed to send message. Please try again.");
      }
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border/60 bg-card p-6 md:p-8"
      noValidate={false}
    >
      {/* Honeypot field for bot defense */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="website_hp">Do not fill this field</label>
        <input
          id="website_hp"
          type="text"
          name="website_hp"
          tabIndex={-1}
          autoComplete="off"
          value={formData.website_hp}
          onChange={(e) => setFormData((prev) => ({ ...prev, website_hp: e.target.value }))}
        />
      </div>

      <div>
        <label htmlFor="contact-name" className="text-sm font-medium">
          Name <span className="text-destructive">*</span>
        </label>
        <Input
          id="contact-name"
          name="name"
          required
          maxLength={100}
          value={formData.name}
          onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
          placeholder="Your full name"
          disabled={isPending}
          className="mt-1.5"
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="text-sm font-medium">
          Email <span className="text-destructive">*</span>
        </label>
        <Input
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={254}
          value={formData.email}
          onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
          placeholder="you@example.com"
          disabled={isPending}
          className="mt-1.5"
        />
      </div>

      <div>
        <label htmlFor="contact-subject" className="text-sm font-medium">
          Subject <span className="text-xs text-muted-foreground">(Optional)</span>
        </label>
        <Input
          id="contact-subject"
          name="subject"
          maxLength={150}
          value={formData.subject}
          onChange={(e) => setFormData((prev) => ({ ...prev, subject: e.target.value }))}
          placeholder="Topic or inquiry"
          disabled={isPending}
          className="mt-1.5"
        />
      </div>

      <div>
        <label htmlFor="contact-message" className="text-sm font-medium">
          Message <span className="text-destructive">*</span>
        </label>
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          minLength={10}
          maxLength={5000}
          value={formData.message}
          onChange={(e) => setFormData((prev) => ({ ...prev, message: e.target.value }))}
          placeholder="How can we help? (minimum 10 characters)"
          disabled={isPending}
          className="mt-1.5"
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Sending message...
          </>
        ) : (
          "Send message"
        )}
      </Button>
    </form>
  );
}
