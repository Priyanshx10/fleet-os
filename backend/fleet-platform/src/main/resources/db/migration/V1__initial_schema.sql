CREATE TABLE vehicles (
 id UUID PRIMARY KEY, vehicle_number VARCHAR(40) NOT NULL UNIQUE, vin VARCHAR(40) UNIQUE,
 manufacturer VARCHAR(100), model VARCHAR(100), vehicle_type VARCHAR(255) NOT NULL,
 status VARCHAR(255) NOT NULL, battery_percentage DOUBLE PRECISION NOT NULL,
 latitude DOUBLE PRECISION, longitude DOUBLE PRECISION, last_telemetry_at TIMESTAMPTZ,
 version BIGINT NOT NULL DEFAULT 0
);
CREATE TABLE missions (
 id UUID PRIMARY KEY, mission_number VARCHAR(50) NOT NULL UNIQUE, mission_type VARCHAR(255) NOT NULL,
 status VARCHAR(255) NOT NULL, priority INTEGER NOT NULL,
 pickup_latitude DOUBLE PRECISION NOT NULL, pickup_longitude DOUBLE PRECISION NOT NULL,
 destination_latitude DOUBLE PRECISION NOT NULL, destination_longitude DOUBLE PRECISION NOT NULL,
 assigned_vehicle_id UUID REFERENCES vehicles(id), requested_at TIMESTAMPTZ NOT NULL,
 version BIGINT NOT NULL DEFAULT 0
);
CREATE TABLE telemetry_events (
 event_id UUID PRIMARY KEY, vehicle_id UUID NOT NULL REFERENCES vehicles(id),
 observed_at TIMESTAMPTZ NOT NULL, latitude DOUBLE PRECISION NOT NULL,
 longitude DOUBLE PRECISION NOT NULL, battery_percentage DOUBLE PRECISION NOT NULL,
 speed_kph DOUBLE PRECISION NOT NULL
);
CREATE INDEX idx_vehicle_status ON vehicles(status);
CREATE INDEX idx_mission_status ON missions(status);
CREATE INDEX idx_telemetry_vehicle_time ON telemetry_events(vehicle_id, observed_at DESC);
