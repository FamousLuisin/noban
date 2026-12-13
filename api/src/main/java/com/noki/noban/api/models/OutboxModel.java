package com.noki.noban.api.models;

import java.time.LocalDateTime;
import java.util.UUID;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import com.fasterxml.jackson.databind.JsonNode;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tb_outbox")
public class OutboxModel {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "event_type")
    private String eventType;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "payload")
    private JsonNode payload;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "published_at")
    private LocalDateTime publishedAt;

    @Column(name = "aggregate_type")
    private String aggregateType;

    @Column(name = "aggregate_id")
    private UUID aggregateId;

    private String status;

    private Integer attempts;

    @Column(name = "last_error")
    private String lastError;

    public OutboxModel() {
    }

    public UUID getId() { 
        return id; 
    }

    public void setId(UUID id) { 
        this.id = id; 
    }

    public String getEventType() { 
        return eventType;
    }

    public void setEventType(String eventType) { 
        this.eventType = eventType; 
    }

    public JsonNode getPayload() { 
        return payload; 
    }

    public void setPayload(JsonNode payload) { 
        this.payload = payload; 
    }

    public LocalDateTime getCreatedAt() { 
        return createdAt; 
    }

    public void setCreatedAt(LocalDateTime createdAt) { 
        this.createdAt = createdAt; 
    }
    
    public LocalDateTime getPublishedAt() { 
        return publishedAt; 
    }

    public void setPublishedAt(LocalDateTime publishedAt) { 
        this.publishedAt = publishedAt; 
    }

    public String getAggregateType() { 
        return aggregateType; 
    }

    public void setAggregateType(String aggregateType) { 
        this.aggregateType = aggregateType; 
    }

    public UUID getAggregateId() { 
        return aggregateId; 
    }

    public void setAggregateId(UUID aggregateId) { 
        this.aggregateId = aggregateId; 
    }

    public String getStatus() { 
        return status; 
    }

    public void setStatus(String status) { 
        this.status = status; 
    }

    public Integer getAttempts() { 
        return attempts; 
    }

    public void setAttempts(Integer attempts) { 
        this.attempts = attempts; 
    }

    public String getLastError() { 
        return lastError; 
    }

    public void setLastError(String lastError) { 
        this.lastError = lastError; 
    }
}
