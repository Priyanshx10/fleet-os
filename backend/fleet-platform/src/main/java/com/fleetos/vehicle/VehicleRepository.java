package com.fleetos.vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.*;
public interface VehicleRepository extends JpaRepository<Vehicle,UUID> {
 Optional<Vehicle> findByVehicleNumber(String vehicleNumber);
 Optional<Vehicle> findByVin(String vin);
 List<Vehicle> findByStatus(VehicleStatus status);
}
