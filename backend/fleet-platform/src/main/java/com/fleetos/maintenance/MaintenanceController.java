package com.fleetos.maintenance;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/v1/maintenance")
public class MaintenanceController {
 private final MaintenanceService service;
 public MaintenanceController(MaintenanceService s){service=s;}
 record Open(@NotNull UUID vehicleId,@NotBlank String category,String description){}
 @GetMapping public List<MaintenanceWorkOrder> all(){return service.all();}
 @PostMapping public MaintenanceWorkOrder open(@Valid @RequestBody Open r){return service.open(r.vehicleId(),r.category(),r.description());}
 @PostMapping("/{id}/close") public MaintenanceWorkOrder close(@PathVariable UUID id){return service.close(id);}
}
