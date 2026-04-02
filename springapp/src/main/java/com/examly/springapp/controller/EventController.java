package com.examly.springapp.controller;

import com.examly.springapp.model.Event;
import com.examly.springapp.model.FeedbackRequest;
import com.examly.springapp.service.EventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/events")
public class EventController {

    @Autowired
    private EventService eventService;

    @GetMapping
    public List<Event> getAllEvents() {
        return eventService.getAllEvents();
    }

    @GetMapping("/{id}")
    public Event getEventById(@PathVariable Long id) {
        return eventService.getEventById(id);
    }

    @PostMapping
    public Event createEvent(
            @RequestBody Event event,
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.createEvent(event, email, role);
    }

    @PutMapping("/{id}")
    public Event updateEvent(
            @PathVariable Long id,
            @RequestBody Event event,
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.updateEvent(id, event, email, role);
    }

    @PostMapping("/{id}/join")
    public Event joinEvent(
            @PathVariable Long id,
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.joinEvent(id, email, role);
    }

    @PostMapping("/{id}/participate")
    public Event participateInEvent(
            @PathVariable Long id,
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.markParticipation(id, email, role);
    }

    @PostMapping("/{id}/feedback")
    public Event submitFeedback(
            @PathVariable Long id,
            @RequestBody FeedbackRequest feedbackRequest,
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.submitFeedback(id, feedbackRequest, email, role);
    }

    @GetMapping("/my-created")
    public List<Event> getMyCreatedEvents(
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.getMyCreatedEvents(email, role);
    }

    @GetMapping("/my-joined")
    public List<Event> getMyJoinedEvents(
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.getMyJoinedEvents(email, role);
    }

    @DeleteMapping("/{id}")
    public void deleteEvent(
            @PathVariable Long id,
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        eventService.deleteEvent(id, email, role);
    }

    @GetMapping("/analytics")
    public EventService.AnalyticsSummary getAnalytics(
            @RequestHeader("X-User-Email") String email,
            @RequestHeader("X-User-Role") String role) {
        return eventService.getAnalytics(email, role);
    }
}
