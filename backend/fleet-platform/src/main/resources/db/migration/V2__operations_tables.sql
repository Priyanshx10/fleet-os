CREATE TABLE charging_sessions (
 id UUID PRIMARY KEY, vehicle_id UUID NOT NULL REFERENCES vehicles(id),
 status VARCHAR(255) NOT NULL, started_at TIMESTAMPTZ NOT NULL,
 ended_at TIMESTAMPTZ, start_battery_percentage DOUBLE PRECISION NOT NULL,
 end_battery_percentage DOUBLE PRECISION, energy_delivered_kwh DOUBLE PRECISION
);
CREATE INDEX idx_charging_vehicle_started ON charging_sessions(vehicle_id,started_at DESC);

CREATE TABLE maintenance_work_orders (
 id UUID PRIMARY KEY, vehicle_id UUID NOT NULL REFERENCES vehicles(id),
 category VARCHAR(255) NOT NULL, status VARCHAR(255) NOT NULL,
 description VARCHAR(255), opened_at TIMESTAMPTZ NOT NULL, closed_at TIMESTAMPTZ
);
CREATE INDEX idx_maintenance_vehicle_status ON maintenance_work_orders(vehicle_id,status);

CREATE TABLE vehicle_alerts (
 id UUID PRIMARY KEY, vehicle_id UUID NOT NULL REFERENCES vehicles(id),
 alert_type VARCHAR(255) NOT NULL, severity VARCHAR(255) NOT NULL,
 status VARCHAR(255) NOT NULL, message VARCHAR(255) NOT NULL,
 created_at TIMESTAMPTZ NOT NULL, acknowledged_at TIMESTAMPTZ
);
CREATE INDEX idx_alerts_status_created ON vehicle_alerts(status,created_at DESC);
CREATE INDEX idx_alerts_vehicle_created ON vehicle_alerts(vehicle_id,created_at DESC);
