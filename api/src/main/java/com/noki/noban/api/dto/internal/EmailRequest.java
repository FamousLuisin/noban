package com.noki.noban.api.dto.internal;

public record EmailRequest(
        String type,
        String to,
        String name,
        String resetUrl,
        String aggregateId,
        String eventId) {
}
