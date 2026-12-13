package com.noki.noban.api.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.noki.noban.api.models.OutboxModel;

public interface OutboxRepository extends JpaRepository<OutboxModel, UUID> {
    @Query(value = "SELECT * FROM tb_outbox WHERE status = 'PENDING' ORDER BY created_at FOR UPDATE SKIP LOCKED LIMIT :batchSize", nativeQuery = true)
    List<OutboxModel> lockPending(@Param("batchSize") int batchSize);
}
