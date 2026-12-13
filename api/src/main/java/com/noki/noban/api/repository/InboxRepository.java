package com.noki.noban.api.repository;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.noki.noban.api.models.InboxModel;

public interface InboxRepository extends JpaRepository<InboxModel, UUID> {
    boolean existsByEventIdAndConsumer(UUID eventId, String consumer);
}
