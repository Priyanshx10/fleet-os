package com.fleetos.alert;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface AlertRepository extends JpaRepository<VehicleAlert,UUID>{List<VehicleAlert> findAllByOrderByCreatedAtDesc();
 boolean existsByVehicleIdAndAlertTypeAndStatus(UUID vehicleId,String alertType,String status);}
