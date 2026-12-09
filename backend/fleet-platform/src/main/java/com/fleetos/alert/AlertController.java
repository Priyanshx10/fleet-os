package com.fleetos.alert;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/v1/alerts")
public class AlertController {
 private final AlertService service;
 public AlertController(AlertService s){service=s;}
 @GetMapping public List<VehicleAlert> all(){return service.all();}
 @PostMapping("/{id}/acknowledge") public VehicleAlert acknowledge(@PathVariable UUID id){return service.acknowledge(id);}
}
