package com.fleetos.mission;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/v1/missions")
public class MissionController {
 private final MissionService service;
 public MissionController(MissionService s){service=s;}
 record Create(@NotBlank String missionNumber,@NotBlank String missionType,@Min(1) @Max(5) int priority,
  @DecimalMin("-90.0") @DecimalMax("90.0") double pickupLatitude,
  @DecimalMin("-180.0") @DecimalMax("180.0") double pickupLongitude,
  @DecimalMin("-90.0") @DecimalMax("90.0") double destinationLatitude,
  @DecimalMin("-180.0") @DecimalMax("180.0") double destinationLongitude){}
 record Assign(@NotNull UUID vehicleId){}
 @GetMapping public List<Mission> all(){return service.all();}
 @PostMapping public Mission create(@Valid @RequestBody Create r){return service.create(r.missionNumber(),r.missionType(),r.priority(),r.pickupLatitude(),r.pickupLongitude(),r.destinationLatitude(),r.destinationLongitude());}
 @PostMapping("/{id}/assign") public Mission assign(@PathVariable UUID id,@Valid @RequestBody Assign r){return service.assign(id,r.vehicleId());}
 @PostMapping("/{id}/start") public Mission start(@PathVariable UUID id){return service.start(id);}
 @PostMapping("/{id}/complete") public Mission complete(@PathVariable UUID id){return service.complete(id);}
}
