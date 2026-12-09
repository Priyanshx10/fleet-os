package com.fleetos.charging;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface ChargingRepository extends JpaRepository<ChargingSession,UUID>{List<ChargingSession> findByVehicleIdOrderByStartedAtDesc(UUID vehicleId);}
