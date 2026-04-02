package com.examly.springapp;

import com.examly.springapp.configuration.CORSConfig;
import com.examly.springapp.controller.EventController;
import com.examly.springapp.model.Event;
import com.examly.springapp.repository.EventRepository;
import com.examly.springapp.service.EventService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashSet;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest({EventController.class, CORSConfig.class})
public class SpringappApplicationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private EventService eventService;

    @MockBean
    private EventRepository eventRepository;

    private Event sampleEvent;
    private ObjectMapper objectMapper;

    @BeforeEach
    public void setup() {
        objectMapper = new ObjectMapper();
        objectMapper.registerModule(new JavaTimeModule());
        objectMapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);

        sampleEvent = new Event();
        sampleEvent.setId(1L);
        sampleEvent.setTitle("Tech Talk");
        sampleEvent.setDescription("Discussing emerging tech");
        sampleEvent.setDateTime(LocalDateTime.of(2026, 8, 15, 10, 0));
        sampleEvent.setOrganizerName("Jane Doe");
        sampleEvent.setEventLink("https://zoom.us/test");
        sampleEvent.setCreatedBy("host@example.com");
        sampleEvent.setAttendees(new HashSet<>(Collections.singletonList("alice@example.com")));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_getAllEventsReturnsEventList() throws Exception {
        when(eventService.getAllEvents()).thenReturn(Collections.singletonList(sampleEvent));

        mockMvc.perform(get("/api/events"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].title").value("Tech Talk"));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_createEventReturnsCreatedEvent() throws Exception {
        when(eventService.createEvent(any(Event.class), eq("host@example.com"), eq("HOST"))).thenReturn(sampleEvent);

        mockMvc.perform(post("/api/events")
                        .header("X-User-Email", "host@example.com")
                        .header("X-User-Role", "HOST")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleEvent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Tech Talk"));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_joinEventReturnsUpdatedEvent() throws Exception {
        sampleEvent.getAttendees().add("bob@example.com");
        when(eventService.joinEvent(1L, "bob@example.com", "USER")).thenReturn(sampleEvent);

        mockMvc.perform(post("/api/events/1/join")
                        .header("X-User-Email", "bob@example.com")
                        .header("X-User-Role", "USER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.attendees.length()").value(2));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_updateEventReturnsUpdatedEvent() throws Exception {
        sampleEvent.setTitle("Updated Tech Talk");
        when(eventService.updateEvent(eq(1L), any(Event.class), eq("host@example.com"), eq("HOST"))).thenReturn(sampleEvent);

        mockMvc.perform(put("/api/events/1")
                        .header("X-User-Email", "host@example.com")
                        .header("X-User-Role", "HOST")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(sampleEvent)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.title").value("Updated Tech Talk"));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_getMyCreatedEventsReturnsCreatedEventList() throws Exception {
        when(eventService.getMyCreatedEvents("host@example.com", "HOST")).thenReturn(Collections.singletonList(sampleEvent));

        mockMvc.perform(get("/api/events/my-created")
                        .header("X-User-Email", "host@example.com")
                        .header("X-User-Role", "HOST"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].createdBy").value("host@example.com"));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_getMyJoinedEventsReturnsJoinedEventList() throws Exception {
        when(eventService.getMyJoinedEvents("alice@example.com", "USER")).thenReturn(Collections.singletonList(sampleEvent));

        mockMvc.perform(get("/api/events/my-joined")
                        .header("X-User-Email", "alice@example.com")
                        .header("X-User-Role", "USER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].attendees.length()").value(1));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_deleteEventReturnsOk() throws Exception {
        mockMvc.perform(delete("/api/events/1")
                        .header("X-User-Email", "admin@virtualevents.com")
                        .header("X-User-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(content().string(""));
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_getAnalyticsReturnsSummary() throws Exception {
        EventService.AnalyticsSummary summary = new EventService.AnalyticsSummary(3, 16, "Tech Talk");
        when(eventService.getAnalytics("admin@virtualevents.com", "ADMIN")).thenReturn(summary);

        mockMvc.perform(get("/api/events/analytics")
                        .header("X-User-Email", "admin@virtualevents.com")
                        .header("X-User-Role", "ADMIN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalEvents").value(3))
                .andExpect(jsonPath("$.topEvent").value("Tech Talk"));
    }

    @Test
    public void SpringBoot_DatabaseAndSchemaSetup_eventModelGettersWorkCorrectly() {
        Event event = new Event();
        event.setTitle("Test");
        event.setDescription("Desc");
        event.setDateTime(LocalDateTime.now());
        event.setOrganizerName("Org");
        event.setEventLink("link");
        event.setCreatedBy("host@example.com");
        event.setAttendees(new HashSet<>(Arrays.asList("x@example.com", "y@example.com")));

        assert event.getTitle().equals("Test");
        assert event.getDescription().equals("Desc");
        assert event.getOrganizerName().equals("Org");
        assert event.getEventLink().equals("link");
        assert event.getCreatedBy().equals("host@example.com");
        assert event.getAttendees().contains("x@example.com");
    }

    @Test
    public void SpringBoot_DevelopCoreAPIsAndBusinessLogic_getAllEventsEmptyReturnsEmptyList() throws Exception {
        when(eventService.getAllEvents()).thenReturn(List.of());

        mockMvc.perform(get("/api/events"))
                .andExpect(status().isOk())
                .andExpect(content().json("[]"));
    }
}
