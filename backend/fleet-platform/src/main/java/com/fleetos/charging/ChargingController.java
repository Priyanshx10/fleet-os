package com.fleetos.charging;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/v1/charging")
public class ChargingController {
 private final ChargingService service;
 public ChargingController(ChargingService s){service=s;}
 record Start(@NotNull UUID vehicleId){}
 record Finish(@DecimalMin("0.0") @DecimalMax("100.0") double batteryPercentage,@DecimalMin("0.0") double energyDeliveredKwh){}
 @GetMapping public List<ChargingSession> all(){return service.all();}
 @PostMapping("/start") public ChargingSession start(@Valid @RequestBody Start r){return service.start(r.vehicleId());}
 @PostMapping("/{id}/complete") public ChargingSession finish(@PathVariable UUID id,@Valid @RequestBody Finish r){return service.finish(id,r.batteryPercentage(),r.energyDeliveredKwh());}
}
