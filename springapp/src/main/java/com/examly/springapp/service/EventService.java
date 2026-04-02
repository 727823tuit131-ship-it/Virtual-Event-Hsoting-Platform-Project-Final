package com.examly.springapp.service;

import com.examly.springapp.model.Event;
import com.examly.springapp.model.FeedbackEntry;
import com.examly.springapp.model.FeedbackRequest;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.EventRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;

import static org.springframework.http.HttpStatus.BAD_REQUEST;
import static org.springframework.http.HttpStatus.NOT_FOUND;

@Service
public class EventService {

    @Autowired
    private EventRepository eventRepository;

    @Autowired
    private UserService userService;

    public List<Event> getAllEvents() {
        return ensureEventLinks(eventRepository.findAll());
    }

    public Event createEvent(Event event, String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "HOST", "ADMIN");

        validateEventPayload(event);

        event.setId(null);
        event.setCreatedBy(user.getEmail());
        event.setAttendees(event.getAttendees() == null ? new HashSet<>() : event.getAttendees());
        event.setParticipants(event.getParticipants() == null ? new HashSet<>() : event.getParticipants());
        event.setFeedbackEntries(event.getFeedbackEntries() == null ? new HashSet<>() : event.getFeedbackEntries());

        Event savedEvent = eventRepository.save(event);
        return ensureEventLink(savedEvent);
    }

    public Event updateEvent(Long eventId, Event updatedEvent, String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "HOST", "ADMIN");
        validateEventPayload(updatedEvent);

        Event existingEvent = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Event not found"));

        if ("HOST".equals(user.getRole()) && !user.getEmail().equals(existingEvent.getCreatedBy())) {
            throw new ResponseStatusException(BAD_REQUEST, "You can edit only the events you created");
        }

        existingEvent.setTitle(updatedEvent.getTitle().trim());
        existingEvent.setDescription(updatedEvent.getDescription().trim());
        existingEvent.setDateTime(updatedEvent.getDateTime());
        existingEvent.setOrganizerName(updatedEvent.getOrganizerName().trim());
        existingEvent.setEventLink(updatedEvent.getEventLink() == null ? "" : updatedEvent.getEventLink().trim());

        Event savedEvent = eventRepository.save(existingEvent);
        return ensureEventLink(savedEvent);
    }

    public Event getEventById(Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Event not found"));
        return ensureEventLink(event);
    }

    private String buildGeneratedEventLink(Long eventId, String eventTitle) {
        return "http://localhost:8081/event-room/" + eventId + "/" + createSlug(eventTitle);
    }

    private String createSlug(String value) {
        if (value == null || value.isBlank()) {
            return "event";
        }

        String slug = value
                .toLowerCase(Locale.ENGLISH)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-+|-+$", "");

        return slug.isBlank() ? "event" : slug;
    }

    public Event joinEvent(Long eventId, String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "USER", "HOST", "ADMIN");

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Event not found"));
        if (event.getDateTime() == null || event.getDateTime().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(BAD_REQUEST, "Completed events cannot be joined");
        }
        if (event.getAttendees().contains(user.getEmail())) {
            throw new ResponseStatusException(BAD_REQUEST, "You already joined this event");
        }

        event.getAttendees().add(user.getEmail());
        return eventRepository.save(event);
    }

    public Event markParticipation(Long eventId, String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "USER", "HOST", "ADMIN");

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Event not found"));

        if (!event.getAttendees().contains(user.getEmail())) {
            throw new ResponseStatusException(BAD_REQUEST, "Join the event before participating");
        }

        event.setParticipants(event.getParticipants() == null ? new HashSet<>() : event.getParticipants());
        event.getParticipants().add(user.getEmail());
        return eventRepository.save(event);
    }

    public Event submitFeedback(Long eventId, FeedbackRequest feedbackRequest, String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "USER", "HOST", "ADMIN");

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Event not found"));

        if (event.getDateTime() == null || event.getDateTime().isAfter(LocalDateTime.now().minusHours(1))) {
            throw new ResponseStatusException(BAD_REQUEST, "Feedback can be submitted only after the event is completed");
        }

        if (event.getParticipants() == null || !event.getParticipants().contains(user.getEmail())) {
            throw new ResponseStatusException(BAD_REQUEST, "Only participants can submit feedback");
        }

        if (feedbackRequest.getRating() == null || feedbackRequest.getRating() < 1 || feedbackRequest.getRating() > 5) {
            throw new ResponseStatusException(BAD_REQUEST, "Rating must be between 1 and 5");
        }

        if (feedbackRequest.getComment() == null || feedbackRequest.getComment().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Feedback comment is required");
        }

        event.setFeedbackEntries(event.getFeedbackEntries() == null ? new HashSet<>() : event.getFeedbackEntries());
        boolean alreadySubmitted = event.getFeedbackEntries().stream()
                .anyMatch(entry -> user.getEmail().equals(entry.getParticipantEmail()));

        if (alreadySubmitted) {
            throw new ResponseStatusException(BAD_REQUEST, "You already submitted feedback for this event");
        }

        FeedbackEntry feedbackEntry = new FeedbackEntry();
        feedbackEntry.setParticipantEmail(user.getEmail());
        feedbackEntry.setRating(feedbackRequest.getRating());
        feedbackEntry.setComment(feedbackRequest.getComment().trim());
        feedbackEntry.setSubmittedAt(LocalDateTime.now());

        event.getFeedbackEntries().add(feedbackEntry);
        return eventRepository.save(event);
    }

    public List<Event> getMyCreatedEvents(String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "HOST", "ADMIN");

        if ("ADMIN".equals(user.getRole())) {
            return ensureEventLinks(eventRepository.findAll());
        }
        return ensureEventLinks(eventRepository.findByCreatedBy(user.getEmail()));
    }

    public List<Event> getMyJoinedEvents(String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        return ensureEventLinks(eventRepository.findByAttendeesContaining(user.getEmail()));
    }

    public void deleteEvent(Long eventId, String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "ADMIN");

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResponseStatusException(NOT_FOUND, "Event not found"));

        eventRepository.delete(event);
    }

    public AnalyticsSummary getAnalytics(String requesterEmail, String requesterRole) {
        User user = userService.validateSession(requesterEmail, requesterRole);
        userService.requireRole(user, "ADMIN");

        List<Event> events = eventRepository.findAll();
        long totalAttendees = events.stream().mapToLong(event -> event.getAttendees().size()).sum();
        String topEventTitle = events.stream()
                .max(Comparator.comparingInt(event -> event.getAttendees().size()))
                .map(Event::getTitle)
                .orElse("No events yet");

        return new AnalyticsSummary(events.size(), totalAttendees, topEventTitle);
    }

    private void validateEventPayload(Event event) {
        if (event.getTitle() == null || event.getTitle().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Event title is required");
        }
        if (event.getDescription() == null || event.getDescription().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Event description is required");
        }
        if (event.getDateTime() == null || event.getDateTime().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(BAD_REQUEST, "Event date and time must be in the future");
        }
        if (event.getOrganizerName() == null || event.getOrganizerName().isBlank()) {
            throw new ResponseStatusException(BAD_REQUEST, "Organizer name is required");
        }
    }

    private Event ensureEventLink(Event event) {
        if (event.getEventLink() != null && !event.getEventLink().isBlank()) {
            String trimmedLink = event.getEventLink().trim();
            String normalizedLink = normalizeEventLink(trimmedLink, event);
            if (!normalizedLink.equals(event.getEventLink())) {
                event.setEventLink(normalizedLink);
                return eventRepository.save(event);
            }
            return event;
        }

        event.setEventLink(buildGeneratedEventLink(event.getId(), event.getTitle()));
        return eventRepository.save(event);
    }

    private String normalizeEventLink(String eventLink, Event event) {
        if (eventLink.contains("virtualevents.local/session/")) {
            return buildGeneratedEventLink(event.getId(), event.getTitle());
        }

        return eventLink;
    }

    private List<Event> ensureEventLinks(List<Event> events) {
        return events.stream()
                .map(this::ensureEventLink)
                .toList();
    }

    public static class AnalyticsSummary {
        private final int totalEvents;
        private final long totalAttendees;
        private final String topEvent;

        public AnalyticsSummary(int totalEvents, long totalAttendees, String topEvent) {
            this.totalEvents = totalEvents;
            this.totalAttendees = totalAttendees;
            this.topEvent = topEvent;
        }

        public int getTotalEvents() {
            return totalEvents;
        }

        public long getTotalAttendees() {
            return totalAttendees;
        }

        public String getTopEvent() {
            return topEvent;
        }
    }
}
