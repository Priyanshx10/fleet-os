package com.fleetos.charging;
import com.fleetos.vehicle.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.*;
@Service
public class ChargingService {
 private final ChargingRepository sessions; private final VehicleRepository vehicles;
 public ChargingService(ChargingRepository s,VehicleRepository v){sessions=s;vehicles=v;}
 public List<ChargingSession> all(){return sessions.findAll();}
 @Transactional public ChargingSession start(UUID vehicleId){
  Vehicle v=vehicles.findById(vehicleId).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));
  v.transition(VehicleStatus.CHARGING);vehicles.save(v);
  return sessions.save(new ChargingSession(vehicleId,v.getBatteryPercentage()));
 }
 @Transactional public ChargingSession finish(UUID sessionId,double battery,double energy){
  ChargingSession s=sessions.findById(sessionId).orElseThrow(()->new IllegalArgumentException("Charging session not found"));
  Vehicle v=vehicles.findById(s.getVehicleId()).orElseThrow(()->new IllegalArgumentException("Vehicle not found"));
  s.finish(battery,energy);v.applyTelemetry(v.getLatitude()==null?0:v.getLatitude(),v.getLongitude()==null?0:v.getLongitude(),battery,java.time.Instant.now());
  v.transition(VehicleStatus.AVAILABLE);vehicles.save(v);return s;
 }
}
