package com.noki.noban.api.kafka.consumer;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;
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
        UUID aggregateId = UUID.fromString(welcomeEmail.aggregateId());
        UUID eventId = UUID.fromString(welcomeEmail.eventId());
        if (inboxRepository.existsByEventIdAndConsumer(eventId, "welcome-email")) return;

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
        emailService.sendEmailWelcome(welcomeEmail.subject(), welcomeEmail.name());
    }
}
