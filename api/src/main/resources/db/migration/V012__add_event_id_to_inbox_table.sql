ALTER TABLE tb_inbox
    ADD COLUMN event_id UUID;

UPDATE tb_inbox
SET event_id = id
WHERE event_id IS NULL;

ALTER TABLE tb_inbox
    ALTER COLUMN event_id SET NOT NULL;

CREATE UNIQUE INDEX uk_inbox_event_consumer
    ON tb_inbox (event_id, consumer);
