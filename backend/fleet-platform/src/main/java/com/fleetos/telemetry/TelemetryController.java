package com.fleetos.telemetry;
import com.fleetos.vehicle.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.UUID;
@RestController @RequestMapping("/api/v1/telemetry")
public class TelemetryController {
 private final VehicleRepository vehicles; private final TelemetryRepository telemetry;
 public TelemetryController(VehicleRepository v,TelemetryRepository t){vehicles=v;telemetry=t;}
 record Ingest(@NotNull UUID eventId,@NotNull UUID vehicleId,@NotNull Instant observedAt,
   @DecimalMin("-90.0") @DecimalMax("90.0") double latitude,
   @DecimalMin("-180.0") @DecimalMax("180.0") double longitude,
   @DecimalMin("0.0") @DecimalMax("100.0") double batteryPercentage,
   @DecimalMin("0.0") double speedKph){}
 @PostMapping @ResponseStatus(HttpStatus.ACCEPTED)
 String ingest(@Valid @RequestBody Ingest r){
  if(telemetry.existsById(r.eventId())) return "duplicate event ignored";
  Vehicle v=vehicles.findById(r.vehicleId()).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));
  v.applyTelemetry(r.latitude(),r.longitude(),r.batteryPercentage(),r.observedAt());
  vehicles.save(v);
  telemetry.save(new TelemetryRecord(r.eventId(),r.vehicleId(),r.observedAt(),r.latitude(),r.longitude(),r.batteryPercentage(),r.speedKph()));
  return "telemetry accepted";
 }
}
