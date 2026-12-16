package com.noki.noban.api.kafka.producer;

import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.UUID;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.noki.noban.api.models.OutboxModel;
import com.noki.noban.api.repository.OutboxRepository;

@Service 
public class ProducerService {
    
    private final OutboxRepository outboxRepository;
    private final ObjectMapper objectMapper;
    private final OutboxWorker outboxWorker;

    public ProducerService(
            OutboxRepository outboxRepository,
            ObjectMapper objectMapper,
            OutboxWorker outboxWorker
        ){
        this.outboxRepository = outboxRepository;
        this.objectMapper = objectMapper;
        this.outboxWorker = outboxWorker;
    }

    public void sendWelcomeEmail(String to, String name) {
        ObjectNode payload = objectMapper.createObjectNode();
        payload.put("type", "WELCOME");
        payload.put("to", to);
        payload.put("name", name);
        saveEmailEvent(payload);
    }

    public void sendPasswordResetEmail(String to, String resetUrl) {
        ObjectNode payload = objectMapper.createObjectNode();
        payload.put("type", "PASSWORD_RESET");
        payload.put("to", to);
        payload.put("resetUrl", resetUrl);
        saveEmailEvent(payload);
    }

    private void saveEmailEvent(ObjectNode payload) {
        UUID aggregateId = UUID.randomUUID();
        OutboxModel event = new OutboxModel();
        event.setEventType("email-request");
        event.setPayload(payload);
        event.setCreatedAt(LocalDateTime.now());
        event.setAggregateType("Email");
        event.setAggregateId(aggregateId);
        payload.put("aggregateId", aggregateId.toString());
        event.setPayload(payload);
        event.setStatus("PENDING");
        event.setAttempts(0);
        OutboxModel savedEvent = outboxRepository.saveAndFlush(event);
        outboxWorker.publish(savedEvent);
    }
}
