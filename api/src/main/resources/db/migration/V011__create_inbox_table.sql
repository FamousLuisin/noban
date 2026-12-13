CREATE TABLE tb_inbox (
    id UUID PRIMARY KEY,
    event_type VARCHAR(255) NOT NULL,
    consumer VARCHAR(255) NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMP NOT NULL,
    processed_at TIMESTAMP,
    aggregate_type VARCHAR(255) NOT NULL,
    aggregate_id UUID NOT NULL,
    status VARCHAR(255) NOT NULL,
    attempts INTEGER,
    last_error VARCHAR(255)
);