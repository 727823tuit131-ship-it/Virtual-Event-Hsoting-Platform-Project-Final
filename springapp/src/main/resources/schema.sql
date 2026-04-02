CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL,
    name VARCHAR(255),
    password VARCHAR(255) NOT NULL,
    role VARCHAR(255) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
);

CREATE TABLE IF NOT EXISTS events (
    id BIGINT NOT NULL AUTO_INCREMENT,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(1200) NOT NULL,
    date_time DATETIME(6) NOT NULL,
    organizer_name VARCHAR(255) NOT NULL,
    event_link VARCHAR(255),
    created_by VARCHAR(255) NOT NULL,
    PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS event_attendees (
    event_id BIGINT NOT NULL,
    attendee_email VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS event_participants (
    event_id BIGINT NOT NULL,
    participant_email VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS event_feedback (
    event_id BIGINT NOT NULL,
    participant_email VARCHAR(255) NOT NULL,
    rating INT NOT NULL,
    comment VARCHAR(1500) NOT NULL,
    submitted_at DATETIME(6) NOT NULL
);
