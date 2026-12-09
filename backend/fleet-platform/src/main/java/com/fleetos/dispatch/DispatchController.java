package com.fleetos.dispatch;
import com.fleetos.mission.Mission;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestController @RequestMapping("/api/v1/dispatch")
public class DispatchController {
 private final DispatchService service;
 public DispatchController(DispatchService s){service=s;}
 @GetMapping("/candidates") public List<Map<String,Object>> candidates(@RequestParam double latitude,@RequestParam double longitude){return service.candidates(latitude,longitude);}
 @PostMapping("/missions/{missionId}") public Mission dispatch(@PathVariable UUID missionId){return service.dispatch(missionId);}
}
