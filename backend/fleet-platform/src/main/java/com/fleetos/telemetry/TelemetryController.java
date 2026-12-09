package com.fleetos.telemetry;
import com.fleetos.vehicle.*;
import com.fleetos.alert.AlertRepository;
import com.fleetos.alert.AlertService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.time.Instant;
import java.util.UUID;
@RestController @RequestMapping("/api/v1/telemetry")
public class TelemetryController {
 private final VehicleRepository vehicles; private final TelemetryRepository telemetry; private final AlertService alerts; private final AlertRepository alertRepository;
 public TelemetryController(VehicleRepository v,TelemetryRepository t,AlertService a,AlertRepository ar){vehicles=v;telemetry=t;alerts=a;alertRepository=ar;}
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
  if(r.batteryPercentage()<20 && !alertRepository.existsByVehicleIdAndAlertTypeAndStatus(v.getId(),"LOW_BATTERY","OPEN")) alerts.raise(v.getId(),"LOW_BATTERY","WARNING","Battery level below 20 percent");
  telemetry.save(new TelemetryRecord(r.eventId(),r.vehicleId(),r.observedAt(),r.latitude(),r.longitude(),r.batteryPercentage(),r.speedKph()));
  return "telemetry accepted";
 }
}
