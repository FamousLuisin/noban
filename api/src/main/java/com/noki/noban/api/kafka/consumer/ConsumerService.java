package com.noki.noban.api.kafka.consumer;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.time.LocalDateTime;
import java.util.UUID;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.noki.noban.api.dto.internal.WelcomeEmail;
import com.noki.noban.api.mail.EmailService;
import com.noki.noban.api.models.InboxModel;
import com.noki.noban.api.repository.InboxRepository;
import org.springframework.transaction.annotation.Transactional;

@Service 
public class ConsumerService {
    private static final Logger log = LoggerFactory.getLogger(ConsumerService.class);


    private final EmailService emailService;
    private final InboxRepository inboxRepository;
    private final ObjectMapper objectMapper;

    public ConsumerService(EmailService emailService, InboxRepository inboxRepository, ObjectMapper objectMapper) {
        this.emailService = emailService;
        this.inboxRepository = inboxRepository;
        this.objectMapper = objectMapper;
    }

    @KafkaListener(topics = "${topics.email.request.topic}", containerFactory = "welcomeEmailListenerContainerFactory", groupId = "email-request-consumer")
    @Transactional
    public void consumeWelcomeEmail(WelcomeEmail welcomeEmail) {
        log.info("Received welcome email event {}", welcomeEmail.eventId());
        UUID aggregateId = UUID.fromString(welcomeEmail.aggregateId());
        UUID eventId = UUID.fromString(welcomeEmail.eventId());
        if (inboxRepository.existsByEventIdAndConsumer(eventId, "welcome-email")) {
            log.info("Skipping already processed welcome email event {}", eventId);
            return;
        }

        InboxModel inbox = new InboxModel();
        inbox.setEventType("email-request");
        inbox.setConsumer("welcome-email");
        inbox.setEventId(eventId);
        inbox.setPayload(objectMapper.valueToTree(welcomeEmail));
        inbox.setCreatedAt(inbox.getCreatedAt() == null ? LocalDateTime.now() : inbox.getCreatedAt());
        inbox.setAggregateType("Email");
        inbox.setAggregateId(aggregateId);
        inbox.setStatus("PROCESSED");
        inbox.setProcessedAt(LocalDateTime.now());
        inbox.setAttempts(inbox.getAttempts() == null ? 1 : inbox.getAttempts() + 1);
        inboxRepository.saveAndFlush(inbox);
        try {
            emailService.sendEmailWelcome(welcomeEmail.subject(), welcomeEmail.name());
            log.info("Processed welcome email event {}", eventId);
        } catch (RuntimeException e) {
            log.error("Failed to process welcome email event {}", eventId, e);
            throw e;
        }
    }
}
