package com.noki.noban.api.kafka.producer;

import java.time.LocalDateTime;

import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.noki.noban.api.models.OutboxModel;
import com.noki.noban.api.repository.OutboxRepository;
import com.noki.noban.api.dto.internal.EmailRequest;
import com.fasterxml.jackson.databind.ObjectMapper;

@Component
public class OutboxWorker {
    private final OutboxRepository repository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final ObjectMapper objectMapper;
    private final String emailTopic;

    public OutboxWorker(OutboxRepository repository, KafkaTemplate<String, Object> kafkaTemplate,
            ObjectMapper objectMapper, @Value("${topics.email.request.topic}") String emailTopic) {
        this.repository = repository;
        this.kafkaTemplate = kafkaTemplate;
        this.objectMapper = objectMapper;
        this.emailTopic = emailTopic;
    }

    @Scheduled(fixedDelayString = "${outbox.poll-interval-ms:3600000}")
    @Transactional
    public void publishPending() {
        repository.lockPending(50).forEach(this::publish);
    }

    @Transactional
    public void publish(OutboxModel event) {
        try {
            EmailRequest payload = objectMapper.treeToValue(event.getPayload(), EmailRequest.class);
            EmailRequest email = new EmailRequest(payload.type(), payload.to(), payload.name(), payload.resetUrl(),
                    event.getAggregateId().toString(), event.getId().toString());
            kafkaTemplate.send(emailTopic, event.getId().toString(), email).get();
            event.setStatus("PUBLISHED");
            event.setPublishedAt(LocalDateTime.now());
            event.setLastError(null);
        } catch (Exception e) {
            event.setStatus("PENDING");
            event.setAttempts(event.getAttempts() == null ? 1 : event.getAttempts() + 1);
            event.setLastError(e.getMessage());
        }
        repository.save(event);
    }
}
