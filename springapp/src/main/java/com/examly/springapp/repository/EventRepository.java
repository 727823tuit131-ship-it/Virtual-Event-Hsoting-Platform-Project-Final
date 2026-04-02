package com.examly.springapp.repository;

import com.examly.springapp.model.Event;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface EventRepository extends JpaRepository<Event, Long> {

    List<Event> findByAttendeesContaining(String attendee);

    List<Event> findByCreatedBy(String createdBy);
}
