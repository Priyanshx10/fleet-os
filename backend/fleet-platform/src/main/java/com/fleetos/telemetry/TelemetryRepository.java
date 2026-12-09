package com.fleetos.telemetry;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
public interface TelemetryRepository extends JpaRepository<TelemetryRecord,UUID>{}
