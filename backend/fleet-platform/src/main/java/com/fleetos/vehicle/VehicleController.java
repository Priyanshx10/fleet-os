package com.fleetos.vehicle;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/v1/vehicles")
public class VehicleController {
 private final VehicleService service;
 public VehicleController(VehicleService service){this.service=service;}

 record CreateVehicle(
   @NotBlank @Size(max=40) String vehicleNumber,
   @Size(max=40) String vin,
   @Size(max=100) String manufacturer,
   @Size(max=100) String model,
   @NotBlank @Size(max=40) String vehicleType,
   @DecimalMin("0.0") @DecimalMax("100.0") double batteryPercentage
 ){}
 record Transition(@NotNull VehicleStatus status){}

 @GetMapping
 public List<Vehicle> all(){return service.all();}

 @GetMapping("/{id}")
 public Vehicle get(@PathVariable UUID id){return service.get(id);}

 @PostMapping
 public Vehicle create(@Valid @RequestBody CreateVehicle r){
  return service.create(r.vehicleNumber(),r.vin(),r.manufacturer(),r.model(),r.vehicleType(),r.batteryPercentage());
 }

 @PatchMapping("/{id}/status")
 public Vehicle transition(@PathVariable UUID id,@Valid @RequestBody Transition r){
  return service.transition(id,r.status());
 }
}
